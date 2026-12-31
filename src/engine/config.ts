import type { FloorId } from '../types/lift';

export const ELEVATOR_CONFIG = {
  buildingId: 'Tower A',
  liftId: 'Lift 01',
  brandName: 'ELEVATE X',
  tagline: 'Intelligent Vertical Mobility',
  initialFloorId: 'G' as FloorId,
  maxPassengers: 13,
  travelMsPerFloor: 1200,
  doorMoveMs: 1500,
  /** Base door dwell time (0–1 passengers) and extra ms per additional passenger. */
  doorDwellMs: 3000,
  doorDwellPerPassengerMs: 650,
  doorDwellMaxMs: 11000,
  alarmHoldMs: 1000,
  tickIntervalMs: 50,
  maxEventLogLength: 24,
  demoDefaultPassengers: 4,
  defaultServicePin: '123456',
  sosDemoNumber: '+91 00000 00101',
  sosDemoExtension: 'EXT-0001',
} as const;
