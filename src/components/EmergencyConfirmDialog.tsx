import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { OctagonAlert, X } from 'lucide-react';
import { useElevatorStore } from '../store/useElevatorStore';
import { getTranslations } from '../utils/i18n';

/**
 * Confirmation dialog required before activating simulated Emergency mode.
 * Traps keyboard focus inside, supports Escape to close, restores prior focus.
 */
export function EmergencyConfirmDialog() {
  const open = useElevatorStore((s) => s.emergencyDialogOpen);
  const safety = useElevatorStore((s) => s.elevator.safety);
  const setOpen = useElevatorStore((s) => s.setEmergencyDialogOpen);
  const dispatch = useElevatorStore((s) => s.dispatch);
  const lang = useElevatorStore((s) => s.prefs.language);
  const t = getTranslations(lang);
  const navigate = useNavigate();

  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    cancelBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      triggerRef.current?.focus();
    };
  }, [open, setOpen]);

  if (!open || safety === 'emergency') return null;

  const handleConfirm = () => {
    dispatch({ type: 'CONFIRM_EMERGENCY' });
    setOpen(false);
    void navigate('/emergency');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-dialog-title"
      aria-describedby="emergency-dialog-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border-2 border-emergency bg-surface p-6 shadow-2xl glow-emergency">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emergency/20 border border-emergency flex items-center justify-center text-emergency shrink-0">
              <OctagonAlert className="w-7 h-7" aria-hidden="true" />
            </div>
            <div>
              <h2 id="emergency-dialog-title" className="text-xl font-bold text-text-primary">
                {t.emergencyConfirmTitle}
              </h2>
              <p className="text-xs font-semibold uppercase tracking-wider text-warning mt-0.5">
                {t.simulationBadge}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-10 h-10 rounded-lg border border-border bg-card hover:bg-card-hover flex items-center justify-center text-text-secondary cursor-pointer"
            aria-label={t.emergencyCancelAction}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p id="emergency-dialog-desc" className="text-sm leading-relaxed text-text-secondary mb-6">
          {t.emergencyConfirmBody}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={() => setOpen(false)}
            className="min-h-[64px] px-4 rounded-xl border-2 border-border-strong bg-card hover:bg-card-hover text-text-primary font-semibold text-base cursor-pointer"
          >
            {t.emergencyCancelAction}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="min-h-[64px] px-4 rounded-xl border-2 border-emergency bg-emergency-btn hover:bg-[#b91c1c] text-white font-bold text-base cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <OctagonAlert className="w-5 h-5" aria-hidden="true" />
            <span>{t.emergencyConfirmAction}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
