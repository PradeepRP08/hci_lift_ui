export type FloorId =
  | 'B3'
  | 'B2'
  | 'B1'
  | 'G'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | '11'
  | '12'
  | '13'
  | '14'
  | '15'
  | '16';

export interface FloorMeta {
  readonly id: FloorId;
  readonly index: number;
  readonly labelKey: string;
  readonly shortCode: string;
  readonly zone: 'parking' | 'lobby' | 'office' | 'executive' | 'sky';
  readonly defaultLabelEn: string;
  readonly defaultLabelTa: string;
}

export type MotionState = 'idle' | 'moving_up' | 'moving_down';
export type DoorState = 'closed' | 'opening' | 'open' | 'closing';
export type SafetyState = 'normal' | 'overload' | 'emergency';
export type ConnectivityState = 'online' | 'offline';
export type ThemeMode = 'dark' | 'light' | 'high_contrast';
export type ViewportMode = 'laptop' | 'mobile';
export type LanguageCode = 'en' | 'ta';
export type VoiceGender = 'female' | 'male' | 'neutral';

export interface AnnouncementRecord {
  readonly id: number;
  readonly text: string;
  readonly lang: LanguageCode;
  readonly category: 'motion' | 'passing' | 'arrival' | 'door' | 'safety' | 'preview';
  readonly floorId?: FloorId;
  readonly timestamp: string;
}

export type NoticeCode =
  | 'ready'
  | 'floor_selected'
  | 'floor_deselected'
  | 'selection_cleared'
  | 'cannot_select_current'
  | 'cannot_select_moving'
  | 'cannot_select_emergency'
  | 'cannot_select_overload'
  | 'cannot_select_maintenance'
  | 'trip_started'
  | 'closing_for_departure'
  | 'trip_cancelled'
  | 'queued_floor_removed'
  | 'cannot_cancel_moving'
  | 'arrived'
  | 'arrived_more_stops'
  | 'floor_passed'
  | 'door_opening'
  | 'door_open'
  | 'door_reopening'
  | 'door_closing'
  | 'door_closed'
  | 'door_blocked_moving'
  | 'door_close_blocked_overload'
  | 'door_close_blocked_emergency'
  | 'overload_active'
  | 'overload_cleared'
  | 'emergency_active'
  | 'emergency_en_route'
  | 'emergency_doors_held'
  | 'emergency_deactivated'
  | 'alarm_triggered'
  | 'alarm_cleared'
  | 'maintenance_enabled'
  | 'maintenance_disabled'
  | 'connectivity_changed'
  | 'jumped_to_floor'
  | 'simulation_reset';

export interface SimulationNotice {
  readonly id: number;
  readonly code: NoticeCode;
  readonly severity: 'info' | 'success' | 'warning' | 'danger';
  readonly timestampMs: number;
  readonly floorId?: FloorId;
  readonly floorCount?: number;
  readonly nextFloorId?: FloorId;
  readonly excessPassengers?: number;
  readonly connectivity?: ConnectivityState;
}

export interface ElevatorState {
  readonly buildingId: string;
  readonly liftId: string;
  readonly motion: MotionState;
  readonly door: DoorState;
  readonly safety: SafetyState;
  readonly position: number;
  readonly currentFloorIndex: number;
  readonly currentFloorId: FloorId;
  readonly pendingFloorIds: readonly FloorId[];
  readonly pendingFloorId: FloorId | null;
  readonly queueFloorIds: readonly FloorId[];
  readonly destinationFloorId: FloorId | null;
  readonly tripStartPosition: number | null;
  readonly tripElapsedMs: number;
  readonly tripDurationMs: number;
  readonly doorDwellRemainingMs: number;
  readonly doorProgress: number;
  readonly lastDirection: 'up' | 'down' | null;
  readonly passengers: number;
  readonly maxPassengers: number;
  readonly alarmActive: boolean;
  readonly maintenanceMode: boolean;
  readonly connectivity: ConnectivityState;
  readonly departureQueued: boolean;
  readonly simTimeMs: number;
  readonly completedTrips: number;
  readonly lastNotice: SimulationNotice;
  readonly eventLog: readonly SimulationNotice[];
  readonly nextNoticeId: number;
}

export type ElevatorEvent =
  | { readonly type: 'SELECT_FLOOR'; readonly floorId: FloorId }
  | { readonly type: 'SELECT_MULTIPLE_FLOORS'; readonly floorIds: readonly FloorId[] }
  | { readonly type: 'REMOVE_PENDING_FLOOR'; readonly floorId: FloorId }
  | { readonly type: 'REMOVE_QUEUED_FLOOR'; readonly floorId: FloorId }
  | { readonly type: 'CLEAR_SELECTION' }
  | { readonly type: 'CONFIRM_TRIP' }
  | { readonly type: 'CANCEL_TRIP' }
  | { readonly type: 'DOOR_OPEN' }
  | { readonly type: 'DOOR_CLOSE' }
  | { readonly type: 'CONFIRM_EMERGENCY' }
  | { readonly type: 'DEACTIVATE_EMERGENCY' }
  | { readonly type: 'TRIGGER_ALARM' }
  | { readonly type: 'CLEAR_ALARM' }
  | { readonly type: 'SET_PASSENGERS'; readonly count: number }
  | { readonly type: 'ADJUST_PASSENGERS'; readonly delta: number }
  | { readonly type: 'JUMP_TO_FLOOR'; readonly floorId: FloorId }
  | { readonly type: 'SET_CONNECTIVITY'; readonly status: ConnectivityState }
  | { readonly type: 'SET_MAINTENANCE'; readonly enabled: boolean }
  | { readonly type: 'RESET_SIMULATION' }
  | { readonly type: 'TICK'; readonly deltaMs: number };

export interface UserPreferences {
  readonly brightness: number;
  readonly soundEnabled: boolean;
  readonly volume: number;
  readonly language: LanguageCode;
  readonly voiceLanguage: LanguageCode;
  readonly voiceGender: VoiceGender;
  readonly autoAnnouncements: boolean;
  readonly theme: ThemeMode;
  readonly viewportMode: ViewportMode;
  readonly largeText: boolean;
  readonly reducedMotion: boolean;
  readonly wheelchairMode: boolean;
  readonly audioGuidance: boolean;
  readonly highVisibilityFocus: boolean;
}
