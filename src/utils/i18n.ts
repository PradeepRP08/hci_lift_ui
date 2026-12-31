import type { LanguageCode, SimulationNotice } from '../types/lift';

export interface Translations {
  simulationBadge: string;
  tagline: string;
  buildingLift: string;
  skipToMain: string;
  online: string;
  offline: string;
  systemOptimal: string;
  systemDegraded: string;
  systemMaintenance: string;
  systemOverload: string;
  systemEmergency: string;
  navDashboard: string;
  navSettings: string;
  demoControls: string;
  currentFloor: string;
  motionIdle: string;
  motionUp: string;
  motionDown: string;
  doorClosed: string;
  doorOpening: string;
  doorOpen: string;
  doorClosing: string;
  doorStatus: string;
  arrivalIn: string;
  arrivingNow: string;
  selectDestination: string;
  multiSelectHint: string;
  pendingFloor: string;
  confirmedFloor: string;
  noFloorSelected: string;
  clear: string;
  confirm: string;
  cancelTrip: string;
  stopsLabel: string;
  stopLabel: string;
  movingDisabledReason: string;
  overloadDisabledReason: string;
  emergencyDisabledReason: string;
  maintenanceDisabledReason: string;
  currentFloorDisabled: string;
  doorOpenBtn: string;
  doorCloseBtn: string;
  alarmBtn: string;
  alarmHoldHint: string;
  alarmActiveLabel: string;
  silenceAlarm: string;
  emergencyBtn: string;
  emergencyConfirmTitle: string;
  emergencyConfirmBody: string;
  emergencyConfirmAction: string;
  emergencyCancelAction: string;
  occupancy: string;
  passengers: string;
  maxCapacity: string;
  elevatorHealth: string;
  healthOptimal: string;
  healthDegraded: string;
  healthMaintenance: string;
  healthOverload: string;
  healthEmergency: string;
  resetSimulation: string;
  voiceTitle: string;
  voiceOn: string;
  voiceOff: string;
  voiceSpeaking: string;
  voiceMuted: string;
  voiceStart: string;
  voiceStop: string;
  voiceSimulatedHint: string;
  voiceConfirmPrompt: string;
  voiceListening: string;
  voiceHeard: string;
  voiceError: string;
  voiceReady: string;
  previewLabel: string;
  repeatLabel: string;
  historyLabel: string;
  openDoorsDwell: string;
  settingsTitle: string;
  settingsSubtitle: string;
  brightness: string;
  sound: string;
  volume: string;
  language: string;
  interfaceLanguage: string;
  announcementLanguage: string;
  voiceGender: string;
  voiceFemale: string;
  voiceMale: string;
  voiceNeutral: string;
  autoAnnounce: string;
  playbackLog: string;
  theme: string;
  darkTheme: string;
  lightTheme: string;
  highContrastTheme: string;
  largeText: string;
  reducedMotion: string;
  wheelchairMode: string;
  highVisibilityFocus: string;
  accessibilityTitle: string;
  restoreDefaults: string;
  shaftTitle: string;
  controlsTitle: string;
  lockedLabel: string;
  estLabel: string;
  overLimitLabel: string;
  servedLabel: string;
  totalLabel: string;
  nextLabel: string;
  queuedLabel: string;
  nowLabel: string;
  addPersonLabel: string;
  removePersonLabel: string;
  stepOutPrefix: string;
  stepOutSuffix: string;
  emergencyInstructionsTitle: string;
  simulatedCallStatus: string;
  connectionStatus: string;
  returnDashboard: string;
  pageNotFound: string;
  pageNotFoundDesc: string;
}

const EN: Translations = {
  simulationBadge: 'Simulation',
  tagline: 'Intelligent Vertical Mobility',
  buildingLift: 'Tower A · Lift 01',
  skipToMain: 'Skip to main controls',
  online: 'Online',
  offline: 'Offline',
  systemOptimal: 'Normal',
  systemDegraded: 'Attention',
  systemMaintenance: 'Maintenance',
  systemOverload: 'Overload',
  systemEmergency: 'Emergency',
  navDashboard: 'Deck',
  navSettings: 'Settings',
  demoControls: 'Demo',
  currentFloor: 'Current Floor',
  motionIdle: 'Standby',
  motionUp: 'Ascending',
  motionDown: 'Descending',
  doorClosed: 'Sealed',
  doorOpening: 'Opening',
  doorOpen: 'Open',
  doorClosing: 'Closing',
  doorStatus: 'Doors',
  arrivalIn: 'ETA',
  arrivingNow: 'Arriving',
  selectDestination: 'Destination Deck',
  multiSelectHint: 'Tap multiple floors to queue stops',
  pendingFloor: 'Selected',
  confirmedFloor: 'Active Route',
  noFloorSelected: 'Tap one or more floors, then press Confirm',
  clear: 'Clear All',
  confirm: 'Confirm',
  cancelTrip: 'Cancel',
  stopsLabel: 'stops',
  stopLabel: 'stop',
  movingDisabledReason: 'Cabin moving — you can add more stops. Doors stay locked.',
  overloadDisabledReason: 'Overload active — step out to resume.',
  emergencyDisabledReason: 'Emergency hold active — only Reset simulation restores service.',
  maintenanceDisabledReason: 'Maintenance mode enabled — trips are paused.',
  currentFloorDisabled: 'Current floor',
  doorOpenBtn: 'Open Doors',
  doorCloseBtn: 'Close Doors',
  alarmBtn: 'Alarm',
  alarmHoldHint: 'Hold 1s',
  alarmActiveLabel: 'Alarm active',
  silenceAlarm: 'Silence',
  emergencyBtn: 'Emergency',
  emergencyConfirmTitle: 'Confirm Emergency Stop',
  emergencyConfirmBody:
    'This simulated emergency will clear all queued stops, travel to the nearest floor ahead, open and hold the doors, and show the assistance screen. Real emergency services are NOT contacted.',
  emergencyConfirmAction: 'Activate Emergency (Sim)',
  emergencyCancelAction: 'Cancel',
  occupancy: 'Cabin Load',
  passengers: 'pax',
  maxCapacity: 'Max',
  elevatorHealth: 'System Health',
  healthOptimal: 'Optimal',
  healthDegraded: 'Attention',
  healthMaintenance: 'Maintenance',
  healthOverload: 'Overload',
  healthEmergency: 'Emergency Hold',
  resetSimulation: 'Reset simulation',
  voiceTitle: 'Voice Assist',
  voiceOn: 'Voice ON',
  voiceOff: 'Voice OFF',
  voiceSpeaking: 'Speaking',
  voiceMuted: 'Muted',
  voiceStart: 'Voice',
  voiceStop: 'Stop',
  voiceSimulatedHint: 'Sim Voice',
  voiceConfirmPrompt: 'Confirm',
  voiceListening: 'Listening…',
  voiceHeard: 'Heard',
  voiceError: 'Error',
  voiceReady: 'Ready',
  previewLabel: 'Preview',
  repeatLabel: 'Repeat',
  historyLabel: 'History',
  openDoorsDwell: 'Door Dwell',
  settingsTitle: 'Display & Preferences',
  settingsSubtitle: 'English & Tamil interface, voice announcements, and accessibility',
  brightness: 'Brightness',
  sound: 'Sound Effects',
  volume: 'Volume',
  language: 'Language',
  interfaceLanguage: 'Interface Language',
  announcementLanguage: 'Announcement Language',
  voiceGender: 'Voice Gender',
  voiceFemale: 'Female',
  voiceMale: 'Male',
  voiceNeutral: 'Neutral',
  autoAnnounce: 'Auto Announce',
  playbackLog: 'Playback & Log',
  theme: 'Theme',
  darkTheme: 'Dark',
  lightTheme: 'Light',
  highContrastTheme: 'High Contrast',
  largeText: 'Large Text',
  reducedMotion: 'Reduced Motion',
  wheelchairMode: 'Wheelchair Reach Mode',
  highVisibilityFocus: 'High-Visibility Focus Ring',
  accessibilityTitle: 'Accessibility',
  restoreDefaults: 'Restore Default Preferences',
  shaftTitle: 'Elevation · 20 Stops',
  controlsTitle: 'Cabin Command',
  lockedLabel: 'Locked',
  estLabel: 'est.',
  overLimitLabel: 'over limit',
  servedLabel: 'served',
  totalLabel: 'Total',
  nextLabel: 'Next',
  queuedLabel: 'queued',
  nowLabel: 'NOW',
  addPersonLabel: 'Add person',
  removePersonLabel: 'Remove person',
  stepOutPrefix: 'Please have',
  stepOutSuffix: 'passenger(s) step out to resume safe operation.',
  emergencyInstructionsTitle: 'Simulated Emergency Assistance',
  simulatedCallStatus: 'Simulated Intercom Status',
  connectionStatus: 'Link Status',
  returnDashboard: 'Return to Deck',
  pageNotFound: 'Route Not Found',
  pageNotFoundDesc: 'The requested ELEVATE X screen does not exist.',
};

const TA: Translations = {
  simulationBadge: 'சிமுலேஷன்',
  tagline: 'நுண்ணறிவு செங்குத்து இயக்கம்',
  buildingLift: 'டவர் A · லிப்ட் 01',
  skipToMain: 'முக்கிய கட்டுப்பாடுகளுக்குச் செல்லவும்',
  online: 'இணைப்பில்',
  offline: 'இணைப்பு இல்லை',
  systemOptimal: 'சாதாரணம்',
  systemDegraded: 'கவனம்',
  systemMaintenance: 'பராமரிப்பு',
  systemOverload: 'அதிக சுமை',
  systemEmergency: 'அவசரம்',
  navDashboard: 'முகப்பு',
  navSettings: 'அமைப்புகள்',
  demoControls: 'டெமோ',
  currentFloor: 'தற்போதைய தளம்',
  motionIdle: 'தயார்',
  motionUp: 'மேலே செல்கிறது',
  motionDown: 'கீழே செல்கிறது',
  doorClosed: 'மூடியுள்ளது',
  doorOpening: 'திறக்கிறது',
  doorOpen: 'திறந்துள்ளது',
  doorClosing: 'மூடுகிறது',
  doorStatus: 'கதவுகள்',
  arrivalIn: 'நேரம்',
  arrivingNow: 'சேர்கிறது',
  selectDestination: 'இலக்குத் தளம்',
  multiSelectHint: 'பல தளங்களைத் தேர்ந்தெடுக்கலாம்',
  pendingFloor: 'தேர்வு செய்தவை',
  confirmedFloor: 'செயல்பாட்டுப் பாதை',
  noFloorSelected: 'தளங்களைத் தேர்ந்தெடுத்து உறுதிப்படுத்தவும்',
  clear: 'அனைத்தும் நீக்கு',
  confirm: 'உறுதிப்படுத்து',
  cancelTrip: 'ரத்து செய்',
  stopsLabel: 'நிறுத்தங்கள்',
  stopLabel: 'நிறுத்தம்',
  movingDisabledReason: 'லிப்ட் நகர்கிறது — மேலும் தளங்களைத் தேர்ந்தெடுக்கலாம். கதவுகள் பூட்டப்பட்டுள்ளன.',
  overloadDisabledReason: 'அதிக சுமை — பயணிகள் எண்ணிக்கையைக் குறைக்கவும்.',
  emergencyDisabledReason: 'அவசர நிறுத்தம் — சிமுலேஷனை மீட்டமைக்கவும்.',
  maintenanceDisabledReason: 'பராமரிப்பு முறை — பயணங்கள் நிறுத்தப்பட்டுள்ளன.',
  currentFloorDisabled: 'தற்போதைய தளம்',
  doorOpenBtn: 'கதவு திற',
  doorCloseBtn: 'கதவு மூடு',
  alarmBtn: 'அலாரம்',
  alarmHoldHint: '1 வி அழுத்துக',
  alarmActiveLabel: 'அலாரம் செயல்பாட்டில்',
  silenceAlarm: 'நிறுத்து',
  emergencyBtn: 'அவசரம்',
  emergencyConfirmTitle: 'அவசர நிறுத்த உறுதிப்படுத்தல்',
  emergencyConfirmBody:
    'இந்த சிமுலேஷன் அவசர நிறுத்தம் அனைத்து நிறுத்தங்களையும் ரத்து செய்து, அருகிலுள்ள தளத்தில் கதவுகளைத் திறந்து வைத்திருக்கும். உண்மையான அவசர சேவை அழைக்கப்படாது.',
  emergencyConfirmAction: 'அவசர நிறுத்தம் இயக்கு',
  emergencyCancelAction: 'ரத்து',
  occupancy: 'பயணிகள் சுமை',
  passengers: 'நபர்கள்',
  maxCapacity: 'அதிகபட்சம்',
  elevatorHealth: 'அமைப்பு நிலை',
  healthOptimal: 'சிறப்பு',
  healthDegraded: 'கவனம்',
  healthMaintenance: 'பராமரிப்பு',
  healthOverload: 'அதிக சுமை',
  healthEmergency: 'அவசர நிறுத்தம்',
  resetSimulation: 'சிமுலேஷன் மீட்டமை',
  voiceTitle: 'குரல் உதவி',
  voiceOn: 'குரல் ON',
  voiceOff: 'குரல் OFF',
  voiceSpeaking: 'பேசுகிறது',
  voiceMuted: 'ஒலியடக்கம்',
  voiceStart: 'குரல்',
  voiceStop: 'நிறுத்து',
  voiceSimulatedHint: 'சிம் குரல்',
  voiceConfirmPrompt: 'உறுதி',
  voiceListening: 'கேட்கிறது…',
  voiceHeard: 'கேட்டது',
  voiceError: 'பிழை',
  voiceReady: 'தயார்',
  previewLabel: 'மாதிரி',
  repeatLabel: 'மீண்டும்',
  historyLabel: 'வரலாறு',
  openDoorsDwell: 'காத்திருப்பு',
  settingsTitle: 'திரை & குரல் அமைப்புகள்',
  settingsSubtitle: 'தமிழ் & ஆங்கில மொழி, குரல் அறிவிப்புகள், அணுகல் அமைப்புகள்',
  brightness: 'பிரகாசம்',
  sound: 'ஒலி விளைவுகள்',
  volume: 'ஒலி அளவு',
  language: 'மொழி',
  interfaceLanguage: 'இடைமுக மொழி',
  announcementLanguage: 'அறிவிப்பு மொழி',
  voiceGender: 'குரல் வகை',
  voiceFemale: 'பெண்',
  voiceMale: 'ஆண்',
  voiceNeutral: 'சாதாரணம்',
  autoAnnounce: 'தானியங்கி அறிவிப்பு',
  playbackLog: 'இயக்கம் & பதிவு',
  theme: 'தீம்',
  darkTheme: 'இருள்',
  lightTheme: 'வெளிர்',
  highContrastTheme: 'உயர் வேறுபாடு',
  largeText: 'பெரிய எழுத்து',
  reducedMotion: 'குறைந்த அனிமேஷன்',
  wheelchairMode: 'சக்கர நாற்காலி அணுகல்',
  highVisibilityFocus: 'உயர் கவனம் எல்லை',
  accessibilityTitle: 'அணுகல்தன்மை',
  restoreDefaults: 'இயல்புநிலை அமைப்புகளை மீட்டமை',
  shaftTitle: 'உயரப் பாதை · 20 தளங்கள்',
  controlsTitle: 'கேபின் கட்டுப்பாடு',
  lockedLabel: 'பூட்டு',
  estLabel: 'மதிப்பு',
  overLimitLabel: 'வரம்பை மீறியது',
  servedLabel: 'முடிந்தன',
  totalLabel: 'மொத்தம்',
  nextLabel: 'அடுத்தது',
  queuedLabel: 'வரிசையில்',
  nowLabel: 'இங்கே',
  addPersonLabel: 'பயணி சேர்',
  removePersonLabel: 'பயணி நீக்கு',
  stepOutPrefix: 'தயவுசெய்து',
  stepOutSuffix: 'பயணிகள் வெளியேறவும்.',
  emergencyInstructionsTitle: 'சிமுலேஷன் அவசர உதவி',
  simulatedCallStatus: 'சிமுலேஷன் இண்டர்காம் நிலை',
  connectionStatus: 'இணைப்பு நிலை',
  returnDashboard: 'முகப்பிற்குத் திரும்பு',
  pageNotFound: 'பக்கம் கிடைக்கவில்லை',
  pageNotFoundDesc: 'கோரப்பட்ட ELEVATE X திரை இல்லை.',
};

export function getTranslations(lang: LanguageCode): Translations {
  return lang === 'ta' ? TA : EN;
}

export function getFloorLabel(
  floor: { defaultLabelEn: string; defaultLabelTa: string },
  lang: LanguageCode,
): string {
  return lang === 'ta' ? floor.defaultLabelTa : floor.defaultLabelEn;
}

export function formatNoticeMessage(notice: SimulationNotice, lang: LanguageCode): string {
  const floor = notice.floorId ?? '';
  const count = notice.floorCount ?? 0;
  const next = notice.nextFloorId ?? '';
  const excess = notice.excessPassengers ?? 1;

  if (lang === 'ta') {
    switch (notice.code) {
      case 'ready':
        return `சிமுலேஷன் தயார் — தளம் ${floor}`;
      case 'floor_selected':
        return `தளம் ${floor} சேர்க்கப்பட்டது (${count} தேர்வு).`;
      case 'floor_deselected':
        return `தளம் ${floor} நீக்கப்பட்டது (${count} மீதம்).`;
      case 'selection_cleared':
        return 'அனைத்து தேர்வுகளும் நீக்கப்பட்டன.';
      case 'cannot_select_current':
        return `நீங்கள் ஏற்கனவே தளம் ${floor}-இல் உள்ளீர்கள்.`;
      case 'cannot_select_moving':
        return 'லிப்ட் நகரும் போது தளத்தைத் தேர்ந்தெடுக்க முடியாது.';
      case 'cannot_select_emergency':
        return 'அவசர நிறுத்தம் செயல்பாட்டில் உள்ளது.';
      case 'cannot_select_overload':
        return `அதிக சுமை: ${excess} பயணிகள் வெளியேறவும்.`;
      case 'cannot_select_maintenance':
        return 'பராமரிப்பு முறை செயல்பாட்டில் உள்ளது.';
      case 'trip_started':
        return `தளம் ${floor}-க்கு பயணம் தொடங்கியது.`;
      case 'closing_for_departure':
        return `தளம் ${floor}-க்கு புறப்பட கதவுகள் மூடுகின்றன.`;
      case 'trip_cancelled':
        return 'பயணம் ரத்து செய்யப்பட்டது.';
      case 'queued_floor_removed':
        return `தளம் ${floor} வரிசையிலிருந்து நீக்கப்பட்டது.`;
      case 'cannot_cancel_moving':
        return 'பயணத்தின் போது ரத்து செய்ய முடியாது.';
      case 'arrived':
        return `தளம் ${floor}-ஐ அடைந்துவிட்டோம். கதவுகள் திறக்கப்படுகின்றன.`;
      case 'arrived_more_stops':
        return `தளம் ${floor} அடைந்தோம். அடுத்த நிறுத்தம்: ${next}.`;
      case 'floor_passed':
        return `தளம் ${floor} கடக்கப்படுகிறது.`;
      case 'door_opening':
        return 'கதவுகள் திறக்கப்படுகின்றன.';
      case 'door_open':
        return `தளம் ${floor}-இல் கதவுகள் திறந்துள்ளன.`;
      case 'door_reopening':
        return 'கதவுகள் மீண்டும் திறக்கப்படுகின்றன.';
      case 'door_closing':
        return 'கதவுகள் மூடப்படுகின்றன. தயவுசெய்து விலகி நில்லுங்கள்.';
      case 'door_closed':
        return 'கதவுகள் மூடப்பட்டன.';
      case 'door_blocked_moving':
        return 'லிப்ட் நகரும் போது கதவுகள் திறக்காது.';
      case 'door_close_blocked_overload':
        return `அதிக சுமையால் கதவுகள் திறந்துள்ளன (${excess} நபர் குறைய வேண்டும்).`;
      case 'door_close_blocked_emergency':
        return 'அவசர நிறுத்தத்தில் கதவுகள் திறந்து வைக்கப்பட்டுள்ளன.';
      case 'overload_active':
        return `அதிக சுமை: ${excess} பயணிகள் வெளியேறவும்.`;
      case 'overload_cleared':
        return 'அதிக சுமை நீங்கியது.';
      case 'emergency_active':
      case 'emergency_en_route':
      case 'emergency_doors_held':
        return 'அவசர உதவி கோரப்பட்டுள்ளது.';
      case 'emergency_deactivated':
        return `அவசர நிறுத்தம் நீக்கப்பட்டது — தளம் ${floor}.`;
      case 'alarm_triggered':
        return 'சிமுலேஷன் அலாரம் இயக்கப்பட்டது.';
      case 'alarm_cleared':
        return 'அலாரம் நிறுத்தப்பட்டது.';
      case 'maintenance_enabled':
        return 'பராமரிப்பு முறை இயக்கப்பட்டது.';
      case 'maintenance_disabled':
        return 'பராமரிப்பு முறை நிறுத்தப்பட்டது.';
      case 'connectivity_changed':
        return `இணைப்பு நிலை: ${notice.connectivity === 'offline' ? 'இணைப்பு இல்லை' : 'இணைப்பில்'}`;
      case 'jumped_to_floor':
        return `டெமோ தாவல்: தளம் ${floor}`;
      case 'simulation_reset':
        return `சிமுலேஷன் மீட்டமைக்கப்பட்டது — தளம் ${floor}`;
    }
  }

  switch (notice.code) {
    case 'ready':
      return `Simulation ready at floor ${floor}.`;
    case 'floor_selected':
      return `Floor ${floor} added (${count} selected). Press Confirm to depart.`;
    case 'floor_deselected':
      return `Floor ${floor} removed (${count} selected).`;
    case 'selection_cleared':
      return 'All pending selections cleared.';
    case 'cannot_select_current':
      return `Already at floor ${floor}.`;
    case 'cannot_select_moving':
      return 'Floor selection is disabled while moving.';
    case 'cannot_select_emergency':
      return 'Emergency active. Use Reset simulation to restore normal service.';
    case 'cannot_select_overload':
      return `Overload active: ${excess} passenger(s) need to step out.`;
    case 'cannot_select_maintenance':
      return 'Maintenance mode is active. Trips are paused.';
    case 'trip_started':
      return `Departing for floor ${floor}${count > 1 ? ` (${count} stops queued)` : ''}.`;
    case 'closing_for_departure':
      return `Closing doors before departing for floor ${floor}${count > 1 ? ` (${count} stops)` : ''}.`;
    case 'trip_cancelled':
      return 'Pending route cancelled.';
    case 'queued_floor_removed':
      return `Removed floor ${floor} from route queue.`;
    case 'cannot_cancel_moving':
      return 'Cannot cancel after the cabin has started moving.';
    case 'arrived':
      return `Arrived at floor ${floor}. Doors opening.`;
    case 'arrived_more_stops':
      return `Arrived at floor ${floor}. Next stop: ${next} (${count} remaining).`;
    case 'floor_passed':
      return `Passing floor ${floor}.`;
    case 'door_opening':
      return 'Doors are opening.';
    case 'door_open':
      return `Doors open at floor ${floor}.`;
    case 'door_reopening':
      return 'Doors reopening.';
    case 'door_closing':
      return 'Doors are closing. Please stand clear.';
    case 'door_closed':
      return 'Doors closed.';
    case 'door_blocked_moving':
      return 'Doors cannot open between floors while moving.';
    case 'door_close_blocked_overload':
      return `Doors held open due to overload (${excess} must step out).`;
    case 'door_close_blocked_emergency':
      return 'Doors are held open in Emergency mode.';
    case 'overload_active':
      return `Overload detected. Please reduce passenger count (${excess} over).`;
    case 'overload_cleared':
      return 'Overload cleared. Normal operation resumed.';
    case 'emergency_active':
    case 'emergency_en_route':
    case 'emergency_doors_held':
      return 'Emergency detected. Please remain calm. Assistance has been notified.';
    case 'emergency_deactivated':
      return `Emergency deactivated at floor ${floor}. Normal service resumed.`;
    case 'alarm_triggered':
      return 'Simulated alarm activated (separate from Emergency).';
    case 'alarm_cleared':
      return 'Simulated alarm silenced.';
    case 'maintenance_enabled':
      return 'Maintenance mode enabled.';
    case 'maintenance_disabled':
      return 'Maintenance mode disabled.';
    case 'connectivity_changed':
      return `Simulated connectivity changed to ${notice.connectivity === 'offline' ? 'Offline' : 'Online'}.`;
    case 'jumped_to_floor':
      return `Demo jump to floor ${floor}.`;
    case 'simulation_reset':
      return `Simulation reset to floor ${floor}.`;
  }
}
