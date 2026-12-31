import type { UserPreferences } from '../types/lift';

const STORAGE_KEY = 'elevate-x.preferences.v4';

export function getDefaultPreferences(): UserPreferences {
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    brightness: 100,
    soundEnabled: true,
    volume: 80,
    language: 'en',
    voiceLanguage: 'en',
    voiceGender: 'female',
    autoAnnouncements: true,
    theme: 'dark',
    viewportMode: 'laptop',
    largeText: false,
    reducedMotion: prefersReduced,
    wheelchairMode: false,
    audioGuidance: true,
    highVisibilityFocus: false,
  };
}

export function loadPreferences(): UserPreferences {
  const defaults = getDefaultPreferences();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return defaults;
    const record = parsed as Record<string, unknown>;

    const parseLang = (val: unknown, fallback: UserPreferences['language']) =>
      val === 'en' || val === 'ta' ? val : fallback;

    return {
      brightness:
        typeof record.brightness === 'number' && Number.isFinite(record.brightness)
          ? Math.min(115, Math.max(60, Math.round(record.brightness)))
          : defaults.brightness,
      soundEnabled: typeof record.soundEnabled === 'boolean' ? record.soundEnabled : defaults.soundEnabled,
      volume:
        typeof record.volume === 'number' && Number.isFinite(record.volume)
          ? Math.min(100, Math.max(0, Math.round(record.volume)))
          : defaults.volume,
      language: parseLang(record.language, defaults.language),
      voiceLanguage: parseLang(record.voiceLanguage, defaults.voiceLanguage),
      voiceGender:
        record.voiceGender === 'female' ||
        record.voiceGender === 'male' ||
        record.voiceGender === 'neutral'
          ? record.voiceGender
          : defaults.voiceGender,
      autoAnnouncements:
        typeof record.autoAnnouncements === 'boolean'
          ? record.autoAnnouncements
          : defaults.autoAnnouncements,
      theme:
        record.theme === 'high_contrast' ||
        record.theme === 'light' ||
        record.theme === 'dark'
          ? record.theme
          : defaults.theme,
      viewportMode:
        record.viewportMode === 'mobile' || record.viewportMode === 'laptop'
          ? record.viewportMode
          : defaults.viewportMode,
      largeText: typeof record.largeText === 'boolean' ? record.largeText : defaults.largeText,
      reducedMotion:
        typeof record.reducedMotion === 'boolean' ? record.reducedMotion : defaults.reducedMotion,
      wheelchairMode:
        typeof record.wheelchairMode === 'boolean' ? record.wheelchairMode : defaults.wheelchairMode,
      audioGuidance:
        typeof record.audioGuidance === 'boolean' ? record.audioGuidance : defaults.audioGuidance,
      highVisibilityFocus:
        typeof record.highVisibilityFocus === 'boolean'
          ? record.highVisibilityFocus
          : defaults.highVisibilityFocus,
    };
  } catch {
    return defaults;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors safely.
  }
}
