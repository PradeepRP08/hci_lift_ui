import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Delete, Lock, ShieldAlert, X } from 'lucide-react';
import { useElevatorStore } from '../store/useElevatorStore';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export function ServicePinDialog() {
  const open = useElevatorStore((s) => s.servicePinDialogOpen);
  const setOpen = useElevatorStore((s) => s.setServicePinDialogOpen);
  const unlockService = useElevatorStore((s) => s.unlockService);
  const lang = useElevatorStore((s) => s.prefs.language);
  const isTa = lang === 'ta';
  const navigate = useNavigate();

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      setPin('');
      setError('');
    }
  }, [open]);

  const submitPin = useCallback(
    (candidate: string) => {
      if (candidate.length !== 6) {
        setError(isTa ? '6 இலக்க PIN-ஐ உள்ளிடவும்.' : 'Enter all 6 digits.');
        return;
      }
      const ok = unlockService(candidate);
      if (ok) {
        setPin('');
        setError('');
        void navigate('/service');
      } else {
        setError(isTa ? 'தவறான PIN. மீண்டும் முயற்சிக்கவும்.' : 'Incorrect PIN. Try again.');
        setPin('');
      }
    },
    [isTa, navigate, unlockService],
  );

  const pressDigit = useCallback(
    (digit: string) => {
      setError('');
      setPin((prev) => {
        if (prev.length >= 6) return prev;
        const next = prev + digit;
        if (next.length === 6) {
          globalThis.setTimeout(() => submitPin(next), 90);
        }
        return next;
      });
    },
    [submitPin],
  );

  const pressBackspace = useCallback(() => {
    setError('');
    setPin((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      } else if (/^\d$/.test(e.key)) {
        e.preventDefault();
        pressDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        pressBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitPin(pin);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, pin, pressBackspace, pressDigit, setOpen, submitPin]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-pin-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="w-full max-w-sm rounded-2xl border-2 border-warning/60 bg-surface p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-warning/15 border border-warning/60 flex items-center justify-center text-warning shrink-0">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="service-pin-title" className="text-lg font-bold text-text-primary leading-tight">
                {isTa ? 'சேவை முறை PIN' : 'Service Mode Access'}
              </h2>
              <p className="text-xs text-text-secondary">
                {isTa ? '6 இலக்க கடவுச்சொல் உள்ளிடவும்' : 'Enter 6-digit technician PIN'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={isTa ? 'மூடு' : 'Close'}
            className="w-9 h-9 rounded-lg border border-border bg-card hover:bg-card-hover flex items-center justify-center text-text-secondary cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Masked 6-dot PIN indicator */}
        <div className="flex items-center justify-center gap-3 py-4 rounded-xl bg-bg border border-border mb-3">
          {Array.from({ length: 6 }, (_, i) => {
            const filled = i < pin.length;
            return (
              <span
                key={i}
                aria-hidden="true"
                className={`w-4 h-4 rounded-full border-2 transition-all ${
                  error
                    ? 'border-emergency bg-emergency/20'
                    : filled
                      ? 'border-accent-cyan bg-accent-cyan glow-cyan scale-110'
                      : 'border-border-strong bg-transparent'
                }`}
              />
            );
          })}
          <span className="sr-only">{pin.length} of 6 digits entered</span>
        </div>

        {error ? (
          <p className="text-xs font-semibold text-emergency text-center mb-3 flex items-center justify-center gap-1" role="alert">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        ) : (
          <div className="h-4 mb-3" aria-hidden="true" />
        )}

        {/* Touch Keypad */}
        <div className="grid grid-cols-3 gap-2.5 tabular-nums">
          {KEYS.map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => pressDigit(digit)}
              className="keycap min-h-[56px] rounded-xl border border-[var(--keycap-border)] hover:border-accent-cyan/60 text-xl font-extrabold text-text-primary cursor-pointer active:scale-95"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setPin('');
              setError('');
            }}
            className="min-h-[56px] rounded-xl border border-border bg-card hover:bg-card-hover text-xs font-bold text-text-secondary cursor-pointer"
          >
            {isTa ? 'அழி' : 'Clear'}
          </button>
          <button
            type="button"
            onClick={() => pressDigit('0')}
            className="keycap min-h-[56px] rounded-xl border border-[var(--keycap-border)] hover:border-accent-cyan/60 text-xl font-extrabold text-text-primary cursor-pointer active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={pressBackspace}
            aria-label={isTa ? 'நீக்கு' : 'Backspace'}
            className="min-h-[56px] rounded-xl border border-border bg-card hover:bg-card-hover text-text-primary flex items-center justify-center cursor-pointer"
          >
            <Delete className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
