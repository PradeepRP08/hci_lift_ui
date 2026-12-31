import { create } from 'zustand';
import { createBrowserClock, type SimulationClock } from '../engine/clock';
import { ELEVATOR_CONFIG } from '../engine/config';
import { createInitialState, reduceElevator } from '../engine/simulation';
import type {
  AnnouncementRecord,
  ElevatorEvent,
  ElevatorState,
  FloorId,
  UserPreferences,
} from '../types/lift';
import {
  playAlarmBell,
  playArrivalChime,
  playTone,
  setSpeakingListener,
  speakMessage,
  stopSpeaking,
} from '../utils/audio';
import { formatNoticeMessage } from '../utils/i18n';
import { getDefaultPreferences, loadPreferences, savePreferences } from '../utils/storage';
import { buildVoiceAnnouncement, getPreviewScript } from '../utils/voiceScripts';

const MAX_ANNOUNCEMENT_HISTORY = 30;

const SERVICE_PIN_KEY = 'elevate-x.service-pin.v1';

function loadServicePin(): string {
  if (typeof window === 'undefined') return ELEVATOR_CONFIG.defaultServicePin;
  try {
    const saved = window.localStorage.getItem(SERVICE_PIN_KEY);
    return saved && /^\d{6}$/.test(saved) ? saved : ELEVATOR_CONFIG.defaultServicePin;
  } catch {
    return ELEVATOR_CONFIG.defaultServicePin;
  }
}

function saveServicePin(pin: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SERVICE_PIN_KEY, pin);
  } catch {
    // Ignore storage errors safely.
  }
}

interface ElevatorStore {
  elevator: ElevatorState;
  prefs: UserPreferences;
  demoDrawerOpen: boolean;
  emergencyDialogOpen: boolean;
  historyDrawerOpen: boolean;
  servicePinDialogOpen: boolean;
  serviceUnlocked: boolean;
  servicePin: string;
  landingFloorId: FloorId;
  hallCallDirection: 'up' | 'down' | null;
  isSpeaking: boolean;
  currentAnnouncement: string;
  announcementHistory: readonly AnnouncementRecord[];
  nextAnnouncementId: number;
  announcement: string;
  announcementPoliteness: 'polite' | 'assertive';
  dispatch: (event: ElevatorEvent) => void;
  updatePrefs: (patch: Partial<UserPreferences>) => void;
  setDemoDrawerOpen: (open: boolean) => void;
  setEmergencyDialogOpen: (open: boolean) => void;
  setHistoryDrawerOpen: (open: boolean) => void;
  setServicePinDialogOpen: (open: boolean) => void;
  setLandingFloorId: (floorId: FloorId) => void;
  callLiftFromHall: (direction: 'up' | 'down') => void;
  cancelHallCall: () => void;
  unlockService: (enteredPin: string) => boolean;
  lockService: () => void;
  updateServicePin: (newPin: string) => boolean;
  repeatLastAnnouncement: () => void;
  previewVoice: () => void;
  replayAnnouncement: (record: AnnouncementRecord) => void;
  clearAnnouncementHistory: () => void;
  startLoop: (clock?: SimulationClock) => () => void;
}

export function applyPreferencesToDocument(prefs: UserPreferences): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = prefs.theme;
  root.dataset.largeText = prefs.largeText ? 'true' : 'false';
  root.dataset.reducedMotion = prefs.reducedMotion ? 'true' : 'false';
  root.dataset.highFocus = prefs.highVisibilityFocus ? 'true' : 'false';
  root.lang = prefs.language;
  root.style.setProperty('--screen-brightness', String(prefs.brightness / 100));
}

function nowTimeLabel(): string {
  try {
    return new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  } catch {
    return '';
  }
}

let activeStopFn: (() => void) | null = null;
let alarmRepeatTimer: number | null = null;

function syncAlarmAudio(alarmActive: boolean, prefs: UserPreferences): void {
  if (typeof window === 'undefined') return;
  if (alarmActive && prefs.soundEnabled && prefs.volume > 0) {
    if (alarmRepeatTimer === null) {
      alarmRepeatTimer = window.setInterval(() => {
        const current = useElevatorStore.getState();
        if (!current.elevator.alarmActive || !current.prefs.soundEnabled) {
          if (alarmRepeatTimer !== null) {
            window.clearInterval(alarmRepeatTimer);
            alarmRepeatTimer = null;
          }
          return;
        }
        playAlarmBell(current.prefs.volume);
      }, 1800);
    }
  } else if (alarmRepeatTimer !== null) {
    window.clearInterval(alarmRepeatTimer);
    alarmRepeatTimer = null;
  }
}

const initialPrefs = typeof window !== 'undefined' ? loadPreferences() : getDefaultPreferences();
applyPreferencesToDocument(initialPrefs);

// Start the live cabin at floor 4 so the outside Hall Panel (default landing G)
// immediately showcases a live approaching ride when the user taps Up or Down.
const initialState =
  typeof window !== 'undefined'
    ? reduceElevator(createInitialState(0), { type: 'JUMP_TO_FLOOR', floorId: '4' })
    : createInitialState(0);
const initialBannerText =
  initialPrefs.voiceLanguage === 'ta'
    ? 'குரல் அறிவிப்பு தயார் — தளம் 4.'
    : 'Voice announcement ready — Floor 4.';

export const useElevatorStore = create<ElevatorStore>((set, get) => ({
  elevator: initialState,
  prefs: initialPrefs,
  demoDrawerOpen: false,
  emergencyDialogOpen: false,
  historyDrawerOpen: false,
  servicePinDialogOpen: false,
  serviceUnlocked: false,
  servicePin: loadServicePin(),
  landingFloorId: 'G',
  hallCallDirection: null,
  isSpeaking: false,
  currentAnnouncement: initialBannerText,
  announcementHistory: [],
  nextAnnouncementId: 1,
  announcement: formatNoticeMessage(initialState.lastNotice, initialPrefs.language),
  announcementPoliteness: 'polite',

  dispatch: (event) => {
    const prev = get().elevator;
    const prefs = get().prefs;
    const next = reduceElevator(prev, event);
    if (next === prev) return;

    const noticeChanged = next.lastNotice.id !== prev.lastNotice.id;
    let nextAnnouncement = get().announcement;
    let nextPoliteness = get().announcementPoliteness;
    let nextCurrentText = get().currentAnnouncement;
    let nextHistory = get().announcementHistory;
    let nextId = get().nextAnnouncementId;

    if (noticeChanged) {
      const code = next.lastNotice.code;

      // Sound effects
      if (prefs.soundEnabled && prefs.volume > 0) {
        switch (code) {
          case 'arrived':
          case 'arrived_more_stops':
            playArrivalChime(prefs.volume);
            break;
          case 'alarm_triggered':
            playAlarmBell(prefs.volume);
            break;
          case 'overload_active':
          case 'emergency_active':
          case 'emergency_en_route':
            playTone(440, 260, prefs.volume, 'triangle');
            break;
          case 'floor_selected':
            playTone(520, 65, prefs.volume, 'sine');
            break;
          case 'trip_started':
            playTone(392, 90, prefs.volume, 'sine');
            break;
          default:
            break;
        }
      }

      // Build spoken announcement script (English / Tamil / Hindi)
      const voiceScript = buildVoiceAnnouncement(next, prefs.voiceLanguage);
      if (voiceScript) {
        nextCurrentText = voiceScript.text;
        const record: AnnouncementRecord = {
          id: nextId++,
          text: voiceScript.text,
          lang: prefs.voiceLanguage,
          category: voiceScript.category,
          floorId: voiceScript.floorId,
          timestamp: nowTimeLabel(),
        };
        nextHistory = [record, ...nextHistory].slice(0, MAX_ANNOUNCEMENT_HISTORY);

        if (prefs.audioGuidance && prefs.autoAnnouncements) {
          speakMessage(voiceScript.text, prefs.voiceLanguage, prefs.volume, true, {
            interrupt: voiceScript.interrupt,
            rate: voiceScript.rate,
            gender: prefs.voiceGender,
            category: voiceScript.category,
          });
        }
      }

      // Update ARIA live region except on rapid intermediate floor passes
      if (code !== 'floor_passed') {
        nextAnnouncement = formatNoticeMessage(next.lastNotice, prefs.language);
        nextPoliteness =
          next.lastNotice.severity === 'danger' || next.lastNotice.severity === 'warning'
            ? 'assertive'
            : 'polite';
      }
    }

    syncAlarmAudio(next.alarmActive, prefs);

    set({
      elevator: next,
      announcement: nextAnnouncement,
      announcementPoliteness: nextPoliteness,
      currentAnnouncement: nextCurrentText,
      announcementHistory: nextHistory,
      nextAnnouncementId: nextId,
    });
  },

  updatePrefs: (patch) => {
    const prevPrefs = get().prefs;
    const elevator = get().elevator;
    const nextPrefs = { ...prevPrefs, ...patch };
    savePreferences(nextPrefs);
    applyPreferencesToDocument(nextPrefs);

    let nextCurrentText = get().currentAnnouncement;
    let nextAnnouncement = get().announcement;

    const voiceLangChanged = prevPrefs.voiceLanguage !== nextPrefs.voiceLanguage;
    const uiLangChanged = prevPrefs.language !== nextPrefs.language;

    if (patch.audioGuidance === false || voiceLangChanged) {
      stopSpeaking();
    }

    if (voiceLangChanged) {
      const translatedScript = buildVoiceAnnouncement(elevator, nextPrefs.voiceLanguage);
      nextCurrentText =
        translatedScript?.text ??
        (nextPrefs.voiceLanguage === 'ta'
          ? `குரல் அறிவிப்பு தயார் — தளம் ${elevator.currentFloorId}.`
          : `Voice announcement ready — Floor ${elevator.currentFloorId}.`);

      if (nextPrefs.audioGuidance) {
        speakMessage(nextCurrentText, nextPrefs.voiceLanguage, nextPrefs.volume, true, {
          interrupt: true,
          rate: translatedScript?.rate ?? 1.0,
          gender: nextPrefs.voiceGender,
          category: translatedScript?.category ?? 'door',
        });
      }
    }

    if (uiLangChanged) {
      nextAnnouncement = formatNoticeMessage(elevator.lastNotice, nextPrefs.language);
    }

    syncAlarmAudio(elevator.alarmActive, nextPrefs);
    set({
      prefs: nextPrefs,
      currentAnnouncement: nextCurrentText,
      announcement: nextAnnouncement,
    });
  },

  setDemoDrawerOpen: (open) => set({ demoDrawerOpen: open }),
  setEmergencyDialogOpen: (open) => set({ emergencyDialogOpen: open }),
  setHistoryDrawerOpen: (open) => set({ historyDrawerOpen: open }),
  setServicePinDialogOpen: (open) => set({ servicePinDialogOpen: open }),

  setLandingFloorId: (floorId) => set({ landingFloorId: floorId, hallCallDirection: null }),

  callLiftFromHall: (direction) => {
    const { elevator, landingFloorId, prefs, dispatch } = get();
    if (elevator.safety !== 'normal' || elevator.maintenanceMode) {
      return;
    }
    set({ hallCallDirection: direction });

    if (elevator.currentFloorId === landingFloorId && elevator.motion === 'idle') {
      const msg =
        prefs.voiceLanguage === 'ta'
          ? 'லிப்ட் இங்கே உள்ளது. கதவுகள் திறக்கப்படுகின்றன.'
          : 'Lift is here. Doors are opening.';
      set({ currentAnnouncement: msg });
      if (prefs.audioGuidance) {
        speakMessage(msg, prefs.voiceLanguage, prefs.volume, true, {
          interrupt: true,
          rate: 1.0,
          gender: prefs.voiceGender,
          category: 'door',
        });
      }
      dispatch({ type: 'DOOR_OPEN' });
      return;
    }

    // Dispatch cabin directly to the passenger's landing floor
    if (elevator.motion === 'idle') {
      dispatch({ type: 'CLEAR_SELECTION' });
      dispatch({ type: 'SELECT_FLOOR', floorId: landingFloorId });
      dispatch({ type: 'CONFIRM_TRIP' });
    }
  },

  cancelHallCall: () => {
    const { elevator, dispatch } = get();
    set({ hallCallDirection: null });
    if (elevator.motion === 'idle') {
      dispatch({ type: 'CANCEL_TRIP' });
    }
  },

  unlockService: (enteredPin) => {
    const ok = enteredPin === get().servicePin;
    if (ok) {
      set({ serviceUnlocked: true, servicePinDialogOpen: false });
    }
    return ok;
  },

  lockService: () => set({ serviceUnlocked: false }),

  updateServicePin: (newPin) => {
    if (!/^\d{6}$/.test(newPin)) return false;
    saveServicePin(newPin);
    set({ servicePin: newPin });
    return true;
  },

  repeatLastAnnouncement: () => {
    const { elevator, announcementHistory, currentAnnouncement, prefs } = get();
    const latestSameLang = announcementHistory.find((r) => r.lang === prefs.voiceLanguage);
    const liveScript = buildVoiceAnnouncement(elevator, prefs.voiceLanguage);
    const text = liveScript?.text ?? latestSameLang?.text ?? currentAnnouncement;
    set({ currentAnnouncement: text });
    speakMessage(text, prefs.voiceLanguage, Math.max(40, prefs.volume), prefs.audioGuidance, {
      interrupt: true,
      rate: liveScript?.rate ?? 0.98,
      gender: prefs.voiceGender,
      category: liveScript?.category ?? 'preview',
    });
  },

  previewVoice: () => {
    const { prefs, nextAnnouncementId, announcementHistory } = get();
    const sample = getPreviewScript(prefs.voiceLanguage);
    const record: AnnouncementRecord = {
      id: nextAnnouncementId,
      text: sample.text,
      lang: prefs.voiceLanguage,
      category: 'preview',
      floorId: sample.floorId,
      timestamp: nowTimeLabel(),
    };
    set({
      currentAnnouncement: sample.text,
      announcementHistory: [record, ...announcementHistory].slice(0, MAX_ANNOUNCEMENT_HISTORY),
      nextAnnouncementId: nextAnnouncementId + 1,
    });
    speakMessage(sample.text, prefs.voiceLanguage, Math.max(40, prefs.volume), true, {
      interrupt: true,
      rate: sample.rate,
      gender: prefs.voiceGender,
      category: 'preview',
    });
  },

  replayAnnouncement: (record) => {
    const { prefs } = get();
    set({ currentAnnouncement: record.text });
    speakMessage(record.text, record.lang, Math.max(40, prefs.volume), true, {
      interrupt: true,
      rate: 0.98,
      gender: prefs.voiceGender,
    });
  },

  clearAnnouncementHistory: () => set({ announcementHistory: [] }),

  startLoop: (providedClock) => {
    if (activeStopFn) {
      return activeStopFn;
    }
    setSpeakingListener((speaking) => {
      if (useElevatorStore.getState().isSpeaking !== speaking) {
        useElevatorStore.setState({ isSpeaking: speaking });
      }
    });

    const clock = providedClock ?? createBrowserClock();
    let lastNow = clock.now();
    const cancelSchedule = clock.schedule(() => {
      const currentNow = clock.now();
      const deltaMs = Math.min(250, Math.max(0, currentNow - lastNow));
      lastNow = currentNow;
      get().dispatch({ type: 'TICK', deltaMs });
    }, ELEVATOR_CONFIG.tickIntervalMs);

    const stop = () => {
      cancelSchedule();
      setSpeakingListener(null);
      activeStopFn = null;
    };
    activeStopFn = stop;
    return stop;
  },
}));
