import { describe, expect, it } from 'vitest';
import { createManualClock } from './clock';
import { ELEVATOR_CONFIG } from './config';
import { getFloorIndex } from './floors';
import {
  createInitialState,
  getDoorDwellMs,
  getEtaSeconds,
  getExcessPassengers,
  getNearestFloorAhead,
  getRouteEstimatedSeconds,
  orderStopQueue,
  reduceElevator,
} from './simulation';
import type { ElevatorState } from '../types/lift';

function runWithClock(
  initial: ElevatorState,
  ms: number,
  stepMs = ELEVATOR_CONFIG.tickIntervalMs,
): ElevatorState {
  let state = initial;
  const clock = createManualClock(state.simTimeMs);
  const stop = clock.schedule(() => {
    state = reduceElevator(state, { type: 'TICK', deltaMs: stepMs });
  }, stepMs);
  clock.advanceBy(ms);
  stop();
  return state;
}

describe('ELEVATE X simulation engine (multi-floor LOOK dispatch)', () => {
  it('starts idle at G with empty queues, doors closed, and normal safety', () => {
    const state = createInitialState();
    expect(state.currentFloorId).toBe('G');
    expect(state.pendingFloorIds).toEqual([]);
    expect(state.queueFloorIds).toEqual([]);
    expect(state.motion).toBe('idle');
    expect(state.door).toBe('closed');
    expect(state.safety).toBe('normal');
  });

  it('orders multi-floor stops using LOOK dispatch to minimize backtracking', () => {
    expect(orderStopQueue(3, ['12', '4', '8'], null)).toEqual(['4', '8', '12']);
    expect(orderStopQueue(9, ['2', '10', 'B1', '14'], 'up')).toEqual(['10', '14', '2', 'B1']);
    expect(orderStopQueue(9, ['2', '10', 'B1', '14'], 'down')).toEqual(['2', 'B1', '10', '14']);
    expect(orderStopQueue(3, ['G', '5', '5'], null)).toEqual(['5']);
  });

  it('toggles multiple pending floors, confirms once, and serves each stop in sequence', () => {
    let state = createInitialState();
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '6' });
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '2' });
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '4' });
    // Toggle 4 off and back on
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '4' });
    expect(state.pendingFloorIds).toEqual(['6', '2']);
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '4' });
    expect(state.pendingFloorIds).toEqual(['6', '2', '4']);
    expect(state.motion).toBe('idle');

    // Confirm sorts queue as [2, 4, 6] and departs for 2
    const estTotal = getRouteEstimatedSeconds(state.position, ['2', '4', '6']);
    expect(estTotal).toBeGreaterThan(0);
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    expect(state.queueFloorIds).toEqual(['2', '4', '6']);
    expect(state.destinationFloorId).toBe('2');
    expect(state.motion).toBe('moving_up');

    // Travel G(3) -> 2(5): 2 floors = 2400ms
    state = runWithClock(state, 2 * ELEVATOR_CONFIG.travelMsPerFloor);
    expect(state.currentFloorId).toBe('2');
    expect(state.motion).toBe('idle');
    expect(state.door).toBe('opening');
    expect(state.queueFloorIds).toEqual(['4', '6']);
    expect(state.lastNotice.code).toBe('arrived_more_stops');

    // Door cycle: open (1500) + dynamic dwell (4 pax) + close (1500) -> auto-depart to 4
    const dwell4 = getDoorDwellMs(state.passengers);
    state = runWithClock(
      state,
      ELEVATOR_CONFIG.doorMoveMs + dwell4 + ELEVATOR_CONFIG.doorMoveMs,
    );
    expect(state.motion).toBe('moving_up');
    expect(state.destinationFloorId).toBe('4');

    // Arrive at 4 (2 floors)
    state = runWithClock(state, 2 * ELEVATOR_CONFIG.travelMsPerFloor);
    expect(state.currentFloorId).toBe('4');
    expect(state.queueFloorIds).toEqual(['6']);

    // Complete door cycle -> depart to 6
    state = runWithClock(
      state,
      ELEVATOR_CONFIG.doorMoveMs + dwell4 + ELEVATOR_CONFIG.doorMoveMs,
    );
    expect(state.destinationFloorId).toBe('6');
    expect(state.motion).toBe('moving_up');

    // Arrive at final stop 6 and close back to idle
    state = runWithClock(state, 2 * ELEVATOR_CONFIG.travelMsPerFloor);
    expect(state.currentFloorId).toBe('6');
    expect(state.queueFloorIds).toEqual([]);
    expect(state.completedTrips).toBe(3);

    state = runWithClock(
      state,
      ELEVATOR_CONFIG.doorMoveMs + dwell4 + ELEVATOR_CONFIG.doorMoveMs,
    );
    expect(state.motion).toBe('idle');
    expect(state.door).toBe('closed');
  });

  it('scales door dwell time dynamically with passenger count and adjusts live while doors are open', () => {
    const d0 = getDoorDwellMs(0);
    const d1 = getDoorDwellMs(1);
    const d4 = getDoorDwellMs(4);
    const d10 = getDoorDwellMs(10);
    const d13 = getDoorDwellMs(13);

    expect(d0).toBe(ELEVATOR_CONFIG.doorDwellMs);
    expect(d1).toBe(ELEVATOR_CONFIG.doorDwellMs);
    expect(d4).toBeGreaterThan(d1);
    expect(d10).toBeGreaterThan(d4);
    expect(d13).toBeGreaterThan(d10);
    expect(d13).toBeLessThanOrEqual(ELEVATOR_CONFIG.doorDwellMaxMs);

    // Arrival with 12 passengers keeps doors open significantly longer than 1 passenger
    let light = createInitialState();
    light = reduceElevator(light, { type: 'SET_PASSENGERS', count: 1 });
    light = reduceElevator(light, { type: 'DOOR_OPEN' });
    light = runWithClock(light, ELEVATOR_CONFIG.doorMoveMs);
    expect(light.door).toBe('open');
    expect(light.doorDwellRemainingMs).toBe(getDoorDwellMs(1));

    let crowded = createInitialState();
    crowded = reduceElevator(crowded, { type: 'SET_PASSENGERS', count: 12 });
    crowded = reduceElevator(crowded, { type: 'DOOR_OPEN' });
    crowded = runWithClock(crowded, ELEVATOR_CONFIG.doorMoveMs);
    expect(crowded.door).toBe('open');
    expect(crowded.doorDwellRemainingMs).toBe(getDoorDwellMs(12));

    // After 4s, light cabin is already closing/closed while crowded cabin stays open for exiting
    light = runWithClock(light, 4000);
    crowded = runWithClock(crowded, 4000);
    expect(light.door).not.toBe('open');
    expect(crowded.door).toBe('open');

    // Adding more passengers extends dwell live; Door Close still skips immediately
    crowded = reduceElevator(crowded, { type: 'SET_PASSENGERS', count: 13 });
    expect(crowded.doorDwellRemainingMs).toBe(getDoorDwellMs(13));
    crowded = reduceElevator(crowded, { type: 'DOOR_CLOSE' });
    expect(crowded.door).toBe('closing');
  });

  it('merges newly selected floors with remaining queue during door dwell at a stop', () => {
    let state = createInitialState();
    state = reduceElevator(state, {
      type: 'SELECT_MULTIPLE_FLOORS',
      floorIds: ['1', '5'],
    });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    state = runWithClock(state, ELEVATOR_CONFIG.travelMsPerFloor + ELEVATOR_CONFIG.doorMoveMs);
    expect(state.currentFloorId).toBe('1');
    expect(state.door).toBe('open');
    expect(state.queueFloorIds).toEqual(['5']);

    // Add floor 3 while dwelling at floor 1
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '3' });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    expect(state.queueFloorIds).toEqual(['3', '5']);
    expect(state.destinationFloorId).toBe('3');
    expect(state.door).toBe('closing');
  });

  it('emits floor_passed notices for intermediate floors during a multi-floor trip', () => {
    let state = createInitialState();
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '4' });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    // Advance full G(3) -> 4(7) trip (4 floors = 4800ms)
    state = runWithClock(state, 4 * ELEVATOR_CONFIG.travelMsPerFloor);
    const passedFloors = state.eventLog
      .filter((n) => n.code === 'floor_passed')
      .map((n) => n.floorId);
    expect(passedFloors).toEqual(['1', '2', '3']);
    expect(state.lastNotice.code).toBe('arrived');
    expect(state.lastNotice.floorId).toBe('4');
  });

  it('completes a trip from G to 12 with correct direction, ETA, door cycle, and idle return', () => {
    let state = createInitialState();
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '12' });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    expect(state.motion).toBe('moving_up');

    const expectedTravel = 12 * ELEVATOR_CONFIG.travelMsPerFloor;
    expect(getEtaSeconds(state)).toBeCloseTo(expectedTravel / 1000, 1);

    state = runWithClock(state, expectedTravel / 2);
    expect(state.door).toBe('closed');
    expect(state.currentFloorIndex).toBe(Math.round(state.position));

    state = runWithClock(state, expectedTravel / 2);
    expect(state.currentFloorId).toBe('12');
    expect(state.motion).toBe('idle');
    expect(state.door).toBe('opening');

    state = runWithClock(
      state,
      ELEVATOR_CONFIG.doorMoveMs + getDoorDwellMs(state.passengers) + ELEVATOR_CONFIG.doorMoveMs,
    );
    expect(state.door).toBe('closed');
    expect(state.motion).toBe('idle');
  });

  it('completes a trip from 12 to B3 moving down', () => {
    let state = createInitialState();
    state = reduceElevator(state, { type: 'JUMP_TO_FLOOR', floorId: '12' });
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: 'B3' });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    expect(state.motion).toBe('moving_down');

    state = runWithClock(state, 15 * ELEVATOR_CONFIG.travelMsPerFloor);
    expect(state.currentFloorId).toBe('B3');
    expect(state.motion).toBe('idle');
    expect(state.door).toBe('opening');
  });

  it('supports clear, remove queued stop, and cancel only before motion starts', () => {
    let state = createInitialState();
    state = reduceElevator(state, { type: 'SELECT_MULTIPLE_FLOORS', floorIds: ['4', '8'] });
    state = reduceElevator(state, { type: 'CLEAR_SELECTION' });
    expect(state.pendingFloorIds).toEqual([]);

    state = reduceElevator(state, { type: 'DOOR_OPEN' });
    state = runWithClock(state, ELEVATOR_CONFIG.doorMoveMs);
    state = reduceElevator(state, { type: 'SELECT_MULTIPLE_FLOORS', floorIds: ['4', '8'] });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    expect(state.motion).toBe('idle');
    expect(state.departureQueued).toBe(true);

    // Remove one queued stop while idle/closing
    state = reduceElevator(state, { type: 'REMOVE_QUEUED_FLOOR', floorId: '4' });
    expect(state.queueFloorIds).toEqual(['8']);

    // Cancel entire pending departure
    state = reduceElevator(state, { type: 'CANCEL_TRIP' });
    expect(state.queueFloorIds).toEqual([]);
    expect(state.departureQueued).toBe(false);

    // Once moving, cancel is rejected
    state = runWithClock(state, ELEVATOR_CONFIG.doorMoveMs);
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '8' });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    state = reduceElevator(state, { type: 'CANCEL_TRIP' });
    expect(state.motion).toBe('moving_up');
    expect(state.lastNotice.code).toBe('cannot_cancel_moving');
  });

  it('allows adding stops while moving (retargeting ahead, queuing behind) while keeping doors locked', () => {
    let state = createInitialState();
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: 'G' });
    expect(state.lastNotice.code).toBe('cannot_select_current');

    // Start G(3) -> 12(15)
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '12' });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    state = runWithClock(state, 2000); // moving up past B/G toward 12
    expect(state.motion).toBe('moving_up');

    // Doors MUST remain strictly locked while moving
    state = reduceElevator(state, { type: 'DOOR_OPEN' });
    expect(state.door).toBe('closed');

    // Adding closer floor ahead (8) retargets smoothly to [8, 12]
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '8' });
    expect(state.pendingFloorIds).toEqual(['8']);
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    expect(state.queueFloorIds).toEqual(['8', '12']);
    expect(state.destinationFloorId).toBe('8');

    // Adding already-passed floor (B1) queues it for the return sweep without reversing mid-shaft
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: 'B1' });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    expect(state.motion).toBe('moving_up');
    expect(state.queueFloorIds).toEqual(['8', '12', 'B1']);
  });

  it('reopens door during closing and skips dwell on Door Close', () => {
    let state = createInitialState();
    state = reduceElevator(state, { type: 'DOOR_OPEN' });
    state = runWithClock(state, ELEVATOR_CONFIG.doorMoveMs);
    state = reduceElevator(state, { type: 'DOOR_CLOSE' });
    state = runWithClock(state, 600);
    const closingProgress = state.doorProgress;
    state = reduceElevator(state, { type: 'DOOR_OPEN' });
    expect(state.door).toBe('opening');
    expect(state.doorProgress).toBeCloseTo(closingProgress, 3);
  });

  it('enforces overload at 14, clears queues safely, and recovers at 13', () => {
    let state = createInitialState();
    state = reduceElevator(state, { type: 'SELECT_MULTIPLE_FLOORS', floorIds: ['4', '8'] });
    state = reduceElevator(state, { type: 'SET_PASSENGERS', count: 14 });
    expect(state.safety).toBe('overload');
    expect(state.pendingFloorIds).toEqual([]);
    expect(state.queueFloorIds).toEqual([]);
    expect(getExcessPassengers(state)).toBe(1);

    state = runWithClock(state, ELEVATOR_CONFIG.doorMoveMs + ELEVATOR_CONFIG.doorDwellMs * 2);
    expect(state.door).toBe('open');

    state = reduceElevator(state, { type: 'SET_PASSENGERS', count: 13 });
    expect(state.safety).toBe('normal');
    state = runWithClock(state, getDoorDwellMs(13) + ELEVATOR_CONFIG.doorMoveMs);
    expect(state.door).toBe('closed');
  });

  it('clears multi-floor queue on Emergency mid-trip, stops ahead, holds open until reset', () => {
    let state = createInitialState();
    state = reduceElevator(state, {
      type: 'SELECT_MULTIPLE_FLOORS',
      floorIds: ['5', '9', '12'],
    });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    state = runWithClock(state, 3500);
    const stopIdx = getNearestFloorAhead(state);

    state = reduceElevator(state, { type: 'CONFIRM_EMERGENCY' });
    expect(state.safety).toBe('emergency');
    expect(state.queueFloorIds).toEqual([]);
    expect(state.pendingFloorIds).toEqual([]);

    state = runWithClock(state, 10000);
    expect(state.motion).toBe('idle');
    expect(state.currentFloorIndex).toBe(stopIdx);
    expect(state.door).toBe('open');

    state = reduceElevator(state, { type: 'RESET_SIMULATION' });
    expect(state.safety).toBe('normal');
    expect(state.currentFloorIndex).toBe(getFloorIndex('G'));
  });

  it('deactivates emergency in place while preserving floor position and starting dwell', () => {
    let state = createInitialState();
    state = reduceElevator(state, { type: 'JUMP_TO_FLOOR', floorId: '7' });
    state = reduceElevator(state, { type: 'CONFIRM_EMERGENCY' });
    state = runWithClock(state, ELEVATOR_CONFIG.doorMoveMs);
    expect(state.safety).toBe('emergency');
    expect(state.door).toBe('open');

    state = reduceElevator(state, { type: 'DEACTIVATE_EMERGENCY' });
    expect(state.safety).toBe('normal');
    expect(state.currentFloorId).toBe('7');
    expect(state.doorDwellRemainingMs).toBe(getDoorDwellMs(state.passengers));
    expect(state.lastNotice.code).toBe('emergency_deactivated');
  });

  it('allows emergency to override overload and keeps alarm independent', () => {
    let state = createInitialState();
    state = reduceElevator(state, { type: 'SET_PASSENGERS', count: 16 });
    state = reduceElevator(state, { type: 'CONFIRM_EMERGENCY' });
    expect(state.safety).toBe('emergency');

    state = reduceElevator(state, { type: 'RESET_SIMULATION' });
    state = reduceElevator(state, { type: 'TRIGGER_ALARM' });
    expect(state.alarmActive).toBe(true);
    expect(state.safety).toBe('normal');
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '2' });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    const afterFirst = state;
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    expect(state).toBe(afterFirst);
  });

  it('blocks trips in maintenance mode and defers mid-trip overload until arrival', () => {
    let state = createInitialState();
    state = reduceElevator(state, { type: 'SET_MAINTENANCE', enabled: true });
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '3' });
    expect(state.pendingFloorIds).toEqual([]);

    state = reduceElevator(state, { type: 'SET_MAINTENANCE', enabled: false });
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '1' });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });
    state = runWithClock(state, 400);
    state = reduceElevator(state, { type: 'SET_PASSENGERS', count: 14 });
    expect(state.door).toBe('closed');
    state = runWithClock(state, 1000);
    expect(state.safety).toBe('overload');
    expect(state.door).toBe('opening');
  });
});
