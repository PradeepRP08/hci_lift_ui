import { ArrowRight, Flag, X } from 'lucide-react';
import { getRouteEstimatedSeconds, orderStopQueue } from '../engine/simulation';
import { useElevatorStore } from '../store/useElevatorStore';
import { getTranslations } from '../utils/i18n';

interface RouteStripProps {
  /** Compact inline mode used inside the top bar */
  compact?: boolean;
}

/**
 * Live horizontal metro-line route visualizer displaying the LOOK-ordered
 * active queue + pending multi-floor selections with removable chips.
 */
export function RouteStrip({ compact = false }: RouteStripProps) {
  const elevator = useElevatorStore((s) => s.elevator);
  const lang = useElevatorStore((s) => s.prefs.language);
  const dispatch = useElevatorStore((s) => s.dispatch);
  const t = getTranslations(lang);

  const hasQueue = elevator.queueFloorIds.length > 0;
  const hasPending = elevator.pendingFloorIds.length > 0;

  const previewOrdered = orderStopQueue(
    elevator.position,
    [...elevator.queueFloorIds, ...elevator.pendingFloorIds],
    elevator.lastDirection,
  );
  const totalEtaSec = getRouteEstimatedSeconds(
    elevator.position,
    previewOrdered,
    elevator.passengers,
  );

  if (!hasQueue && !hasPending) {
    if (compact) {
      return (
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-bg/60 text-[11px] font-semibold tracking-[0.14em] uppercase text-text-secondary">
          <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
          <span>{t.motionIdle} · {t.multiSelectHint}</span>
        </div>
      );
    }
    return (
      <div className="flex flex-col gap-1 min-w-0 max-w-full h-full">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.12em] h-4">
          <span className="text-text-secondary/70">{t.pendingFloor} · 0</span>
        </div>
        <div className="flex items-center gap-2 h-[54px] px-0.5 text-xs text-text-secondary">
          <Flag className="w-3.5 h-3.5 text-text-secondary/60 shrink-0" aria-hidden="true" />
          <span className="line-clamp-2">{t.noFloorSelected}</span>
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div
        className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full border border-accent-cyan/40 bg-bg/85 max-w-[460px] overflow-x-auto no-scrollbar tabular-nums"
        aria-label={t.confirmedFloor}
      >
        <span className="text-[11px] font-extrabold text-text-secondary shrink-0">
          {elevator.currentFloorId}
        </span>
        {previewOrdered.map((floorId) => {
          const isActive = floorId === elevator.destinationFloorId;
          const isQueued = elevator.queueFloorIds.includes(floorId);
          return (
            <span key={floorId} className="inline-flex items-center gap-1 shrink-0">
              <ArrowRight className="w-3 h-3 text-accent-cyan/70" aria-hidden="true" />
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                  isActive
                    ? 'bg-accent-blue text-white'
                    : isQueued
                      ? 'bg-accent-blue/25 text-text-primary border border-accent-blue/60'
                      : 'bg-accent-cyan text-text-on-cyan'
                }`}
              >
                {floorId}
              </span>
            </span>
          );
        })}
        <span className="ml-1.5 text-[10px] font-bold text-accent-cyan shrink-0">
          ~{totalEtaSec.toFixed(0)}s
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 min-w-0 max-w-full h-full overflow-hidden">
      <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.12em] min-w-0 h-4 shrink-0">
        <span className="text-accent-cyan truncate">
          {hasQueue && !hasPending ? t.confirmedFloor : t.pendingFloor} ·{' '}
          {previewOrdered.length} {previewOrdered.length === 1 ? t.stopLabel : t.stopsLabel}
        </span>
        <span className="text-text-secondary tabular-nums whitespace-nowrap shrink-0">
          {t.totalLabel} ~{totalEtaSec.toFixed(1)}s
        </span>
      </div>

      {/* Fixed 2-line slot height so keypad NEVER shifts when selecting floors */}
      <div className="flex flex-wrap content-start items-center gap-1.5 h-[54px] overflow-y-auto pr-1 min-w-0 max-w-full tabular-nums">
        <span className="px-2 py-0.5 rounded-md bg-bg border border-border text-[11px] font-bold text-text-secondary shrink-0">
          {elevator.currentFloorId}
        </span>
        {previewOrdered.map((floorId, idx) => {
          const isQueued = elevator.queueFloorIds.includes(floorId);
          const isPending = elevator.pendingFloorIds.includes(floorId);
          const canRemove = elevator.motion === 'idle';
          return (
            <div key={floorId} className="inline-flex items-center gap-1 shrink-0">
              <ArrowRight className="w-2.5 h-2.5 text-accent-cyan/60 shrink-0" aria-hidden="true" />
              <span
                className={`inline-flex items-center gap-1 pl-1.5 pr-1 py-0.5 rounded-md text-[11px] font-extrabold border ${
                  isQueued
                    ? 'bg-accent-blue/25 border-accent-blue text-text-primary'
                    : 'bg-accent-cyan text-text-on-cyan border-accent-cyan'
                }`}
              >
                <span
                  className={`text-[9px] px-1 rounded ${
                    isQueued ? 'bg-accent-blue text-white' : 'bg-text-on-cyan/20 text-text-on-cyan'
                  }`}
                >
                  {idx + 1}
                </span>
                <span>{floorId}</span>
                {canRemove && (
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        isPending
                          ? { type: 'REMOVE_PENDING_FLOOR', floorId }
                          : { type: 'REMOVE_QUEUED_FLOOR', floorId },
                      )
                    }
                    className={`w-4 h-4 rounded-full flex items-center justify-center cursor-pointer ${
                      isQueued
                        ? 'hover:bg-white/20 text-text-primary'
                        : 'hover:bg-black/20 text-text-on-cyan'
                    }`}
                    aria-label={`Remove floor ${floorId}`}
                  >
                    <X className="w-2.5 h-2.5" aria-hidden="true" />
                  </button>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
