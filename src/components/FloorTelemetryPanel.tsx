import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronUp, Clock, DoorClosed, DoorOpen, Flag } from 'lucide-react';
import { getFloorById } from '../engine/floors';
import {
  getEtaSeconds,
  getRouteEstimatedSeconds,
  getTripProgress,
  orderStopQueue,
} from '../engine/simulation';
import { useElevatorStore } from '../store/useElevatorStore';
import { getFloorLabel, getTranslations } from '../utils/i18n';
import { ShaftVisualizer } from './ShaftVisualizer';

interface FloorTelemetryPanelProps {
  compact?: boolean;
}

export function FloorTelemetryPanel({ compact = false }: FloorTelemetryPanelProps) {
  const elevator = useElevatorStore((s) => s.elevator);
  const lang = useElevatorStore((s) => s.prefs.language);
  const reducedMotion = useElevatorStore((s) => s.prefs.reducedMotion);
  const t = getTranslations(lang);

  const currentMeta = getFloorById(elevator.currentFloorId);
  const etaSec = getEtaSeconds(elevator);
  const tripProgress = getTripProgress(elevator);

  const plannedStops = orderStopQueue(
    elevator.position,
    [...elevator.queueFloorIds, ...elevator.pendingFloorIds],
    elevator.lastDirection,
  );
  const totalRouteEta = getRouteEstimatedSeconds(
    elevator.position,
    plannedStops,
    elevator.passengers,
  );

  const motionLabel =
    elevator.motion === 'moving_up'
      ? t.motionUp
      : elevator.motion === 'moving_down'
        ? t.motionDown
        : t.motionIdle;

  const doorLabel =
    elevator.door === 'closed'
      ? t.doorClosed
      : elevator.door === 'open'
        ? t.doorOpen
        : elevator.door === 'opening'
          ? t.doorOpening
          : t.doorClosing;

  const doorColor =
    elevator.door === 'open'
      ? 'text-success'
      : elevator.door === 'opening'
        ? 'text-accent-cyan'
        : elevator.door === 'closing'
          ? 'text-warning'
          : 'text-text-primary';

  const horizonCls =
    elevator.safety === 'emergency'
      ? 'horizon-glow-emergency'
      : elevator.safety === 'overload'
        ? 'horizon-glow-warning'
        : 'horizon-glow';

  const leafOffsetPct = elevator.doorProgress * 92;

  // Compact mobile-first optical layout (side-by-side floor hero + ETA/doors + horizontal rail)
  if (compact) {
    return (
      <section className="flex flex-col gap-3 p-3" aria-label={t.currentFloor}>
        {/* Minimal eyebrow */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                elevator.safety === 'emergency'
                  ? 'bg-emergency led-pulse'
                  : elevator.safety === 'overload'
                    ? 'bg-warning led-pulse'
                    : elevator.motion !== 'idle'
                      ? 'bg-accent-cyan led-pulse'
                      : 'bg-success'
              }`}
              aria-hidden="true"
            />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-secondary">
              {motionLabel}
            </span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-text-secondary tabular-nums">
            {elevator.currentFloorIndex + 1} / 20
          </span>
        </div>

        {/* Hero floor numeral + compact ETA/Door telemetry side-by-side */}
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] items-center gap-3">
          <div className="flex flex-col items-start min-w-0 select-none">
            <div className="flex items-center gap-1.5">
              <div className="flex flex-col items-center justify-center w-5 shrink-0" aria-hidden="true">
                {elevator.motion === 'moving_up' ? (
                  <>
                    <ChevronUp className="w-5 h-5 text-accent-cyan -mb-2.5 led-pulse" strokeWidth={2.75} />
                    <ChevronUp className="w-5 h-5 text-accent-cyan/50" strokeWidth={2.5} />
                  </>
                ) : elevator.motion === 'moving_down' ? (
                  <>
                    <ChevronDown className="w-5 h-5 text-accent-cyan/50 -mb-2.5" strokeWidth={2.5} />
                    <ChevronDown className="w-5 h-5 text-accent-cyan led-pulse" strokeWidth={2.75} />
                  </>
                ) : (
                  <span className="w-1 h-7 rounded-full bg-border-strong/50" />
                )}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={elevator.currentFloorId}
                  initial={
                    reducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: elevator.motion === 'moving_down' ? -16 : 16 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: elevator.motion === 'moving_down' ? 16 : -16 }
                  }
                  transition={{ duration: reducedMotion ? 0 : 0.14 }}
                  className={`font-extrabold leading-[0.88] tracking-[-0.06em] tabular-nums text-[4.1rem] ${
                    elevator.safety === 'emergency'
                      ? 'text-emergency'
                      : elevator.safety === 'overload'
                        ? 'text-warning'
                        : 'text-text-primary'
                  }`}
                >
                  {elevator.currentFloorId}
                </motion.span>
              </AnimatePresence>
            </div>
            <p className="text-xs font-semibold text-text-primary truncate w-full mt-1 pl-6">
              {getFloorLabel(currentMeta, lang)}
            </p>
          </div>

          <div className="flex flex-col gap-2 pl-3 border-l border-border min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.14em] text-text-secondary">
                <Clock className="w-3 h-3 text-accent-cyan" aria-hidden="true" />
                {t.arrivalIn}
              </span>
              <span className="text-xl font-extrabold text-text-primary tabular-nums leading-none">
                {etaSec !== null
                  ? etaSec <= 0.15
                    ? t.arrivingNow
                    : `${etaSec.toFixed(1)}s`
                  : elevator.door === 'open' && elevator.doorDwellRemainingMs > 0
                    ? `${(elevator.doorDwellRemainingMs / 1000).toFixed(1)}s`
                    : '—'}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-1 text-[9px] font-bold uppercase tracking-[0.1em]">
                <span className="inline-flex items-center gap-1 text-text-secondary">
                  {elevator.door === 'open' || elevator.door === 'opening' ? (
                    <DoorOpen className={`w-3 h-3 ${doorColor}`} aria-hidden="true" />
                  ) : (
                    <DoorClosed className={`w-3 h-3 ${doorColor}`} aria-hidden="true" />
                  )}
                  {t.doorStatus}
                </span>
                <span className={doorColor}>{doorLabel}</span>
              </div>

              <div
                className="relative h-7 w-full rounded-md border border-border-strong bg-bg overflow-hidden flex items-center justify-center"
                aria-hidden="true"
              >
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      elevator.safety === 'emergency'
                        ? 'var(--cabin-interior-emergency)'
                        : 'var(--cabin-interior-mini)',
                  }}
                />
                <span className="relative z-0 text-[9px] font-extrabold tracking-widest text-text-primary/80 tabular-nums">
                  {Math.round(elevator.doorProgress * 100)}%
                </span>
                <div
                  className="absolute inset-y-0 left-0 w-1/2 brushed-door border-r border-accent-cyan/70 will-change-transform"
                  style={{ transform: `translateX(-${leafOffsetPct}%)` }}
                />
                <div
                  className="absolute inset-y-0 right-0 w-1/2 brushed-door border-l border-accent-cyan/70 will-change-transform"
                  style={{ transform: `translateX(${leafOffsetPct}%)` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Slim horizontal route rail instead of squished 20-row vertical box */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.16em] text-text-secondary px-0.5">
            <span>{t.shaftTitle}</span>
            {elevator.queueFloorIds.length > 0 && (
              <span className="tabular-nums text-accent-cyan">
                {elevator.queueFloorIds.length} {t.queuedLabel}
              </span>
            )}
          </div>
          <ShaftVisualizer elevator={elevator} compact />
        </div>
      </section>
    );
  }

  return (
    <section
      className="flex flex-col gap-3 h-full min-h-0 p-3.5 lg:p-4"
      aria-label={t.currentFloor}
    >
      <div className="grid gap-4 h-full min-h-0 grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(196px,46%)]">
        {/* Left optical floor stage */}
        <div className="flex flex-col justify-between gap-4 min-w-0">
          {/* Minimal architectural eyebrow */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  elevator.safety === 'emergency'
                    ? 'bg-emergency led-pulse'
                    : elevator.safety === 'overload'
                      ? 'bg-warning led-pulse'
                      : elevator.motion !== 'idle'
                        ? 'bg-accent-cyan led-pulse'
                        : 'bg-success'
                }`}
                aria-hidden="true"
              />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-text-secondary">
                {motionLabel}
              </span>
            </div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-text-secondary tabular-nums">
              {elevator.currentFloorIndex + 1} / 20
            </span>
          </div>

          {/* Monumental borderless optical numeral floating over glowing horizon */}
          <div className="relative flex flex-col items-center justify-center flex-1 min-h-[210px] py-2 select-none">
            {/* Ambient radial glow */}
            <div
              className={`pointer-events-none absolute w-72 h-72 rounded-full blur-[90px] transition-colors duration-300 ${
                elevator.safety === 'emergency'
                  ? 'bg-emergency/22'
                  : elevator.safety === 'overload'
                    ? 'bg-warning/20'
                    : elevator.motion !== 'idle'
                      ? 'bg-accent-cyan/18'
                      : 'bg-accent-blue/10'
              }`}
              aria-hidden="true"
            />

            {/* Direction LED chevron stack */}
            <div className="relative z-10 flex items-center gap-3">
              <div className="flex flex-col items-center justify-center w-10 gap-0" aria-hidden="true">
                {elevator.motion === 'moving_up' ? (
                  <>
                    <ChevronUp className="w-8 h-8 text-accent-cyan -mb-4 led-pulse" strokeWidth={2.75} />
                    <ChevronUp className="w-8 h-8 text-accent-cyan/55" strokeWidth={2.5} />
                  </>
                ) : elevator.motion === 'moving_down' ? (
                  <>
                    <ChevronDown className="w-8 h-8 text-accent-cyan/55 -mb-4" strokeWidth={2.5} />
                    <ChevronDown className="w-8 h-8 text-accent-cyan led-pulse" strokeWidth={2.75} />
                  </>
                ) : (
                  <span className="w-1.5 h-10 rounded-full bg-border-strong/50" />
                )}
              </div>

              {/* >= 160px hero floor digit on 1920x1080 */}
              <div className="relative flex items-center justify-center overflow-hidden min-w-[140px] 2xl:min-w-[230px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={elevator.currentFloorId}
                    initial={
                      reducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: elevator.motion === 'moving_down' ? -26 : 26 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: elevator.motion === 'moving_down' ? 26 : -26 }
                    }
                    transition={{ duration: reducedMotion ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className={`font-extrabold leading-[0.88] tracking-[-0.06em] tabular-nums text-[6rem] sm:text-[7rem] xl:text-[9rem] 2xl:text-[11.25rem] ${
                      elevator.safety === 'emergency'
                        ? 'text-emergency'
                        : elevator.safety === 'overload'
                          ? 'text-warning'
                          : 'text-text-primary'
                    }`}
                  >
                    {elevator.currentFloorId}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            {/* Laser horizon line */}
            <div className={`w-full max-w-[300px] h-[2px] mt-4 rounded-full ${horizonCls}`} aria-hidden="true" />

            {/* Floor subtitle + live trip progress bar */}
            <p className="relative z-10 text-base lg:text-lg font-semibold text-text-primary mt-3 tracking-tight text-center">
              {getFloorLabel(currentMeta, lang)}
            </p>

            {/* Next stop / route progress */}
            <div className="relative z-10 w-full max-w-[280px] mt-2 flex flex-col gap-1.5">
              {elevator.motion !== 'idle' && (
                <>
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-accent-cyan tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Flag className="w-3 h-3" aria-hidden="true" />
                      {t.nextLabel}: {elevator.destinationFloorId}
                    </span>
                    <span>{Math.round(tripProgress * 100)}%</span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full bg-accent-cyan transition-all duration-100"
                      style={{ width: `${Math.max(4, tripProgress * 100)}%` }}
                    />
                  </div>
                </>
              )}
              {elevator.motion === 'idle' && plannedStops.length > 0 && (
                <p className="text-center text-xs font-semibold text-accent-cyan tabular-nums">
                  {plannedStops.length}{' '}
                  {plannedStops.length === 1 ? t.stopLabel : t.stopsLabel} {t.queuedLabel} · ~
                  {totalRouteEta.toFixed(0)}s {t.totalLabel}
                </p>
              )}
            </div>
          </div>

          {/* Bottom live aperture & ETA strip (sleek borderless hairline divider, not heavy boxes) */}
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-text-secondary">
                <Clock className="w-3.5 h-3.5 text-accent-cyan" aria-hidden="true" />
                {t.arrivalIn}
              </span>
              <span className="text-3xl font-extrabold text-text-primary tabular-nums leading-none mt-0.5">
                {etaSec !== null
                  ? etaSec <= 0.15
                    ? t.arrivingNow
                    : `${etaSec.toFixed(1)}s`
                  : elevator.door === 'open' && elevator.doorDwellRemainingMs > 0
                    ? `${(elevator.doorDwellRemainingMs / 1000).toFixed(1)}s`
                    : '—'}
              </span>
              <span className="text-[11px] font-medium text-text-secondary truncate">
                {elevator.destinationFloorId
                  ? elevator.queueFloorIds.length > 1
                    ? `${t.stopLabel} 1/${elevator.queueFloorIds.length} → ${elevator.destinationFloorId}`
                    : `${t.nextLabel}: ${elevator.destinationFloorId}`
                  : elevator.door === 'open' && elevator.doorDwellRemainingMs > 0
                    ? t.openDoorsDwell
                    : t.motionIdle}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 pl-3 border-l border-border min-w-0">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-text-secondary shrink-0">
                  {elevator.door === 'open' || elevator.door === 'opening' ? (
                    <DoorOpen className={`w-3.5 h-3.5 shrink-0 ${doorColor}`} aria-hidden="true" />
                  ) : (
                    <DoorClosed className={`w-3.5 h-3.5 shrink-0 ${doorColor}`} aria-hidden="true" />
                  )}
                  <span>{t.doorStatus}</span>
                </span>
                <span className={`text-[11px] font-extrabold whitespace-nowrap truncate ${doorColor}`}>
                  {doorLabel}
                </span>
              </div>

              {/* Architectural brushed-steel doorway aperture preview */}
              <div
                className="relative h-9 w-full rounded-lg border border-border-strong bg-bg overflow-hidden flex items-center justify-center"
                aria-hidden="true"
              >
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      elevator.safety === 'emergency'
                        ? 'var(--cabin-interior-emergency)'
                        : 'var(--cabin-interior-mini)',
                  }}
                />
                <span className="relative z-0 text-[10px] font-extrabold tracking-widest text-text-primary/80 tabular-nums">
                  {Math.round(elevator.doorProgress * 100)}%
                </span>
                <div
                  className="absolute inset-y-0 left-0 w-1/2 brushed-door border-r border-accent-cyan/70 will-change-transform"
                  style={{ transform: `translateX(-${leafOffsetPct}%)` }}
                />
                <div
                  className="absolute inset-y-0 right-0 w-1/2 brushed-door border-l border-accent-cyan/70 will-change-transform"
                  style={{ transform: `translateX(${leafOffsetPct}%)` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right full-height architectural glass shaft */}
        <div className="flex flex-col gap-1.5 min-h-0">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-text-secondary px-1">
            <span>{t.shaftTitle}</span>
            {elevator.queueFloorIds.length > 0 && (
              <span className="tabular-nums text-accent-cyan">
                {elevator.queueFloorIds.length} {t.queuedLabel}
              </span>
            )}
          </div>
          <div className="hidden md:flex flex-1 min-h-0">
            <ShaftVisualizer elevator={elevator} />
          </div>
          <div className="md:hidden">
            <ShaftVisualizer elevator={elevator} compact />
          </div>
        </div>
      </div>
    </section>
  );
}
