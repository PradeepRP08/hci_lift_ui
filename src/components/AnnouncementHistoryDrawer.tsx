import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  History,
  Play,
  Repeat2,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useElevatorStore } from '../store/useElevatorStore';
import type { LanguageCode, VoiceGender } from '../types/lift';
import { hasNativeVoiceForLanguage } from '../utils/audio';
import { getTranslations } from '../utils/i18n';

const CATEGORY_STYLE = {
  motion: 'border-accent-cyan/40 bg-accent-cyan/10 text-accent-cyan',
  passing: 'border-border bg-bg text-text-secondary',
  arrival: 'border-success/40 bg-success/10 text-success',
  door: 'border-accent-blue/40 bg-accent-blue/10 text-accent-blue',
  safety: 'border-warning/50 bg-warning/15 text-warning',
  preview: 'border-border-strong bg-card text-text-primary',
} as const;

export function AnnouncementHistoryDrawer() {
  const open = useElevatorStore((s) => s.historyDrawerOpen);
  const setOpen = useElevatorStore((s) => s.setHistoryDrawerOpen);
  const history = useElevatorStore((s) => s.announcementHistory);
  const prefs = useElevatorStore((s) => s.prefs);
  const updatePrefs = useElevatorStore((s) => s.updatePrefs);
  const repeatLastAnnouncement = useElevatorStore((s) => s.repeatLastAnnouncement);
  const previewVoice = useElevatorStore((s) => s.previewVoice);
  const replayAnnouncement = useElevatorStore((s) => s.replayAnnouncement);
  const clearAnnouncementHistory = useElevatorStore((s) => s.clearAnnouncementHistory);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const t = getTranslations(prefs.language);
  const isTa = prefs.language === 'ta';

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  if (!open) return null;

  const missingNativePack = !hasNativeVoiceForLanguage(prefs.voiceLanguage);
  const langOptions: readonly { code: LanguageCode; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'ta', label: 'தமிழ் (Tamil)' },
  ];
  const genderOptions: readonly { code: VoiceGender; label: string }[] = [
    { code: 'female', label: t.voiceFemale },
    { code: 'male', label: t.voiceMale },
    { code: 'neutral', label: t.voiceNeutral },
  ];

  const categoryLabel = (cat: keyof typeof CATEGORY_STYLE) => {
    if (!isTa) return cat;
    switch (cat) {
      case 'motion': return 'இயக்கம்';
      case 'passing': return 'கடப்பு';
      case 'arrival': return 'வருகை';
      case 'door': return 'கதவு';
      case 'safety': return 'பாதுகாப்பு';
      case 'preview': return 'மாதிரி';
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={isTa ? 'குரல் அறிவிப்புகள் மற்றும் வரலாறு' : 'Voice announcements & history'}
        className="w-full max-w-md h-full bg-surface border-l border-border-strong p-5 flex flex-col gap-4 overflow-y-auto shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-accent-cyan" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-text-primary leading-tight">
                {isTa ? 'குரல் அறிவிப்புகள்' : 'Voice Announcements'}
              </h2>
              <p className="text-[11px] text-text-secondary">
                {isTa ? 'தானியங்கி தள அறிவிப்பு & பதிவு' : 'Automatic floor speech & history log'}
              </p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label={isTa ? 'மூடு' : 'Close voice history panel'}
            className="w-9 h-9 rounded-lg border border-border bg-card hover:bg-card-hover flex items-center justify-center text-text-primary cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="panel-card p-3.5 flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={prefs.audioGuidance}
              onClick={() => updatePrefs({ audioGuidance: !prefs.audioGuidance })}
              className={`min-h-[42px] px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                prefs.audioGuidance
                  ? 'bg-accent-cyan text-text-on-cyan border-accent-cyan'
                  : 'bg-bg text-text-secondary border-border-strong'
              }`}
            >
              {prefs.audioGuidance ? (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{prefs.audioGuidance ? t.voiceOn : t.voiceOff}</span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={prefs.autoAnnouncements}
              onClick={() => updatePrefs({ autoAnnouncements: !prefs.autoAnnouncements })}
              className={`min-h-[42px] px-3 rounded-lg border text-xs font-bold cursor-pointer ${
                prefs.autoAnnouncements
                  ? 'bg-accent-blue/20 text-text-primary border-accent-blue'
                  : 'bg-bg text-text-secondary border-border-strong'
              }`}
            >
              {t.autoAnnounce}: {prefs.autoAnnouncements ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">
              {t.announcementLanguage}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {langOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  aria-pressed={prefs.voiceLanguage === opt.code}
                  onClick={() => updatePrefs({ voiceLanguage: opt.code })}
                  className={`min-h-[38px] px-2 rounded-lg border text-xs font-bold cursor-pointer ${
                    prefs.voiceLanguage === opt.code
                      ? 'bg-accent-cyan text-text-on-cyan border-accent-cyan'
                      : 'bg-bg text-text-secondary border-border hover:text-text-primary'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">
              {t.voiceGender}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {genderOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  aria-pressed={prefs.voiceGender === opt.code}
                  onClick={() => updatePrefs({ voiceGender: opt.code })}
                  className={`min-h-[34px] px-2 rounded-lg border text-xs font-bold cursor-pointer ${
                    prefs.voiceGender === opt.code
                      ? 'bg-accent-blue text-white border-accent-blue'
                      : 'bg-bg text-text-secondary border-border hover:text-text-primary'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="drawer-voice-vol" className="font-semibold text-text-secondary">
                {t.volume}
              </label>
              <span className="font-bold tabular-nums text-text-primary">{prefs.volume}%</span>
            </div>
            <input
              id="drawer-voice-vol"
              type="range"
              min={0}
              max={100}
              step={5}
              value={prefs.volume}
              onChange={(e) => updatePrefs({ volume: Number(e.target.value) })}
              className="w-full accent-accent-cyan cursor-pointer"
            />
          </div>

          {missingNativePack && (
            <div className="flex items-start gap-2 p-2.5 rounded-lg border border-warning/40 bg-warning/10 text-[11px] text-warning leading-snug">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {isTa
                  ? 'இந்தச் சாதனத்தில் தமிழ் TTS குரல் தொகுப்பு இல்லை — அறிவிப்பு உரை திரையில் நேரடியாகக் காட்டப்படும்.'
                  : `No native ${prefs.voiceLanguage.toUpperCase()} TTS voice pack detected on this device — fallback speech and live text captions will be used.`}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={previewVoice}
              className="min-h-[40px] rounded-lg bg-accent-cyan text-text-on-cyan font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              {t.previewLabel}
            </button>
            <button
              type="button"
              onClick={repeatLastAnnouncement}
              className="min-h-[40px] rounded-lg border border-border-strong bg-bg hover:bg-card-hover text-text-primary font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Repeat2 className="w-3.5 h-3.5 text-accent-cyan" aria-hidden="true" />
              {t.repeatLabel}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-text-secondary">
            {t.historyLabel} ({history.length})
          </h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={clearAnnouncementHistory}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-secondary hover:text-warning cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              {t.clear}
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="panel-card p-6 text-center text-xs text-text-secondary">
            {isTa
              ? 'இதுவரை அறிவிப்புகள் இல்லை. தளங்களைத் தேர்ந்தெடுத்து உறுதிப்படுத்தவும் அல்லது மாதிரியை அழுத்தவும்.'
              : 'No announcements yet. Select floors and press Confirm (or click Preview) to hear live speech.'}
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {history.map((rec) => (
              <li
                key={rec.id}
                className="panel-card p-3 flex items-start justify-between gap-2.5"
              >
                <div className="min-w-0 flex-1 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded border ${CATEGORY_STYLE[rec.category]}`}
                    >
                      {categoryLabel(rec.category)}
                    </span>
                    <span className="text-[9px] font-bold uppercase text-text-secondary px-1 rounded bg-bg border border-border">
                      {rec.lang === 'ta' ? 'தமிழ்' : 'EN'}
                    </span>
                    {rec.floorId && (
                      <span className="text-[10px] font-bold text-accent-cyan tabular-nums">
                        #{rec.floorId}
                      </span>
                    )}
                    <span className="text-[10px] text-text-secondary tabular-nums ml-auto">
                      {rec.timestamp}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-text-primary leading-relaxed">
                    {rec.text}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => replayAnnouncement(rec)}
                  aria-label={`${t.repeatLabel}: ${rec.text}`}
                  title={t.repeatLabel}
                  className="w-8 h-8 rounded-lg border border-border bg-bg hover:border-accent-cyan/60 text-accent-cyan flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
