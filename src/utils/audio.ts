import type { LanguageCode, VoiceGender } from '../types/lift';

let sharedAudioContext: AudioContext | null = null;
let speakingTimer: number | null = null;
let speakingListener: ((speaking: boolean) => void) | null = null;

export function setSpeakingListener(cb: ((speaking: boolean) => void) | null): void {
  speakingListener = cb;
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
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return true;
  return voices.some((v) => v.lang.toLowerCase().startsWith(lang));
}

function pickPreferredVoice(
  lang: LanguageCode,
  gender: VoiceGender,
): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  if (matching.length === 0) {
    if (lang === 'ta') {
      const indianFallback = voices.filter((v) => v.lang.toLowerCase().includes('in'));
      if (indianFallback.length > 0) {
        return (
          indianFallback.sort(
            (a, b) => scoreVoiceGender(b, gender) - scoreVoiceGender(a, gender),
          )[0] ?? null
        );
      }
    }
    return voices[0] ?? null;
  }

  return (
    matching.sort((a, b) => {
      const genderDiff = scoreVoiceGender(b, gender) - scoreVoiceGender(a, gender);
      if (genderDiff !== 0) return genderDiff;
      const aIn = a.lang.toLowerCase().includes('in') ? 1 : 0;
      const bIn = b.lang.toLowerCase().includes('in') ? 1 : 0;
      if (bIn !== aIn) return bIn - aIn;
      const aNat = a.name.toLowerCase().includes('natural') || a.name.toLowerCase().includes('google') ? 1 : 0;
      const bNat = b.name.toLowerCase().includes('natural') || b.name.toLowerCase().includes('google') ? 1 : 0;
      return bNat - aNat;
    })[0] ?? null
  );
}

export function speakMessage(
  text: string,
  lang: LanguageCode,
  volumePct: number,
  enabled: boolean,
  options: { interrupt?: boolean; rate?: number; gender?: VoiceGender } = {},
): void {
  const { interrupt = true, rate = 1.0, gender = 'female' } = options;

  if (speakingTimer !== null) {
    globalThis.clearTimeout(speakingTimer);
    speakingTimer = null;
  }

  if (!enabled || volumePct <= 0 || typeof window === 'undefined') {
    notifySpeaking(false);
    return;
  }

  const estimatedMs = Math.max(1200, Math.min(6000, text.length * 68));
  if (!('speechSynthesis' in window)) {
    notifySpeaking(true);
    speakingTimer = globalThis.setTimeout(() => notifySpeaking(false), estimatedMs);
    return;
  }

  try {
    if (!interrupt && window.speechSynthesis.speaking) {
      return;
    }
    if (interrupt) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickPreferredVoice(lang, gender);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';
    }

    const pitch = gender === 'female' ? 1.12 : gender === 'male' ? 0.84 : 1.0;
    utterance.volume = Math.max(0, Math.min(1, volumePct / 100));
    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onstart = () => notifySpeaking(true);
    utterance.onend = () => {
      if (speakingTimer !== null) {
        globalThis.clearTimeout(speakingTimer);
        speakingTimer = null;
      }
      notifySpeaking(false);
    };
    utterance.onerror = () => {
      if (speakingTimer !== null) {
        globalThis.clearTimeout(speakingTimer);
        speakingTimer = null;
      }
      notifySpeaking(false);
    };

    notifySpeaking(true);
    speakingTimer = globalThis.setTimeout(() => notifySpeaking(false), estimatedMs + 1500);
    window.speechSynthesis.speak(utterance);
  } catch {
    notifySpeaking(false);
  }
}

export function stopSpeaking(): void {
  if (speakingTimer !== null) {
    globalThis.clearTimeout(speakingTimer);
    speakingTimer = null;
  }
  notifySpeaking(false);
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors in restricted environments.
  }
}
