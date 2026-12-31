import { Check, Mic, MicOff, X } from 'lucide-react';
import { useVoiceCommands } from '../hooks/useVoiceCommands';
import { useElevatorStore } from '../store/useElevatorStore';
import { getTranslations } from '../utils/i18n';

const QUICK_SIM_PHRASES_EN = ['floors 4, 8 and 12', 'floor 15', 'ground', 'open door'] as const;
const QUICK_SIM_PHRASES_TA = ['தரைத்தளம்', 'கதவு திற', 'கதவு மூடு', 'ரத்து'] as const;

export function VoiceAssistBar({ expanded = false }: { expanded?: boolean }) {
  const lang = useElevatorStore((s) => s.prefs.language);
  const t = getTranslations(lang);
  const voice = useVoiceCommands();

  const quickPhrases = lang === 'ta' ? QUICK_SIM_PHRASES_TA : QUICK_SIM_PHRASES_EN;

  const statusText =
    voice.status === 'listening'
      ? t.voiceListening
      : voice.status === 'heard'
        ? `${t.voiceHeard}: “${voice.heardText}”`
        : voice.status === 'error'
          ? voice.errorText
          : voice.isSimulated
            ? `${t.voiceSimulatedHint} · ${lang === 'ta' ? 'தயார்' : 'multi-floor ready'}`
            : t.voiceReady;

  return (
    <div
      className="px-3.5 py-2 border-t border-border bg-bg/50 flex flex-col gap-1.5 shrink-0"
      aria-label={t.voiceTitle}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={voice.status === 'listening' ? voice.stopListening : voice.startListening}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold min-h-[30px] cursor-pointer shrink-0 transition-colors ${
              voice.status === 'listening'
                ? 'bg-accent-cyan text-text-on-cyan border-accent-cyan glow-cyan'
                : 'bg-surface-elevated hover:bg-card-hover text-text-primary border-border-strong'
            }`}
          >
            {voice.status === 'listening' ? (
              <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Mic className="w-3.5 h-3.5 text-accent-cyan" aria-hidden="true" />
            )}
            <span>{voice.status === 'listening' ? t.voiceStop : t.voiceStart}</span>
          </button>

          <span
            className={`text-[11px] font-medium truncate ${
              voice.status === 'error'
                ? 'text-warning'
                : voice.status === 'heard'
                  ? 'text-accent-cyan'
                  : 'text-text-secondary'
            }`}
            role="status"
          >
            {statusText}
          </span>
        </div>

        {voice.pendingAction && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={voice.confirmPendingAction}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent-cyan text-text-on-cyan text-[11px] font-extrabold cursor-pointer min-h-[30px]"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              {t.voiceConfirmPrompt}: {voice.pendingAction.label}
            </button>
            <button
              type="button"
              onClick={voice.dismissPendingAction}
              className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-border bg-surface text-text-secondary hover:text-text-primary cursor-pointer"
              aria-label={t.clear}
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Show simulated voice quick chips on expanded view or when user opens Voice */}
      {(expanded || voice.status === 'listening' || voice.status === 'error') && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[9px] uppercase tracking-[0.16em] font-bold text-warning mr-1">
            {t.voiceSimulatedHint}:
          </span>
          {quickPhrases.map((phrase) => (
            <button
              key={phrase}
              type="button"
              onClick={() => voice.simulateCommand(phrase)}
              className="px-2 py-0.5 rounded-md border border-border bg-surface-elevated hover:border-accent-cyan/50 text-[10px] font-semibold text-text-primary cursor-pointer min-h-[26px]"
            >
              “{phrase}”
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
