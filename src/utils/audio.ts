import type { AnnouncementRecord, LanguageCode, VoiceGender } from '../types/lift';

let sharedAudioContext: AudioContext | null = null;
let speakingTimer: number | null = null;
let pendingSpeakTimer: number | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeCategory: AnnouncementRecord['category'] | null = null;
let activeStartedAt = 0;
let activeToken = 0;
let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerBound = false;
let speakingListener: ((speaking: boolean) => void) | null = null;

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    if (!voicesListenerBound && typeof window.speechSynthesis.addEventListener === 'function') {
      voicesListenerBound = true;
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        try {
          cachedVoices = window.speechSynthesis.getVoices();
        } catch {
          // Ignore errors in restricted environments.
        }
      });
    }
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) {
      cachedVoices = list;
    }
    return cachedVoices;
  } catch {
    return cachedVoices;
  }
}

export function setSpeakingListener(cb: ((speaking: boolean) => void) | null): void {
  speakingListener = cb;
  if (cb) {
    refreshVoices();
  }
}

function notifySpeaking(active: boolean): void {
  speakingListener?.(active);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedAudioContext) {
    try {
      sharedAudioContext = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume().catch(() => {});
  }
  return sharedAudioContext;
}

export function playTone(
  frequency: number,
  durationMs: number,
  volumePct: number,
  type: OscillatorType = 'sine',
): void {
  if (volumePct <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    const level = Math.min(0.22, (volumePct / 100) * 0.16);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(level, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000 + 0.02);
  } catch {
    // Ignore audio errors in headless/restricted browsers.
  }
}

export function playArrivalChime(volumePct: number): void {
  playTone(659.25, 180, volumePct, 'sine');
  globalThis.setTimeout(() => playTone(880, 260, volumePct, 'sine'), 170);
}

export function playAlarmBell(volumePct: number): void {
  playTone(880, 240, Math.max(40, volumePct), 'square');
  globalThis.setTimeout(() => playTone(660, 240, Math.max(40, volumePct), 'square'), 260);
}

const FEMALE_HINTS = ['female', 'zira', 'heera', 'pallavi', 'samantha', 'victoria', 'aria', 'jenny', 'sonia', 'karen', 'moira', 'neerja'];
const MALE_HINTS = ['male', 'david', 'mark', 'ravi', 'valluvar', 'daniel', 'george', 'guy', 'ryan', 'prabhat', 'alex'];

function scoreVoiceGender(voice: SpeechSynthesisVoice, gender: VoiceGender): number {
  if (gender === 'neutral') return 0;
  const name = voice.name.toLowerCase();
  const hints = gender === 'female' ? FEMALE_HINTS : MALE_HINTS;
  return hints.some((h) => name.includes(h)) ? 2 : 0;
}

export function hasNativeVoiceForLanguage(lang: LanguageCode): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const voices = refreshVoices();
  if (voices.length === 0) return true;
  return voices.some((v) => v.lang.toLowerCase().startsWith(lang));
}

function pickPreferredVoice(
  lang: LanguageCode,
  gender: VoiceGender,
): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = refreshVoices();
  if (voices.length === 0) return null;

  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  if (matching.length === 0) {
    // Do NOT assign an English voice to Tamil Unicode text — let the browser/OS
    // select a cloud or native `ta-IN` voice instead of outputting silence.
    if (lang === 'ta') {
      return null;
    }
    return voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? voices[0] ?? null;
  }

  return (
    matching.sort((a, b) => {
      const aNat = a.name.toLowerCase().includes('natural') || a.name.toLowerCase().includes('google') ? 1 : 0;
      const bNat = b.name.toLowerCase().includes('natural') || b.name.toLowerCase().includes('google') ? 1 : 0;
      if (bNat !== aNat) return bNat - aNat;
      const aIn = a.lang.toLowerCase().includes('in') ? 1 : 0;
      const bIn = b.lang.toLowerCase().includes('in') ? 1 : 0;
      if (bIn !== aIn) return bIn - aIn;
      return scoreVoiceGender(b, gender) - scoreVoiceGender(a, gender);
    })[0] ?? null
  );
}

export function speakMessage(
  text: string,
  lang: LanguageCode,
  volumePct: number,
  enabled: boolean,
  options: {
    interrupt?: boolean;
    rate?: number;
    gender?: VoiceGender;
    category?: AnnouncementRecord['category'];
  } = {},
): void {
  const { interrupt = true, rate = 1.0, gender = 'female', category = 'door' } = options;

  if (!enabled || volumePct <= 0 || typeof window === 'undefined') {
    stopSpeaking();
    return;
  }

  const estimatedMs = Math.max(1200, Math.min(6000, text.length * 68));
  if (!('speechSynthesis' in window)) {
    if (speakingTimer !== null) {
      globalThis.clearTimeout(speakingTimer);
      speakingTimer = null;
    }
    activeCategory = category;
    activeStartedAt = Date.now();
    notifySpeaking(true);
    speakingTimer = globalThis.setTimeout(() => {
      activeCategory = null;
      notifySpeaking(false);
    }, estimatedMs);
    return;
  }

  try {
    const synth = window.speechSynthesis;
    const isBusy = synth.speaking || synth.pending;

    // Priority arbitration: never cut off arrival/safety announcements with passing floors,
    // and let the initial departure direction phrase finish cleanly (~1.1s).
    if (!interrupt && isBusy) {
      if (activeCategory === 'arrival' || activeCategory === 'safety') {
        return;
      }
      if (activeCategory === 'motion' && Date.now() - activeStartedAt < 1100) {
        return;
      }
    }

    if (pendingSpeakTimer !== null) {
      globalThis.clearTimeout(pendingSpeakTimer);
      pendingSpeakTimer = null;
    }
    if (speakingTimer !== null) {
      globalThis.clearTimeout(speakingTimer);
      speakingTimer = null;
    }

    const token = ++activeToken;
    const wasBusy = synth.speaking || synth.pending;

    if (wasBusy) {
      synth.cancel();
    }
    if (synth.paused) {
      synth.resume();
    }

    const doSpeak = () => {
      if (token !== activeToken) return;
      try {
        if (synth.paused) {
          synth.resume();
        }
        const utterance = new SpeechSynthesisUtterance(text);
        const voice = pickPreferredVoice(lang, gender);
        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang;
        } else {
          utterance.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';
        }

        utterance.volume = Math.max(0, Math.min(1, volumePct / 100));
        utterance.rate = rate;
        utterance.pitch = 1.0;

        activeUtterance = utterance;
        activeCategory = category;
        activeStartedAt = Date.now();

        utterance.onstart = () => {
          if (token === activeToken) {
            notifySpeaking(true);
          }
        };
        const finish = () => {
          if (token !== activeToken) return;
          if (activeUtterance === utterance) {
            activeUtterance = null;
          }
          activeCategory = null;
          if (speakingTimer !== null) {
            globalThis.clearTimeout(speakingTimer);
            speakingTimer = null;
          }
          notifySpeaking(false);
        };
        utterance.onend = finish;
        utterance.onerror = finish;

        notifySpeaking(true);
        speakingTimer = globalThis.setTimeout(finish, estimatedMs + 1500);
        synth.speak(utterance);
      } catch {
        if (token === activeToken) {
          activeUtterance = null;
          activeCategory = null;
          notifySpeaking(false);
        }
      }
    };

    // Tiny delay after cancel() prevents Chromium from silently dropping the new utterance.
    if (wasBusy) {
      pendingSpeakTimer = globalThis.setTimeout(() => {
        pendingSpeakTimer = null;
        doSpeak();
      }, 45);
    } else {
      doSpeak();
    }
  } catch {
    activeUtterance = null;
    activeCategory = null;
    notifySpeaking(false);
  }
}

export function stopSpeaking(): void {
  activeToken++;
  if (pendingSpeakTimer !== null) {
    globalThis.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (speakingTimer !== null) {
    globalThis.clearTimeout(speakingTimer);
    speakingTimer = null;
  }
  activeUtterance = null;
  activeCategory = null;
  notifySpeaking(false);
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors in restricted environments.
  }
}
