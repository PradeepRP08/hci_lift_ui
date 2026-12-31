import { useEffect, useRef } from 'react';
import {
  BellRing,
  Minus,
  OctagonAlert,
  Plus,
  RotateCcw,
  Users,
  Wifi,
  WifiOff,
  Wrench,
  X,
} from 'lucide-react';
import { FLOORS } from '../engine/floors';
import { useElevatorStore } from '../store/useElevatorStore';
import type { FloorId } from '../types/lift';
import { getFloorLabel, getTranslations } from '../utils/i18n';

export function DemoDrawer() {
  const open = useElevatorStore((s) => s.demoDrawerOpen);
  const setOpen = useElevatorStore((s) => s.setDemoDrawerOpen);
  const elevator = useElevatorStore((s) => s.elevator);
  const dispatch = useElevatorStore((s) => s.dispatch);
  const setEmergencyDialogOpen = useElevatorStore((s) => s.setEmergencyDialogOpen);
  const lang = useElevatorStore((s) => s.prefs.language);
  const t = getTranslations(lang);
  const isTa = lang === 'ta';
  const closeRef = useRef<HTMLButtonElement | null>(null);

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

  const canJump = elevator.motion === 'idle' && elevator.safety !== 'emergency';

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <aside
        id="demo-drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label={t.demoControls}
        className="w-full max-w-sm h-full bg-surface border-l border-border-strong p-5 flex flex-col gap-5 overflow-y-auto shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <h2 className="text-lg font-bold text-text-primary">{t.demoControls}</h2>
            <p className="text-xs text-warning font-medium">
              {t.simulationBadge} · {isTa ? 'சோதனைக் கருவிகள்' : 'Reviewer tools'}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            className="w-10 h-10 rounded-lg border border-border bg-card hover:bg-card-hover flex items-center justify-center text-text-primary cursor-pointer"
            aria-label={isTa ? 'மூடு' : 'Close demo panel'}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="panel-card p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              <Users className="w-4 h-4 text-accent-cyan" aria-hidden="true" />
              {t.passengers}
            </span>
            <span
              className={`text-lg font-bold tabular-nums ${
                elevator.passengers > elevator.maxPassengers ? 'text-warning' : 'text-text-primary'
              }`}
            >
              {elevator.passengers} / {elevator.maxPassengers}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => dispatch({ type: 'ADJUST_PASSENGERS', delta: -1 })}
              className="min-h-[48px] rounded-lg border border-border-strong bg-surface hover:bg-card-hover text-text-primary font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />1
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: 'ADJUST_PASSENGERS', delta: 1 })}
              className="min-h-[48px] rounded-lg border border-border-strong bg-surface hover:bg-card-hover text-text-primary font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />1
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_PASSENGERS', count: 14 })}
              className="min-h-[48px] rounded-lg border border-warning/60 bg-warning/15 hover:bg-warning/25 text-warning font-bold text-xs cursor-pointer"
            >
              {isTa ? '14 (அதிகம்)' : 'Set 14 (Over)'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_PASSENGERS', count: 13 })}
              className="min-h-[40px] rounded-lg border border-border bg-surface hover:bg-card-hover text-text-secondary text-xs font-semibold cursor-pointer"
            >
              {isTa ? '13 (அதிகபட்சம்)' : 'Set 13 (Max OK)'}
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_PASSENGERS', count: 4 })}
              className="min-h-[40px] rounded-lg border border-border bg-surface hover:bg-card-hover text-text-secondary text-xs font-semibold cursor-pointer"
            >
              {isTa ? '4 (இயல்பு)' : 'Set 4 (Normal)'}
            </button>
          </div>
        </div>

        <div className="panel-card p-4 flex flex-col gap-2.5">
          <label
            htmlFor="demo-jump-floor"
            className="text-xs font-semibold uppercase tracking-wider text-text-secondary"
          >
            {isTa ? 'தளத்திற்குத் தாவு (நிற்கும் போது)' : 'Jump to Floor (idle only)'}
          </label>
          <select
            id="demo-jump-floor"
            disabled={!canJump}
            value={elevator.currentFloorId}
            onChange={(e) =>
              dispatch({ type: 'JUMP_TO_FLOOR', floorId: e.target.value as FloorId })
            }
            className="min-h-[48px] px-3 rounded-lg border border-border-strong bg-surface text-text-primary text-sm font-semibold disabled:opacity-50"
          >
            {FLOORS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.id} — {getFloorLabel(f, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="panel-card p-4 flex flex-col gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            {isTa ? 'அமைப்பு நிலைகள்' : 'System States'}
          </span>

          <button
            type="button"
            onClick={() =>
              dispatch({
                type: 'SET_CONNECTIVITY',
                status: elevator.connectivity === 'online' ? 'offline' : 'online',
              })
            }
            className={`min-h-[48px] px-3 rounded-lg border flex items-center justify-between text-sm font-semibold cursor-pointer ${
              elevator.connectivity === 'online'
                ? 'border-success/40 bg-success/10 text-success'
                : 'border-warning/50 bg-warning/15 text-warning'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {elevator.connectivity === 'online' ? (
                <Wifi className="w-4 h-4" aria-hidden="true" />
              ) : (
                <WifiOff className="w-4 h-4" aria-hidden="true" />
              )}
              {t.connectionStatus}
            </span>
            <span>{elevator.connectivity === 'online' ? t.online : t.offline}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              dispatch({ type: 'SET_MAINTENANCE', enabled: !elevator.maintenanceMode })
            }
            className={`min-h-[48px] px-3 rounded-lg border flex items-center justify-between text-sm font-semibold cursor-pointer ${
              elevator.maintenanceMode
                ? 'border-warning/60 bg-warning/20 text-warning'
                : 'border-border-strong bg-surface text-text-primary hover:bg-card-hover'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Wrench className="w-4 h-4" aria-hidden="true" />
              {t.systemMaintenance}
            </span>
            <span>{elevator.maintenanceMode ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              dispatch({ type: elevator.alarmActive ? 'CLEAR_ALARM' : 'TRIGGER_ALARM' })
            }
            className="min-h-[48px] px-3 rounded-lg border border-warning/50 bg-surface hover:bg-card-hover text-text-primary flex items-center justify-between text-sm font-semibold cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <BellRing className="w-4 h-4 text-warning" aria-hidden="true" />
              {t.alarmBtn}
            </span>
            <span>{elevator.alarmActive ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        <div className="flex flex-col gap-2.5 mt-auto pt-3 border-t border-border">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setEmergencyDialogOpen(true);
            }}
            className="min-h-[52px] rounded-xl bg-emergency-btn hover:bg-[#b91c1c] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <OctagonAlert className="w-5 h-5" aria-hidden="true" />
            {t.emergencyConfirmAction}
          </button>

          <button
            type="button"
            onClick={() => dispatch({ type: 'RESET_SIMULATION' })}
            className="min-h-[52px] rounded-xl border-2 border-accent-cyan/60 bg-accent-cyan/10 hover:bg-accent-cyan/20 text-accent-cyan font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            {t.resetSimulation}
          </button>
        </div>
      </aside>
    </div>
  );
}
