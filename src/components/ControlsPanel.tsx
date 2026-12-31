import { Link } from 'react-router';
import {
  Activity,
  AlertTriangle,
  ArrowLeftToLine,
  ArrowRightFromLine,
  Minus,
  OctagonAlert,
  Plus,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import {
  canOperateDoors,
  getDoorDwellMs,
  getExcessPassengers,
  getHealthStatus,
  getOccupancyPercent,
} from '../engine/simulation';
import { useElevatorStore } from '../store/useElevatorStore';
import { getTranslations } from '../utils/i18n';
import { AlarmButton } from './AlarmButton';

export function ControlsPanel({ compact = false }: { compact?: boolean }) {
  const elevator = useElevatorStore((s) => s.elevator);
  const lang = useElevatorStore((s) => s.prefs.language);
  const dispatch = useElevatorStore((s) => s.dispatch);
  const setEmergencyDialogOpen = useElevatorStore((s) => s.setEmergencyDialogOpen);
  const t = getTranslations(lang);

  const doorsAllowed = canOperateDoors(elevator);
  const canCloseDoor =
    doorsAllowed &&
    elevator.safety === 'normal' &&
    (elevator.door === 'open' || elevator.door === 'opening');
  const canOpenDoor = doorsAllowed && elevator.door !== 'open';
  const occupancyPct = getOccupancyPercent(elevator);
  const excess = getExcessPassengers(elevator);
  const isOverload = elevator.safety === 'overload';
  const isEmergency = elevator.safety === 'emergency';
  const estWeightKg = elevator.passengers * 75;
  const doorHoldSec = getDoorDwellMs(elevator.passengers) / 1000;
  const health = getHealthStatus(elevator);

  const healthMeta = {
    optimal: { label: t.healthOptimal, icon: ShieldCheck, cls: 'text-success' },
    degraded: { label: t.healthDegraded, icon: Activity, cls: 'text-warning' },
    maintenance: { label: t.healthMaintenance, icon: Wrench, cls: 'text-warning' },
    overload: { label: t.healthOverload, icon: AlertTriangle, cls: 'text-warning' },
    emergency: { label: t.healthEmergency, icon: OctagonAlert, cls: 'text-emergency' },
  }[health];
  const HealthIcon = healthMeta.icon;

  return (
    <section
      className="flex flex-col justify-between gap-3 h-full min-h-0 p-3.5 lg:p-4"
      aria-label={t.controlsTitle}
    >
      {/* Upper Command Deck */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-text-secondary">
            {t.controlsTitle}
          </h2>
          {!doorsAllowed && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-warning">
              {t.lockedLabel}
            </span>
          )}
        </div>

        {/* Door Open / Door Close */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => dispatch({ type: 'DOOR_OPEN' })}
            disabled={!canOpenDoor}
            className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border font-bold h-[72px] [@media(min-height:860px)]:h-[86px] px-2 transition-all ${
              canOpenDoor
                ? 'keycap border-[var(--keycap-border)] hover:border-accent-cyan/60 text-text-primary cursor-pointer'
                : 'border-border/50 bg-bg/40 text-text-secondary/45 cursor-not-allowed'
            }`}
            title={!doorsAllowed ? t.movingDisabledReason : t.doorOpenBtn}
          >
            <ArrowRightFromLine className="w-5 h-5 text-accent-cyan" aria-hidden="true" />
            <span className="text-xs font-bold text-center leading-tight">{t.doorOpenBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => dispatch({ type: 'DOOR_CLOSE' })}
            disabled={!canCloseDoor}
            className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border font-bold h-[72px] [@media(min-height:860px)]:h-[86px] px-2 transition-all ${
              canCloseDoor
                ? 'keycap border-[var(--keycap-border)] hover:border-accent-cyan/60 text-text-primary cursor-pointer'
                : 'border-border/50 bg-bg/40 text-text-secondary/45 cursor-not-allowed'
            }`}
            title={
              !doorsAllowed
                ? t.movingDisabledReason
                : isOverload
                  ? t.overloadDisabledReason
                  : t.doorCloseBtn
            }
          >
            <ArrowLeftToLine className="w-5 h-5 text-accent-cyan" aria-hidden="true" />
            <span className="text-xs font-bold text-center leading-tight">{t.doorCloseBtn}</span>
          </button>
        </div>

        {/* 1s Hold Alarm (independent of Emergency) */}
        <AlarmButton className="w-full" />
      </div>

      {/* Lower Safety & Load Telemetry */}
      <div className="pt-3 border-t border-border flex flex-col gap-3.5">
        {/* Armored Emergency Call Guard */}
        <div className="p-1.5 rounded-2xl border border-emergency/50 safety-bezel">
          {isEmergency ? (
            <div className="grid grid-cols-[1fr_auto] gap-1.5">
              <Link
                to="/emergency"
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-emergency bg-emergency/25 hover:bg-emergency/35 text-emergency font-extrabold tracking-[0.04em] uppercase h-[60px] [@media(min-height:860px)]:h-[72px] px-3 transition-colors emergency-border-pulse text-xs lg:text-sm"
              >
                <OctagonAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {lang === 'ta' ? 'அவசரம் செயல்பாட்டில்' : 'Emergency Active'}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEACTIVATE_EMERGENCY' })}
                className="px-3.5 rounded-xl bg-success text-[#040914] font-extrabold text-xs uppercase tracking-wider h-[60px] [@media(min-height:860px)]:h-[72px] cursor-pointer hover:brightness-110 whitespace-nowrap"
              >
                {lang === 'ta' ? 'நிறுத்து' : 'Deactivate'}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEmergencyDialogOpen(true)}
              className="w-full flex items-center justify-center gap-2.5 rounded-xl border-2 border-emergency bg-emergency-btn hover:bg-[#b91c1c] text-white font-extrabold tracking-[0.08em] uppercase h-[60px] [@media(min-height:860px)]:h-[72px] px-4 cursor-pointer transition-colors glow-emergency"
            >
              <OctagonAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="text-sm lg:text-base">{t.emergencyBtn}</span>
            </button>
          )}
        </div>

        {/* Digital Load Equalizer with inline +/- person controls */}
        <div
          className={`flex flex-col gap-2 pt-3 border-t border-border ${
            isOverload ? 'text-warning' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-text-secondary">
              <Users className="w-3.5 h-3.5 text-accent-cyan" aria-hidden="true" />
              {t.occupancy}
            </span>
            <span
              className={`text-xs font-bold tabular-nums ${
                isOverload ? 'text-warning' : 'text-text-secondary'
              }`}
            >
              {occupancyPct}% · ~{estWeightKg} kg {t.estLabel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 tabular-nums">
            <span className="text-3xl font-extrabold text-text-primary leading-none">
              {elevator.passengers}
              <span className="text-sm font-semibold text-text-secondary ml-1">
                / {elevator.maxPassengers} {t.passengers}
              </span>
            </span>

            <div className="flex items-center gap-1.5 shrink-0" role="group" aria-label={t.occupancy}>
              <button
                type="button"
                onClick={() => dispatch({ type: 'ADJUST_PASSENGERS', delta: -1 })}
                disabled={elevator.passengers <= 0}
                aria-label={t.removePersonLabel}
                title={t.removePersonLabel}
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
                  elevator.passengers <= 0
                    ? 'border-border/50 bg-bg/40 text-text-secondary/35 cursor-not-allowed'
                    : 'keycap border-[var(--keycap-border)] hover:border-accent-cyan/60 text-text-primary cursor-pointer active:scale-95'
                }`}
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'ADJUST_PASSENGERS', delta: 1 })}
                disabled={elevator.passengers >= 25}
                aria-label={t.addPersonLabel}
                title={t.addPersonLabel}
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
                  elevator.passengers >= 25
                    ? 'border-border/50 bg-bg/40 text-text-secondary/35 cursor-not-allowed'
                    : elevator.passengers >= elevator.maxPassengers
                      ? 'keycap border-warning/70 bg-warning/15 hover:bg-warning/25 text-warning cursor-pointer active:scale-95'
                      : 'keycap border-accent-cyan/50 hover:border-accent-cyan text-accent-cyan cursor-pointer active:scale-95'
                }`}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Live passenger-scaled door hold duration */}
          <div className="flex items-center justify-between text-[11px] font-medium text-text-secondary tabular-nums">
            <span>{lang === 'ta' ? 'கதவு திறந்திருக்கும் நேரம்' : 'Door hold time'}</span>
            <span className={isOverload ? 'text-warning font-bold' : 'text-accent-cyan font-bold'}>
              {isOverload
                ? lang === 'ta'
                  ? 'திறந்தே இருக்கும்'
                  : 'Held open'
                : `${doorHoldSec.toFixed(1)}s`}
            </span>
          </div>

          {isOverload && (
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-warning leading-none">
              +{excess} {t.overLimitLabel}
            </span>
          )}

          {/* 13 vertical equalizer bars */}
          <div
            className="grid grid-cols-13 gap-1 h-5 items-end"
            role="progressbar"
            aria-valuenow={elevator.passengers}
            aria-valuemin={0}
            aria-valuemax={elevator.maxPassengers}
            aria-label={t.occupancy}
          >
            {Array.from({ length: elevator.maxPassengers }, (_, idx) => {
              const filled = idx < elevator.passengers;
              const barColor = !filled
                ? 'bg-border/60'
                : isOverload
                  ? 'bg-warning'
                  : idx >= 10
                    ? 'bg-accent-blue'
                    : 'bg-success';
              return (
                <span
                  key={idx}
                  className={`rounded-xs transition-all duration-150 ${barColor}`}
                  style={{ height: `${38 + Math.round((idx / 12) * 62)}%` }}
                  aria-hidden="true"
                />
              );
            })}
          </div>

          {/* Live passenger-scaled door hold duration */}
          <div className="flex items-center justify-between text-[11px] font-medium text-text-secondary tabular-nums">
            <span>{lang === 'ta' ? 'கதவு திறந்திருக்கும் நேரம்' : 'Door hold time'}</span>
            <span className={isOverload ? 'text-warning font-bold' : 'text-accent-cyan font-bold'}>
              {isOverload
                ? lang === 'ta'
                  ? 'திறந்தே இருக்கும்'
                  : 'Held open'
                : `${doorHoldSec.toFixed(1)}s`}
            </span>
          </div>

          {isOverload && (
            <Link
              to="/overload"
              className="text-xs font-bold text-warning hover:underline inline-flex items-center gap-1"
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {t.stepOutPrefix} {excess} {t.stepOutSuffix}
            </Link>
          )}
        </div>

        {/* Clean System Health readout (no dead link) */}
        {!compact && (
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
            <div className="flex items-center gap-2.5 min-w-0">
              <HealthIcon className={`w-4 h-4 shrink-0 ${healthMeta.cls}`} aria-hidden="true" />
              <div className="leading-tight min-w-0">
                <p className="text-[10px] uppercase tracking-[0.16em] text-text-secondary font-bold">
                  {t.elevatorHealth}
                </p>
                <p className={`text-sm font-extrabold truncate ${healthMeta.cls}`}>
                  {healthMeta.label}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-text-secondary tabular-nums shrink-0">
              {elevator.completedTrips} {t.servedLabel}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
