import { Volume2, VolumeX } from 'lucide-react';
import { useElevatorStore } from '../store/useElevatorStore';
import type { LanguageCode } from '../types/lift';
import { hasNativeVoiceForLanguage } from '../utils/audio';
import { getTranslations } from '../utils/i18n';

const LANG_PILLS: readonly { code: LanguageCode; short: string; label: string }[] = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'ta', short: 'தமிழ்', label: 'தமிழ்' },
];

/**
 * Minimal live Voice Announcement ticker bar (English & Tamil):
 * - Animated equalizer speaker icon synchronized to speech synthesis state
 * - Current spoken announcement text
 * - 1-tap EN | தமிழ் switcher
 */
export function AnnouncementBanner() {
  const isSpeaking = useElevatorStore((s) => s.isSpeaking);
  const currentAnnouncement = useElevatorStore((s) => s.currentAnnouncement);
  const prefs = useElevatorStore((s) => s.prefs);
  const updatePrefs = useElevatorStore((s) => s.updatePrefs);
  const t = getTranslations(prefs.language);
  const isMobile = prefs.viewportMode === 'mobile';
  const missingTamilVoice =
    prefs.audioGuidance &&
    prefs.voiceLanguage === 'ta' &&
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    !hasNativeVoiceForLanguage('ta');

  return (
    <div
      className={isMobile ? 'w-full px-2.5 pt-2 shrink-0' : 'w-full px-3 sm:px-5 lg:px-6 pt-2 shrink-0'}
      aria-label={t.voiceTitle}
    >
      <div
        className={`w-full max-w-[1920px] mx-auto px-3 py-1.5 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
          isMobile ? 'flex-nowrap' : 'flex-wrap sm:flex-nowrap gap-2.5'
        } ${
          isSpeaking
            ? 'border-accent-cyan/60 bg-accent-cyan/10 glow-cyan'
            : 'border-border bg-surface/85'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
              !prefs.audioGuidance
                ? 'border-border bg-bg text-text-secondary'
                : isSpeaking
                  ? 'border-accent-cyan bg-accent-cyan text-text-on-cyan'
                  : 'border-accent-cyan/40 bg-bg text-accent-cyan'
            }`}
            aria-hidden="true"
          >
            {!prefs.audioGuidance ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : isSpeaking ? (
              <span className="flex items-end gap-[2px] h-3.5">
                <span className="w-[2.5px] bg-current rounded-full animate-pulse h-2" />
                <span className="w-[2.5px] bg-current rounded-full animate-pulse h-3.5 [animation-delay:120ms]" />
                <span className="w-[2.5px] bg-current rounded-full animate-pulse h-2.5 [animation-delay:240ms]" />
              </span>
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </div>

          <div className="min-w-0 flex-1 flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-accent-cyan shrink-0 hidden md:inline">
              {isSpeaking ? t.voiceSpeaking : prefs.audioGuidance ? t.voiceStart : t.voiceMuted}
            </span>
            <p className="text-xs font-semibold text-text-primary truncate" role="status">
              {currentAnnouncement}
            </p>
            {missingTamilVoice && (
              <span
                className="text-[10px] font-bold text-warning shrink-0 hidden lg:inline"
                title={
                  prefs.language === 'ta'
                    ? 'இந்த உலாவியில் தமிழ் TTS குரல் இல்லை'
                    : 'No Tamil TTS voice pack found on this device — captions active'
                }
              >
                {prefs.language === 'ta' ? '(தமிழ் குரல் இல்லை)' : '(no TA voice pack)'}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center p-0.5 rounded-lg border border-border bg-bg">
            {LANG_PILLS.map((pill) => (
              <button
                key={pill.code}
                type="button"
                onClick={() => updatePrefs({ language: pill.code, voiceLanguage: pill.code })}
                aria-pressed={prefs.language === pill.code}
                aria-label={pill.label}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-colors min-h-[24px] ${
                  prefs.language === pill.code
                    ? 'bg-accent-cyan text-text-on-cyan'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {pill.short}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
