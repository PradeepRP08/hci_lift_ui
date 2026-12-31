import { ArrowDown, ArrowUp } from 'lucide-react';
import { FLOORS_DESCENDING, MAX_FLOOR_INDEX, getFloorIndex } from '../engine/floors';
import { orderStopQueue } from '../engine/simulation';
import type { ElevatorState } from '../types/lift';

interface ShaftVisualizerProps {
  elevator: ElevatorState;
  compact?: boolean;
}

/**
 * Architectural glass hoistway displaying all 20 stops, live laser route
 * corridor spanning every queued/pending stop, numbered stop beacons,
 * inverse counterweight, and glass-and-titanium cabin with sliding doors.
 */
export function ShaftVisualizer({ elevator, compact = false }: ShaftVisualizerProps) {
  const floorCount = MAX_FLOOR_INDEX + 1;
  const slotPercent = 100 / floorCount;
  const topPercent = ((MAX_FLOOR_INDEX - elevator.position) / floorCount) * 100;
  const counterweightOffset = elevator.position * 100;

  const orderedRoute = orderStopQueue(
    elevator.position,
    [...elevator.queueFloorIds, ...elevator.pendingFloorIds],
    elevator.lastDirection,
  );
  const stopOrderMap = new Map(orderedRoute.map((id, i) => [id, i + 1]));

  // Illuminated vertical rail segment from current cabin position to extreme queued stop
  const routeIndices = [elevator.position, ...orderedRoute.map((id) => getFloorIndex(id))];
  const minIdx = Math.min(...routeIndices);
  const maxIdx = Math.max(...routeIndices);
  const beamTopPct = ((MAX_FLOOR_INDEX - maxIdx) / floorCount) * 100 + slotPercent * 0.5;
  const beamHeightPct = Math.max(0, ((maxIdx - minIdx) / floorCount) * 100);

  const leafOffsetPct = elevator.doorProgress * 92;
  const cabinBorder =
    elevator.safety === 'emergency'
      ? 'border-emergency glow-emergency'
      : elevator.safety === 'overload'
        ? 'border-warning glow-warning'
        : elevator.motion !== 'idle'
          ? 'border-accent-cyan glow-cyan'
          : 'border-accent-blue/80 glow-blue';

  return (
    <div
      className={`relative flex flex-col w-full select-none ${
        compact ? 'h-[240px]' : 'h-[280px] sm:h-full min-h-[260px]'
      } rounded-2xl border border-border-strong bg-[var(--shaft-bg)] p-2 overflow-hidden`}
      role="img"
      aria-label={`Elevator shaft showing cabin at floor ${elevator.currentFloorId}${
        orderedRoute.length > 0 ? `, queued stops ${orderedRoute.join(', ')}` : ''
      }, doors ${elevator.door}`}
    >
      {/* Top drive assembly cap */}
      <div
        className="h-2 mb-1.5 rounded-full bg-surface-elevated border border-border flex items-center justify-center gap-2 shrink-0"
        aria-hidden="true"
      >
        <span className="w-8 h-[2px] rounded-full bg-border-strong" />
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            elevator.safety === 'emergency'
              ? 'bg-emergency led-pulse'
              : elevator.motion !== 'idle'
                ? 'bg-accent-cyan led-pulse'
                : 'bg-success'
          }`}
        />
        <span className="w-8 h-[2px] rounded-full bg-border-strong" />
      </div>

      <div className="flex flex-1 min-h-0 w-full">
        {/* Floor scale */}
        <div className="flex flex-col justify-between w-9 shrink-0 pr-1.5 tabular-nums">
          {FLOORS_DESCENDING.map((floor) => {
            const isCurrent = floor.index === elevator.currentFloorIndex;
            const stopOrder = stopOrderMap.get(floor.id);
            const isQueued = elevator.queueFloorIds.includes(floor.id);

            return (
              <div
                key={floor.id}
                className="flex items-center justify-end"
                style={{ height: `${slotPercent}%` }}
              >
                <span
                  className={`text-[10px] leading-none font-bold px-1.5 py-0.5 rounded transition-colors ${
                    isCurrent
                      ? 'bg-accent-cyan text-text-on-cyan'
                      : stopOrder !== undefined
                        ? isQueued
                          ? 'bg-accent-blue text-white'
                          : 'bg-accent-cyan/25 text-accent-cyan border border-accent-cyan/60'
                        : 'text-text-secondary/80'
                  }`}
                >
                  {floor.id}
                </span>
              </div>
            );
          })}
        </div>

        {/* Glass hoistway column */}
        <div className="relative flex-1 rounded-xl bg-[var(--shaft-track)] border border-border overflow-hidden">
          {/* Twin brushed guide rails */}
          <div
            className="absolute top-0 bottom-0 left-[12%] w-[1.5px] bg-[var(--rail-line)] pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute top-0 bottom-0 right-[16%] w-[1.5px] bg-[var(--rail-line)] pointer-events-none"
            aria-hidden="true"
          />

          {/* Glowing vertical active route beam */}
          {orderedRoute.length > 0 && beamHeightPct > 0 && (
            <div
              className="absolute left-1/2 -translate-x-1/2 w-[3px] rounded-full bg-accent-cyan/55 pointer-events-none"
              style={{
                top: `${beamTopPct}%`,
                height: `${beamHeightPct}%`,
                boxShadow: '0 0 14px rgba(34, 211, 238, 0.7)',
              }}
              aria-hidden="true"
            />
          )}

          {/* Subtle center cable */}
          <div
            className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-border-strong/50 pointer-events-none"
            aria-hidden="true"
          />

          {/* Floor laser ticks + stop order badges */}
          {FLOORS_DESCENDING.map((floor) => {
            const isCurrent = floor.index === elevator.currentFloorIndex;
            const stopOrder = stopOrderMap.get(floor.id);
            const isQueued = elevator.queueFloorIds.includes(floor.id);
            const isZoneRule = floor.id === '14' || floor.id === '10' || floor.id === '1';

            return (
              <div
                key={floor.id}
                className={`absolute left-0 right-0 flex items-center justify-end pr-4 border-b ${
                  isZoneRule ? 'border-border-strong/70' : 'border-[var(--tick-line)]'
                } last:border-b-0 ${isCurrent ? 'bg-accent-cyan/[0.08]' : ''}`}
                style={{
                  top: `${((MAX_FLOOR_INDEX - floor.index) / floorCount) * 100}%`,
                  height: `${slotPercent}%`,
                }}
              >
                {stopOrder !== undefined && !isCurrent && (
                  <span
                    className={`inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-extrabold tabular-nums ${
                      isQueued
                        ? 'bg-accent-blue text-white glow-blue'
                        : 'bg-accent-cyan text-text-on-cyan glow-cyan'
                    }`}
                  >
                    {stopOrder}
                  </span>
                )}
              </div>
            );
          })}

          {/* Inverse-moving counterweight */}
          <div
            className="absolute right-0.5 w-1.5 rounded-[2px] bg-slate-500/50 will-change-transform pointer-events-none"
            style={{
              top: 0,
              height: `${slotPercent}%`,
              transform: `translateY(${counterweightOffset}%)`,
            }}
            aria-hidden="true"
          />

          {/* Glass-and-titanium cabin */}
          <div
            className={`absolute left-2 right-3.5 rounded-md border-2 overflow-hidden flex items-center justify-center will-change-transform ${cabinBorder}`}
            style={{
              top: 0,
              height: `${slotPercent}%`,
              transform: `translateY(${topPercent * floorCount}%)`,
              transition: 'border-color 180ms ease',
            }}
          >
            {/* Warm cabin interior glow */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  elevator.safety === 'emergency'
                    ? 'var(--cabin-interior-emergency)'
                    : 'var(--cabin-interior-mini)',
              }}
            />

            {/* Sliding doors */}
            <div
              className="absolute inset-y-0 left-0 w-1/2 brushed-door border-r border-accent-cyan/70 will-change-transform"
              style={{ transform: `translateX(-${leafOffsetPct}%)` }}
              aria-hidden="true"
            />
            <div
              className="absolute inset-y-0 right-0 w-1/2 brushed-door border-l border-accent-cyan/70 will-change-transform"
              style={{ transform: `translateX(${leafOffsetPct}%)` }}
              aria-hidden="true"
            />

            <div
              className="relative z-10 inline-flex items-center gap-0.5 text-[9px] font-extrabold tabular-nums px-1.5 py-0.5 rounded bg-surface/95 text-text-primary border border-border-strong pointer-events-none"
              aria-hidden="true"
            >
              {elevator.motion === 'moving_up' && (
                <ArrowUp className="w-2.5 h-2.5 text-accent-cyan" />
              )}
              {elevator.motion === 'moving_down' && (
                <ArrowDown className="w-2.5 h-2.5 text-accent-cyan" />
              )}
              <span>{elevator.currentFloorId}</span>
            </div>
          </div>
        </div>

        {/* Zone bracket labels */}
        {!compact && (
          <div className="hidden sm:flex flex-col justify-between pl-1.5 w-5 shrink-0 text-[8px] uppercase tracking-[0.22em] text-text-secondary/55 font-bold">
            <span className="[writing-mode:vertical-rl] rotate-180 text-center">Sky</span>
            <span className="[writing-mode:vertical-rl] rotate-180 text-center">Exec</span>
            <span className="[writing-mode:vertical-rl] rotate-180 text-center">Tower</span>
            <span className="[writing-mode:vertical-rl] rotate-180 text-center">Park</span>
          </div>
        )}
      </div>
    </div>
  );
}
