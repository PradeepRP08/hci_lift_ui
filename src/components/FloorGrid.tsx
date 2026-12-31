import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  OctagonAlert,
  RotateCcw,
  Wrench,
  X,
} from 'lucide-react';
import { FLOORS } from '../engine/floors';
import {
  canSelectFloors,
  getRouteEstimatedSeconds,
  orderStopQueue,
} from '../engine/simulation';
import { useElevatorStore } from '../store/useElevatorStore';
import type { FloorId } from '../types/lift';
import { getFloorLabel, getTranslations } from '../utils/i18n';
import { RouteStrip } from './RouteStrip';

interface FloorGridProps {
  expanded?: boolean;
  compact?: boolean;
}

/**
 * Multi-floor precision anodized keypad (4 x 5 = 20 floors).
 * Clicking toggles floors into a pending multi-stop list; Confirm orders all
 * stops via the LOOK dispatch algorithm and starts the trip.
 */
export function FloorGrid({ expanded = false, compact = false }: FloorGridProps) {
  const elevator = useElevatorStore((s) => s.elevator);
  const lang = useElevatorStore((s) => s.prefs.language);
  const dispatch = useElevatorStore((s) => s.dispatch);
  const t = getTranslations(lang);

  const selectable = canSelectFloors(elevator);
  const pendingCount = elevator.pendingFloorIds.length;
  const canConfirm = selectable && pendingCount > 0;
  const canClear = pendingCount > 0;
  const canCancel =
    elevator.motion === 'idle' && (elevator.departureQueued || elevator.queueFloorIds.length > 0);

  const previewOrdered = orderStopQueue(
    elevator.position,
    [...elevator.queueFloorIds, ...elevator.pendingFloorIds],
    elevator.lastDirection,
  );
  const stopOrderMap = new Map(previewOrdered.map((id, i) => [id, i + 1]));
  const totalEtaSec = getRouteEstimatedSeconds(
    elevator.position,
    previewOrdered,
    elevator.passengers,
  );

  let disabledReason: string | null = null;
  let ReasonIcon = Lock;
  let reasonTone = 'bg-card border-border text-text-secondary';

  if (elevator.safety === 'emergency') {
    disabledReason = t.emergencyDisabledReason;
    ReasonIcon = OctagonAlert;
    reasonTone = 'bg-emergency/15 border-emergency/50 text-emergency';
  } else if (elevator.safety === 'overload') {
    disabledReason = t.overloadDisabledReason;
    ReasonIcon = AlertTriangle;
    reasonTone = 'bg-warning/15 border-warning/50 text-warning';
  } else if (elevator.maintenanceMode) {
    disabledReason = t.maintenanceDisabledReason;
    ReasonIcon = Wrench;
    reasonTone = 'bg-warning/15 border-warning/50 text-warning';
  } else if (elevator.motion !== 'idle') {
    disabledReason = t.movingDisabledReason;
    ReasonIcon = Lock;
    reasonTone = 'bg-accent-cyan/10 border-accent-cyan/40 text-accent-cyan';
  }

  const handleToggleFloor = (floorId: FloorId) => {
    dispatch({ type: 'SELECT_FLOOR', floorId });
  };

  return (
    <section
      className={`flex flex-col gap-2 h-full min-h-0 min-w-0 max-w-full p-3.5 lg:p-4 overflow-hidden ${
        expanded ? 'panel-surface' : ''
      }`}
      aria-label={t.selectDestination}
    >
      {/* Header + Live Route Ribbon */}
      <div className="flex flex-col gap-1.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-text-secondary leading-tight">
              {t.selectDestination}
            </h2>
            <span className="text-[11px] text-text-secondary/75 leading-tight truncate">
              {t.multiSelectHint}
            </span>
          </div>

          {canCancel ? (
            <button
              type="button"
              onClick={() => dispatch({ type: 'CANCEL_TRIP' })}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-warning/50 bg-warning/15 text-warning hover:bg-warning/25 text-xs font-bold cursor-pointer whitespace-nowrap min-h-[32px] shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              {t.cancelTrip}
            </button>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-bg/70 border border-border text-[10px] font-bold uppercase tracking-wider text-text-secondary tabular-nums shrink-0">
              {pendingCount > 0
                ? `${pendingCount} ${pendingCount === 1 ? t.stopLabel : t.stopsLabel}`
                : 'MULTI · LOOK'}
            </span>
          )}
        </div>

        <div className="rounded-xl bg-bg/65 border border-border px-2.5 py-1.5 min-w-0 max-w-full overflow-hidden h-[88px] shrink-0 flex flex-col justify-start">
          <RouteStrip />
        </div>

        {disabledReason && (
          <div
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold leading-tight ${reasonTone}`}
            role="status"
          >
            <ReasonIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{disabledReason}</span>
          </div>
        )}
      </div>

      {/* 4 x 5 CNC-machined multi-select floor keypad — flexes cleanly to NEVER clip */}
      <div
        className={`grid grid-cols-4 grid-rows-5 ${
          compact
            ? 'gap-1.5'
            : expanded
              ? 'gap-2 my-1'
              : 'gap-2 flex-1 min-h-[250px]'
        }`}
        role="group"
        aria-label={t.selectDestination}
      >
        {FLOORS.map((floor) => {
          const isCurrent = floor.id === elevator.currentFloorId;
          const isPending = elevator.pendingFloorIds.includes(floor.id);
          const isQueued = elevator.queueFloorIds.includes(floor.id);
          const stopNum = stopOrderMap.get(floor.id);
          const isDisabled =
            !selectable || isCurrent || (elevator.motion !== 'idle' && isQueued);

          let stateClass =
            'keycap border-[var(--keycap-border)] text-text-primary hover:border-accent-cyan/60 active:scale-[0.97]';

          if (isPending) {
            stateClass =
              'keycap-active border-accent-cyan text-text-on-cyan active:scale-[0.97]';
          } else if (isQueued) {
            stateClass = 'keycap-queued border-accent-blue text-text-primary';
          } else if (isCurrent) {
            stateClass =
              'bg-bg/80 border-accent-cyan/40 text-text-secondary cursor-not-allowed';
          } else if (!selectable) {
            stateClass =
              'bg-bg/45 border-border/50 text-text-secondary/45 cursor-not-allowed';
          }

          return (
            <button
              key={floor.id}
              type="button"
              onClick={() => handleToggleFloor(floor.id)}
              disabled={isDisabled}
              aria-pressed={isPending}
              aria-label={`Floor ${floor.id} — ${getFloorLabel(floor, lang)}${
                isCurrent ? `, ${t.currentFloorDisabled}` : ''
              }${isPending ? `, ${t.pendingFloor} (stop ${stopNum})` : ''}${
                isQueued ? `, ${t.confirmedFloor} (stop ${stopNum})` : ''
              }`}
              className={`relative flex flex-col items-center justify-center rounded-xl border font-extrabold tabular-nums transition-all duration-150 select-none overflow-hidden min-h-0 px-1 py-1 ${
                compact
                  ? 'min-h-[50px] text-lg'
                  : expanded
                    ? 'min-h-[76px] lg:min-h-[88px] text-3xl'
                    : 'text-xl xl:text-2xl [@media(min-height:940px)]:min-h-[80px] [@media(min-height:940px)]:text-[1.75rem]'
              } ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'} ${stateClass}`}
            >
              {/* Subtle top micro LED bar */}
              <span
                aria-hidden="true"
                className={`w-5 h-[2px] rounded-full mb-1 shrink-0 ${
                  isPending
                    ? 'bg-text-on-cyan/70'
                    : isQueued
                      ? 'bg-accent-cyan'
                      : isCurrent
                        ? 'bg-accent-cyan/80'
                        : 'bg-[var(--led-idle)]'
                }`}
              />

              {/* Stop sequence badge for multi-floor selection */}
              {stopNum !== undefined && !isCurrent && (
                <span
                  aria-hidden="true"
                  className={`absolute top-1.5 right-1.5 min-w-[17px] h-[17px] px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center leading-none ${
                    isPending
                      ? 'bg-text-on-cyan text-accent-cyan'
                      : 'bg-accent-blue text-white'
                  }`}
                >
                  {stopNum}
                </span>
              )}

              <span className="leading-none tracking-tight">{floor.id}</span>

              {(isCurrent || isQueued) && (
                <span
                  className={`text-[9px] font-bold uppercase tracking-[0.14em] mt-1 leading-none ${
                    isQueued ? 'text-accent-cyan' : 'text-accent-cyan'
                  }`}
                >
                  {isCurrent ? t.nowLabel : 'Q'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Clear & Confirm multi-stop CTA — always visible, never clipped */}
      <div className="grid grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] gap-2 shrink-0 pt-0.5">
        <button
          type="button"
          onClick={() => dispatch({ type: 'CLEAR_SELECTION' })}
          disabled={!canClear}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border font-bold text-sm transition-colors h-[46px] [@media(min-height:860px)]:h-[54px] [@media(min-height:960px)]:h-[64px] px-3 ${
            canClear
              ? 'border-border-strong bg-card hover:bg-card-hover text-text-primary cursor-pointer'
              : 'border-border/50 bg-bg/40 text-text-secondary/45 cursor-not-allowed'
          }`}
        >
          <X className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.clear}</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch({ type: 'CONFIRM_TRIP' })}
          disabled={!canConfirm}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border font-extrabold text-sm transition-all h-[46px] [@media(min-height:860px)]:h-[54px] [@media(min-height:960px)]:h-[64px] px-3 ${
            canConfirm
              ? 'keycap-active border-accent-cyan text-text-on-cyan hover:brightness-110 active:scale-[0.98] cursor-pointer'
              : 'border-border/50 bg-bg/40 text-text-secondary/45 cursor-not-allowed'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate tabular-nums">
            {pendingCount > 0
              ? `${t.confirm} ${pendingCount} ${
                  pendingCount === 1 ? t.stopLabel : t.stopsLabel
                } (~${totalEtaSec.toFixed(0)}s)`
              : t.confirm}
          </span>
        </button>
      </div>
    </section>
  );
}
