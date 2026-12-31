import type {
  ElevatorEvent,
  ElevatorState,
  FloorId,
  NoticeCode,
  SimulationNotice,
} from '../types/lift';
import { ELEVATOR_CONFIG } from './config';
import {
  MAX_FLOOR_INDEX,
  MIN_FLOOR_INDEX,
  getFloorByIndex,
  getFloorIndex,
} from './floors';

const EPSILON = 1e-6;

/**
 * Dynamic passenger-scaled door dwell time:
 * - 0–1 passenger: 3.0 s base
 * - +0.65 s for each additional passenger (more people need more time to exit/board)
 * - Capped at 11.0 s for practical operation
 */
export function getDoorDwellMs(passengers: number): number {
  const safeCount = Math.max(0, Math.round(passengers));
  const extraCount = Math.max(0, safeCount - 1);
  const rawMs = ELEVATOR_CONFIG.doorDwellMs + extraCount * ELEVATOR_CONFIG.doorDwellPerPassengerMs;
  return Math.min(ELEVATOR_CONFIG.doorDwellMaxMs, rawMs);
}

/** Smooth cubic ease-in-out for realistic lift acceleration & deceleration. */
export function easeInOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

/**
 * LOOK elevator dispatch algorithm:
 * Orders unique target floors (excluding the current floor) to minimize
 * backtracking. Sweeps in the preferred direction first (falling back to the
 * nearest side when idle with no bias), then reverses smoothly.
 */
export function orderStopQueue(
  currentPosition: number,
  floors: readonly FloorId[],
  preferredDirection: 'up' | 'down' | null,
): FloorId[] {
  const currentRounded = Math.round(currentPosition);
  const unique = Array.from(new Set(floors)).filter(
    (id) => getFloorIndex(id) !== currentRounded,
  );
  if (unique.length <= 1) {
    return unique;
  }

  const above = unique
    .filter((id) => getFloorIndex(id) > currentPosition + EPSILON)
    .sort((a, b) => getFloorIndex(a) - getFloorIndex(b));
  const below = unique
    .filter((id) => getFloorIndex(id) < currentPosition - EPSILON)
    .sort((a, b) => getFloorIndex(b) - getFloorIndex(a));

  if (above.length === 0) return below;
  if (below.length === 0) return above;

  if (preferredDirection === 'up') {
    return [...above, ...below];
  }
  if (preferredDirection === 'down') {
    return [...below, ...above];
  }

  const nearestAbove = above[0]!;
  const nearestBelow = below[0]!;
  const distUp = getFloorIndex(nearestAbove) - currentPosition;
  const distDown = currentPosition - getFloorIndex(nearestBelow);
  return distUp <= distDown ? [...above, ...below] : [...below, ...above];
}

function appendNotice(
  state: ElevatorState,
  code: NoticeCode,
  severity: SimulationNotice['severity'],
  extras: Partial<
    Pick<
      SimulationNotice,
      'floorId' | 'floorCount' | 'nextFloorId' | 'excessPassengers' | 'connectivity'
    >
  > = {},
): ElevatorState {
  const notice: SimulationNotice = {
    id: state.nextNoticeId,
    code,
    severity,
    timestampMs: state.simTimeMs,
    ...extras,
  };
  const nextLog = [...state.eventLog, notice].slice(-ELEVATOR_CONFIG.maxEventLogLength);
  return {
    ...state,
    lastNotice: notice,
    eventLog: nextLog,
    nextNoticeId: state.nextNoticeId + 1,
  };
}

function withPosition(state: ElevatorState, position: number): ElevatorState {
  const clamped = Math.max(MIN_FLOOR_INDEX, Math.min(MAX_FLOOR_INDEX, position));
  const floor = getFloorByIndex(clamped);
  return {
    ...state,
    position: clamped,
    currentFloorIndex: floor.index,
    currentFloorId: floor.id,
  };
}

function withPending(state: ElevatorState, pendingFloorIds: readonly FloorId[]): ElevatorState {
  return {
    ...state,
    pendingFloorIds,
    pendingFloorId: pendingFloorIds[0] ?? null,
  };
}

export function createInitialState(initialTimeMs = 0): ElevatorState {
  const startFloorIndex = getFloorIndex(ELEVATOR_CONFIG.initialFloorId);
  const startFloor = getFloorByIndex(startFloorIndex);
  const initialNotice: SimulationNotice = {
    id: 1,
    code: 'ready',
    severity: 'info',
    timestampMs: initialTimeMs,
    floorId: startFloor.id,
  };

  return {
    buildingId: ELEVATOR_CONFIG.buildingId,
    liftId: ELEVATOR_CONFIG.liftId,
    motion: 'idle',
    door: 'closed',
    safety: 'normal',
    position: startFloorIndex,
    currentFloorIndex: startFloorIndex,
    currentFloorId: startFloor.id,
    pendingFloorIds: [],
    pendingFloorId: null,
    queueFloorIds: [],
    destinationFloorId: null,
    tripStartPosition: null,
    tripElapsedMs: 0,
    tripDurationMs: 0,
    doorDwellRemainingMs: 0,
    doorProgress: 0,
    lastDirection: null,
    passengers: ELEVATOR_CONFIG.demoDefaultPassengers,
    maxPassengers: ELEVATOR_CONFIG.maxPassengers,
    alarmActive: false,
    maintenanceMode: false,
    connectivity: 'online',
    departureQueued: false,
    simTimeMs: initialTimeMs,
    completedTrips: 0,
    lastNotice: initialNotice,
    eventLog: [initialNotice],
    nextNoticeId: 2,
  };
}

function beginLeg(
  state: ElevatorState,
  targetFloorId: FloorId,
  queueFloorIds: readonly FloorId[],
): ElevatorState {
  // Hard invariant 1: cabin never moves unless door is fully closed.
  if (state.door !== 'closed' || state.doorProgress > EPSILON) {
    return state;
  }
  const targetIndex = getFloorIndex(targetFloorId);
  const distance = targetIndex - state.position;
  if (Math.abs(distance) <= EPSILON) {
    return state;
  }

  const direction = distance > 0 ? 'up' : 'down';
  const durationMs = Math.max(200, Math.abs(distance) * ELEVATOR_CONFIG.travelMsPerFloor);

  const moving: ElevatorState = {
    ...state,
    motion: direction === 'up' ? 'moving_up' : 'moving_down',
    lastDirection: direction,
    queueFloorIds,
    destinationFloorId: targetFloorId,
    tripStartPosition: state.position,
    tripElapsedMs: 0,
    tripDurationMs: durationMs,
    departureQueued: false,
    doorDwellRemainingMs: 0,
    doorProgress: 0,
    door: 'closed',
  };

  return appendNotice(moving, 'trip_started', 'info', {
    floorId: targetFloorId,
    floorCount: queueFloorIds.length,
  });
}

function enforceOverloadAtStop(state: ElevatorState): ElevatorState {
  if (state.safety === 'emergency' || state.motion !== 'idle') {
    return state;
  }
  const excess = state.passengers - state.maxPassengers;
  if (excess > 0) {
    const openingDoor =
      state.door === 'closed' || state.door === 'closing' ? 'opening' : state.door;
    const next = withPending(
      {
        ...state,
        safety: 'overload',
        door: openingDoor,
        doorDwellRemainingMs: 0,
        departureQueued: false,
        queueFloorIds: [],
        destinationFloorId: null,
      },
      [],
    );
    if (state.safety !== 'overload') {
      return appendNotice(next, 'overload_active', 'warning', {
        excessPassengers: excess,
      });
    }
    return next;
  }
  if (state.safety === 'overload' && excess <= 0) {
    const cleared: ElevatorState = {
      ...state,
      safety: 'normal',
      doorDwellRemainingMs:
        state.door === 'open' ? getDoorDwellMs(state.passengers) : 0,
    };
    return appendNotice(cleared, 'overload_cleared', 'success', {
      floorId: state.currentFloorId,
    });
  }
  // Live dwell adjustment when passengers change while doors are already open & normal
  if (state.safety === 'normal' && state.door === 'open') {
    const targetDwell = getDoorDwellMs(state.passengers);
    if (state.doorDwellRemainingMs > 0) {
      return {
        ...state,
        doorDwellRemainingMs: targetDwell,
      };
    }
  }
  return state;
}

function handleTick(state: ElevatorState, rawDeltaMs: number): ElevatorState {
  const deltaMs = Math.max(0, rawDeltaMs);
  if (deltaMs === 0) {
    return state;
  }

  let next: ElevatorState = {
    ...state,
    simTimeMs: state.simTimeMs + deltaMs,
  };

  // 1) Cabin motion advancement (only possible when door is closed)
  if (next.motion !== 'idle') {
    if (next.door !== 'closed') {
      next = { ...next, door: 'closed', doorProgress: 0 };
    }

    if (next.destinationFloorId && next.tripStartPosition !== null) {
      const targetIndex = getFloorIndex(next.destinationFloorId);
      const elapsed = next.tripElapsedMs + deltaMs;
      const duration = Math.max(1, next.tripDurationMs);

      if (elapsed >= duration) {
        const arrivedFloor = getFloorByIndex(targetIndex);
        const wasEmergency = next.safety === 'emergency';
        const remainingQueue = wasEmergency
          ? []
          : next.queueFloorIds.filter((id) => id !== arrivedFloor.id);

        next = withPosition(
          {
            ...next,
            motion: 'idle',
            tripStartPosition: null,
            tripElapsedMs: 0,
            tripDurationMs: 0,
            queueFloorIds: remainingQueue,
            destinationFloorId: remainingQueue[0] ?? null,
            departureQueued: remainingQueue.length > 0 && !wasEmergency,
            door: 'opening',
            doorProgress: Math.max(0, next.doorProgress),
            completedTrips: wasEmergency ? next.completedTrips : next.completedTrips + 1,
          },
          targetIndex,
        );

        if (wasEmergency) {
          next = appendNotice(next, 'emergency_doors_held', 'danger', {
            floorId: arrivedFloor.id,
          });
        } else if (next.passengers > next.maxPassengers) {
          next = appendNotice(next, 'arrived', 'success', { floorId: arrivedFloor.id });
          next = enforceOverloadAtStop(next);
        } else if (remainingQueue.length > 0) {
          next = appendNotice(next, 'arrived_more_stops', 'success', {
            floorId: arrivedFloor.id,
            nextFloorId: remainingQueue[0],
            floorCount: remainingQueue.length,
          });
        } else {
          next = appendNotice(next, 'arrived', 'success', { floorId: arrivedFloor.id });
        }
        return next;
      }

      const prevFloorIndex = next.currentFloorIndex;
      const progress = elapsed / duration;
      const eased = easeInOutCubic(progress);
      const newPosition =
        next.tripStartPosition + (targetIndex - next.tripStartPosition) * eased;
      next = withPosition({ ...next, tripElapsedMs: elapsed }, newPosition);

      // Announce each intermediate floor crossed while moving (never at final stop; arrival handles that).
      if (
        next.currentFloorIndex !== prevFloorIndex &&
        next.currentFloorIndex !== targetIndex &&
        next.safety !== 'emergency'
      ) {
        next = appendNotice(next, 'floor_passed', 'info', {
          floorId: next.currentFloorId,
        });
      }
    }
    return next;
  }

  // 2) Door motion advancement (only when cabin is idle)
  if (next.door === 'opening') {
    const step = deltaMs / ELEVATOR_CONFIG.doorMoveMs;
    const progress = Math.min(1, next.doorProgress + step);
    if (progress >= 1 - EPSILON) {
      next = {
        ...next,
        door: 'open',
        doorProgress: 1,
        doorDwellRemainingMs:
          next.safety === 'emergency' || next.safety === 'overload'
            ? 0
            : getDoorDwellMs(next.passengers),
      };
      if (next.safety === 'emergency') {
        next = appendNotice(next, 'emergency_doors_held', 'danger', {
          floorId: next.currentFloorId,
        });
      } else {
        next = appendNotice(next, 'door_open', 'info', { floorId: next.currentFloorId });
      }
    } else {
      next = { ...next, doorProgress: progress };
    }
    return next;
  }

  if (next.door === 'open') {
    if (next.safety === 'emergency' || next.safety === 'overload') {
      return { ...next, doorDwellRemainingMs: 0, doorProgress: 1 };
    }

    const remaining = next.doorDwellRemainingMs - deltaMs;
    if (remaining <= 0) {
      next = {
        ...next,
        door: 'closing',
        doorDwellRemainingMs: 0,
      };
      next = appendNotice(next, 'door_closing', 'info', { floorId: next.currentFloorId });
    } else {
      next = { ...next, doorDwellRemainingMs: remaining };
    }
    return next;
  }

  if (next.door === 'closing') {
    if (next.safety === 'emergency' || next.safety === 'overload') {
      next = { ...next, door: 'opening', doorDwellRemainingMs: 0 };
      return next;
    }

    const step = deltaMs / ELEVATOR_CONFIG.doorMoveMs;
    const progress = Math.max(0, next.doorProgress - step);
    if (progress <= EPSILON) {
      next = {
        ...next,
        door: 'closed',
        doorProgress: 0,
        doorDwellRemainingMs: 0,
      };

      // Depart automatically if a queue is active (multi-stop continuation or confirmed while open).
      if (
        (next.departureQueued || next.queueFloorIds.length > 0) &&
        next.queueFloorIds.length > 0 &&
        next.safety === 'normal' &&
        !next.maintenanceMode &&
        next.passengers <= next.maxPassengers
      ) {
        const nextStop = next.queueFloorIds[0]!;
        return beginLeg(next, nextStop, next.queueFloorIds);
      }

      if (next.departureQueued) {
        next = { ...next, departureQueued: false, destinationFloorId: null };
      }
      next = appendNotice(next, 'door_closed', 'info', { floorId: next.currentFloorId });
    } else {
      next = { ...next, doorProgress: progress };
    }
  }

  return next;
}

export function getNearestFloorAhead(state: ElevatorState): number {
  if (state.motion === 'moving_up') {
    const ceilFloor = Math.ceil(state.position - EPSILON);
    return Math.min(MAX_FLOOR_INDEX, Math.max(MIN_FLOOR_INDEX, ceilFloor));
  }
  if (state.motion === 'moving_down') {
    const floorAhead = Math.floor(state.position + EPSILON);
    return Math.min(MAX_FLOOR_INDEX, Math.max(MIN_FLOOR_INDEX, floorAhead));
  }
  return Math.min(MAX_FLOOR_INDEX, Math.max(MIN_FLOOR_INDEX, Math.round(state.position)));
}

function validateSelectionAllowed(state: ElevatorState): ElevatorState | null {
  if (state.safety === 'emergency') {
    return appendNotice(state, 'cannot_select_emergency', 'danger');
  }
  if (state.safety === 'overload') {
    return appendNotice(state, 'cannot_select_overload', 'warning', {
      excessPassengers: Math.max(0, state.passengers - state.maxPassengers),
    });
  }
  if (state.maintenanceMode) {
    return appendNotice(state, 'cannot_select_maintenance', 'warning');
  }
  return null;
}

export function reduceElevator(state: ElevatorState, event: ElevatorEvent): ElevatorState {
  switch (event.type) {
    case 'TICK': {
      let remaining = Math.max(0, event.deltaMs);
      let current = state;
      const maxSlice = 50;
      while (remaining > 0) {
        const slice = Math.min(remaining, maxSlice);
        current = handleTick(current, slice);
        remaining -= slice;
      }
      return current;
    }

    case 'SELECT_FLOOR': {
      const blocked = validateSelectionAllowed(state);
      if (blocked) return blocked;
      if (event.floorId === state.currentFloorId) {
        return appendNotice(state, 'cannot_select_current', 'info', {
          floorId: event.floorId,
        });
      }

      // Multi-floor toggle: tapping an already-pending floor removes it from the list.
      if (state.pendingFloorIds.includes(event.floorId)) {
        const nextPending = state.pendingFloorIds.filter((id) => id !== event.floorId);
        return appendNotice(withPending(state, nextPending), 'floor_deselected', 'info', {
          floorId: event.floorId,
          floorCount: nextPending.length,
        });
      }

      const nextPending = [...state.pendingFloorIds, event.floorId];
      return appendNotice(withPending(state, nextPending), 'floor_selected', 'info', {
        floorId: event.floorId,
        floorCount: nextPending.length,
      });
    }

    case 'SELECT_MULTIPLE_FLOORS': {
      const blocked = validateSelectionAllowed(state);
      if (blocked) return blocked;

      const valid = event.floorIds.filter((id) => id !== state.currentFloorId);
      const merged = Array.from(new Set([...state.pendingFloorIds, ...valid]));
      if (merged.length === state.pendingFloorIds.length) {
        return state;
      }
      return appendNotice(withPending(state, merged), 'floor_selected', 'info', {
        floorId: valid[0],
        floorCount: merged.length,
      });
    }

    case 'REMOVE_PENDING_FLOOR': {
      if (!state.pendingFloorIds.includes(event.floorId)) return state;
      const nextPending = state.pendingFloorIds.filter((id) => id !== event.floorId);
      return appendNotice(withPending(state, nextPending), 'floor_deselected', 'info', {
        floorId: event.floorId,
        floorCount: nextPending.length,
      });
    }

    case 'REMOVE_QUEUED_FLOOR': {
      if (state.motion !== 'idle') {
        return appendNotice(state, 'cannot_cancel_moving', 'warning');
      }
      if (!state.queueFloorIds.includes(event.floorId)) return state;
      const remainingQueue = state.queueFloorIds.filter((id) => id !== event.floorId);
      return appendNotice(
        {
          ...state,
          queueFloorIds: remainingQueue,
          destinationFloorId: remainingQueue[0] ?? null,
          departureQueued: remainingQueue.length > 0 && state.departureQueued,
        },
        'queued_floor_removed',
        'info',
        { floorId: event.floorId, floorCount: remainingQueue.length },
      );
    }

    case 'CLEAR_SELECTION': {
      if (state.pendingFloorIds.length === 0) {
        return state;
      }
      return appendNotice(withPending(state, []), 'selection_cleared', 'info');
    }

    case 'CONFIRM_TRIP': {
      if (state.safety === 'emergency') {
        return appendNotice(state, 'cannot_select_emergency', 'danger');
      }
      if (state.safety === 'overload' || state.passengers > state.maxPassengers) {
        return enforceOverloadAtStop(state);
      }
      if (state.maintenanceMode) {
        return appendNotice(state, 'cannot_select_maintenance', 'warning');
      }

      // If no pending floors selected, strict no-op (prevents duplicate trips on rapid Confirm taps)
      if (state.pendingFloorIds.length === 0) {
        return state;
      }

      const activeDirection =
        state.motion === 'moving_up'
          ? 'up'
          : state.motion === 'moving_down'
            ? 'down'
            : state.lastDirection;

      const combined = Array.from(
        new Set([...state.queueFloorIds, ...state.pendingFloorIds]),
      );
      const orderedQueue = orderStopQueue(state.position, combined, activeDirection);
      if (orderedQueue.length === 0) {
        return withPending(state, []);
      }

      const firstStop = orderedQueue[0]!;
      const clearedPending = withPending(state, []);

      // Dynamically add stops while the cabin is already in motion
      if (state.motion !== 'idle') {
        // Same immediate target: append/reorder remaining stops without disturbing current glide
        if (firstStop === state.destinationFloorId) {
          return appendNotice(
            {
              ...clearedPending,
              queueFloorIds: orderedQueue,
            },
            'floor_selected',
            'info',
            { floorId: state.pendingFloorIds[0], floorCount: orderedQueue.length },
          );
        }

        // Closer stop ahead in the same direction: retarget smoothly from current position
        return beginLeg(clearedPending, firstStop, orderedQueue);
      }

      if (clearedPending.door === 'closed' && clearedPending.doorProgress <= EPSILON) {
        return beginLeg(clearedPending, firstStop, orderedQueue);
      }

      const queued: ElevatorState = {
        ...clearedPending,
        queueFloorIds: orderedQueue,
        destinationFloorId: firstStop,
        departureQueued: true,
        door: 'closing',
        doorDwellRemainingMs: 0,
      };
      return appendNotice(queued, 'closing_for_departure', 'info', {
        floorId: firstStop,
        floorCount: orderedQueue.length,
      });
    }

    case 'CANCEL_TRIP': {
      if (state.motion !== 'idle') {
        return appendNotice(state, 'cannot_cancel_moving', 'warning');
      }
      if (
        !state.departureQueued &&
        state.queueFloorIds.length === 0 &&
        state.pendingFloorIds.length === 0
      ) {
        return state;
      }
      return appendNotice(
        withPending(
          {
            ...state,
            queueFloorIds: [],
            destinationFloorId: null,
            departureQueued: false,
          },
          [],
        ),
        'trip_cancelled',
        'info',
      );
    }

    case 'DOOR_OPEN': {
      if (state.motion !== 'idle') {
        return appendNotice(state, 'door_blocked_moving', 'warning');
      }
      if (state.door === 'closing') {
        return appendNotice(
          {
            ...state,
            door: 'opening',
            doorDwellRemainingMs: 0,
          },
          'door_reopening',
          'info',
          { floorId: state.currentFloorId },
        );
      }
      if (state.door === 'closed') {
        return appendNotice(
          {
            ...state,
            door: 'opening',
            doorDwellRemainingMs: 0,
          },
          'door_opening',
          'info',
          { floorId: state.currentFloorId },
        );
      }
      if (state.door === 'open' && state.safety === 'normal') {
        return {
          ...state,
          doorDwellRemainingMs: getDoorDwellMs(state.passengers),
        };
      }
      return state;
    }

    case 'DOOR_CLOSE': {
      if (state.motion !== 'idle') {
        return appendNotice(state, 'door_blocked_moving', 'warning');
      }
      if (state.safety === 'emergency') {
        return appendNotice(state, 'door_close_blocked_emergency', 'danger');
      }
      if (state.safety === 'overload' || state.passengers > state.maxPassengers) {
        return appendNotice(state, 'door_close_blocked_overload', 'warning', {
          excessPassengers: Math.max(1, state.passengers - state.maxPassengers),
        });
      }
      if (state.door === 'open' || state.door === 'opening') {
        return appendNotice(
          {
            ...state,
            door: 'closing',
            doorDwellRemainingMs: 0,
          },
          'door_closing',
          'info',
          { floorId: state.currentFloorId },
        );
      }
      return state;
    }

    case 'CONFIRM_EMERGENCY': {
      if (state.safety === 'emergency') {
        return state;
      }

      if (state.motion !== 'idle') {
        const stopIndex = getNearestFloorAhead(state);
        const stopFloor = getFloorByIndex(stopIndex);
        const remainingDist = Math.abs(stopIndex - state.position);

        if (remainingDist <= EPSILON) {
          const stopped = withPosition(
            withPending(
              {
                ...state,
                safety: 'emergency',
                motion: 'idle',
                queueFloorIds: [],
                destinationFloorId: null,
                departureQueued: false,
                tripStartPosition: null,
                tripElapsedMs: 0,
                tripDurationMs: 0,
                door: 'opening',
                doorDwellRemainingMs: 0,
              },
              [],
            ),
            stopIndex,
          );
          return appendNotice(stopped, 'emergency_active', 'danger', {
            floorId: stopFloor.id,
          });
        }

        const emergencyDuration = Math.max(
          200,
          remainingDist * ELEVATOR_CONFIG.travelMsPerFloor,
        );
        const rerouted = withPending(
          {
            ...state,
            safety: 'emergency',
            queueFloorIds: [],
            destinationFloorId: stopFloor.id,
            departureQueued: false,
            tripStartPosition: state.position,
            tripElapsedMs: 0,
            tripDurationMs: emergencyDuration,
            door: 'closed',
            doorProgress: 0,
          },
          [],
        );
        return appendNotice(rerouted, 'emergency_en_route', 'danger', {
          floorId: stopFloor.id,
        });
      }

      const nextDoor = state.door === 'open' ? 'open' : 'opening';
      const nextState = withPending(
        {
          ...state,
          safety: 'emergency',
          queueFloorIds: [],
          destinationFloorId: null,
          departureQueued: false,
          tripStartPosition: null,
          tripElapsedMs: 0,
          tripDurationMs: 0,
          door: nextDoor,
          doorProgress: nextDoor === 'open' ? 1 : state.doorProgress,
          doorDwellRemainingMs: 0,
        },
        [],
      );
      return appendNotice(nextState, 'emergency_active', 'danger', {
        floorId: state.currentFloorId,
      });
    }

    case 'DEACTIVATE_EMERGENCY': {
      if (state.safety !== 'emergency') {
        return state;
      }
      const hasOverload = state.passengers > state.maxPassengers;
      const cleared: ElevatorState = withPending(
        {
          ...state,
          safety: hasOverload ? 'overload' : 'normal',
          queueFloorIds: [],
          destinationFloorId: null,
          departureQueued: false,
          tripStartPosition: null,
          tripElapsedMs: 0,
          tripDurationMs: 0,
          doorDwellRemainingMs:
            !hasOverload && state.door === 'open' ? getDoorDwellMs(state.passengers) : 0,
        },
        [],
      );
      return appendNotice(cleared, 'emergency_deactivated', 'success', {
        floorId: state.currentFloorId,
      });
    }

    case 'TRIGGER_ALARM': {
      if (state.alarmActive) return state;
      return appendNotice({ ...state, alarmActive: true }, 'alarm_triggered', 'warning');
    }

    case 'CLEAR_ALARM': {
      if (!state.alarmActive) return state;
      return appendNotice({ ...state, alarmActive: false }, 'alarm_cleared', 'info');
    }

    case 'SET_PASSENGERS': {
      const clamped = Math.max(0, Math.min(25, Math.round(event.count)));
      if (clamped === state.passengers) return state;
      const updated: ElevatorState = { ...state, passengers: clamped };
      return enforceOverloadAtStop(updated);
    }

    case 'ADJUST_PASSENGERS': {
      const nextCount = Math.max(0, Math.min(25, state.passengers + Math.round(event.delta)));
      if (nextCount === state.passengers) return state;
      const updated: ElevatorState = { ...state, passengers: nextCount };
      return enforceOverloadAtStop(updated);
    }

    case 'JUMP_TO_FLOOR': {
      if (state.motion !== 'idle' || state.safety === 'emergency') {
        return state;
      }
      const targetIndex = getFloorIndex(event.floorId);
      const jumped = withPosition(
        withPending(
          {
            ...state,
            queueFloorIds: [],
            destinationFloorId: null,
            departureQueued: false,
            door: state.safety === 'overload' ? 'open' : 'closed',
            doorProgress: state.safety === 'overload' ? 1 : 0,
            doorDwellRemainingMs: 0,
          },
          [],
        ),
        targetIndex,
      );
      return appendNotice(jumped, 'jumped_to_floor', 'info', { floorId: event.floorId });
    }

    case 'SET_CONNECTIVITY': {
      if (state.connectivity === event.status) return state;
      return appendNotice(
        { ...state, connectivity: event.status },
        'connectivity_changed',
        event.status === 'offline' ? 'warning' : 'success',
        { connectivity: event.status },
      );
    }

    case 'SET_MAINTENANCE': {
      if (state.maintenanceMode === event.enabled) return state;
      const next = withPending(
        {
          ...state,
          maintenanceMode: event.enabled,
          queueFloorIds: event.enabled && state.motion === 'idle' ? [] : state.queueFloorIds,
          destinationFloorId:
            event.enabled && state.motion === 'idle' ? null : state.destinationFloorId,
          departureQueued: event.enabled && state.motion === 'idle' ? false : state.departureQueued,
        },
        event.enabled ? [] : state.pendingFloorIds,
      );
      return appendNotice(
        next,
        event.enabled ? 'maintenance_enabled' : 'maintenance_disabled',
        event.enabled ? 'warning' : 'success',
      );
    }

    case 'RESET_SIMULATION': {
      const fresh = createInitialState(state.simTimeMs);
      return appendNotice(fresh, 'simulation_reset', 'info', { floorId: fresh.currentFloorId });
    }
  }
}

export function getEtaSeconds(state: ElevatorState): number | null {
  if (state.motion === 'idle') return null;
  const remainingMs = Math.max(0, state.tripDurationMs - state.tripElapsedMs);
  return Math.max(0, remainingMs / 1000);
}

/** Total estimated travel + passenger-scaled dwell seconds for a planned or active stop sequence. */
export function getRouteEstimatedSeconds(
  startPosition: number,
  orderedStops: readonly FloorId[],
  passengers: number = ELEVATOR_CONFIG.demoDefaultPassengers,
): number {
  if (orderedStops.length === 0) return 0;
  let pos = startPosition;
  let totalMs = 0;
  const dwellMs = getDoorDwellMs(passengers);
  for (let i = 0; i < orderedStops.length; i++) {
    const targetIdx = getFloorIndex(orderedStops[i]!);
    totalMs += Math.abs(targetIdx - pos) * ELEVATOR_CONFIG.travelMsPerFloor;
    if (i < orderedStops.length - 1) {
      totalMs += ELEVATOR_CONFIG.doorMoveMs * 2 + dwellMs;
    }
    pos = targetIdx;
  }
  return totalMs / 1000;
}

export function getTripProgress(state: ElevatorState): number {
  if (state.motion === 'idle' || state.tripDurationMs <= 0) return 0;
  return Math.max(0, Math.min(1, state.tripElapsedMs / state.tripDurationMs));
}

export function getNextFloorLabel(state: ElevatorState): FloorId | null {
  if (state.motion === 'idle') return null;
  const targetIdx =
    state.motion === 'moving_up'
      ? Math.min(MAX_FLOOR_INDEX, Math.ceil(state.position + 0.01))
      : Math.max(MIN_FLOOR_INDEX, Math.floor(state.position - 0.01));
  return getFloorByIndex(targetIdx).id;
}

export function getExcessPassengers(state: ElevatorState): number {
  return Math.max(0, state.passengers - state.maxPassengers);
}

export function getOccupancyPercent(state: ElevatorState): number {
  return Math.min(100, Math.round((state.passengers / state.maxPassengers) * 100));
}

export function canSelectFloors(state: ElevatorState): boolean {
  return state.safety === 'normal' && !state.maintenanceMode;
}

export function canOperateDoors(state: ElevatorState): boolean {
  return state.motion === 'idle';
}

export function getHealthStatus(
  state: ElevatorState,
): 'optimal' | 'degraded' | 'maintenance' | 'overload' | 'emergency' {
  if (state.safety === 'emergency') return 'emergency';
  if (state.safety === 'overload') return 'overload';
  if (state.maintenanceMode) return 'maintenance';
  if (state.connectivity === 'offline' || state.alarmActive) return 'degraded';
  return 'optimal';
}
