import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, BellRing, VolumeX } from 'lucide-react';
import { ELEVATOR_CONFIG } from '../engine/config';
import { useElevatorStore } from '../store/useElevatorStore';
import { getTranslations } from '../utils/i18n';

/**
 * Press-and-hold 1 second button to trigger the simulated alarm bell.
 * Strictly separate from Emergency.
 */
export function AlarmButton({ className = '' }: { className?: string }) {
  const alarmActive = useElevatorStore((s) => s.elevator.alarmActive);
  const lang = useElevatorStore((s) => s.prefs.language);
  const dispatch = useElevatorStore((s) => s.dispatch);
  const t = getTranslations(lang);

  const [holdPct, setHoldPct] = useState(0);
  const holdStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const cancelHold = useCallback(() => {
    holdStartRef.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHoldPct(0);
  }, []);

  useEffect(() => cancelHold, [cancelHold]);

  const startHold = useCallback(() => {
    if (alarmActive || holdStartRef.current !== null) return;
    holdStartRef.current = performance.now();

    const step = () => {
      if (holdStartRef.current === null) return;
      const elapsed = performance.now() - holdStartRef.current;
      const pct = Math.min(100, (elapsed / ELEVATOR_CONFIG.alarmHoldMs) * 100);
      setHoldPct(pct);
      if (elapsed >= ELEVATOR_CONFIG.alarmHoldMs) {
        cancelHold();
        dispatch({ type: 'TRIGGER_ALARM' });
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [alarmActive, cancelHold, dispatch]);

  if (alarmActive) {
    return (
      <button
        type="button"
        onClick={() => dispatch({ type: 'CLEAR_ALARM' })}
        className={`relative overflow-hidden flex items-center justify-center gap-2 rounded-xl border-2 border-warning bg-warning/20 text-warning font-bold min-h-[54px] [@media(min-height:860px)]:min-h-[64px] px-4 cursor-pointer alarm-ring ${className}`}
        aria-label={`${t.alarmActiveLabel}. ${t.silenceAlarm}`}
      >
        <BellRing className="w-5 h-5 shrink-0" aria-hidden="true" />
        <div className="flex flex-col items-start leading-tight">
          <span className="text-sm">{t.alarmActiveLabel}</span>
          <span className="text-[11px] inline-flex items-center gap-1 opacity-90">
            <VolumeX className="w-3 h-3" aria-hidden="true" />
            {t.silenceAlarm}
          </span>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          cancelHold();
        }
      }}
      onBlur={cancelHold}
      className={`keycap relative overflow-hidden flex items-center justify-center gap-2 rounded-xl border border-warning/60 text-text-primary font-semibold min-h-[54px] [@media(min-height:860px)]:min-h-[64px] px-4 cursor-pointer select-none ${className}`}
      aria-label={`${t.alarmBtn} — ${t.alarmHoldHint}`}
    >
      {/* Progress fill while holding */}
      <div
        className="absolute inset-y-0 left-0 bg-warning/35 pointer-events-none"
        style={{ width: `${holdPct}%` }}
        aria-hidden="true"
      />
      <Bell className="w-5 h-5 text-warning relative z-10 shrink-0" aria-hidden="true" />
      <div className="flex flex-col items-start leading-tight relative z-10">
        <span className="text-sm font-bold">{t.alarmBtn}</span>
        <span className="text-[11px] text-text-secondary">
          {holdPct > 0 ? `${Math.round(holdPct)}%` : t.alarmHoldHint}
        </span>
      </div>
    </button>
  );
}
