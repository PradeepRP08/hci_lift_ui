import type { FloorId, FloorMeta } from '../types/lift';

export const FLOORS: readonly FloorMeta[] = [
  { id: 'B3', index: 0, labelKey: 'floor.B3', shortCode: 'PKG', zone: 'parking', defaultLabelEn: 'Parking Level 3', defaultLabelTa: 'பார்க்கிங் தளம் 3' },
  { id: 'B2', index: 1, labelKey: 'floor.B2', shortCode: 'PKG', zone: 'parking', defaultLabelEn: 'Parking Level 2', defaultLabelTa: 'பார்க்கிங் தளம் 2' },
  { id: 'B1', index: 2, labelKey: 'floor.B1', shortCode: 'PKG', zone: 'parking', defaultLabelEn: 'Parking Level 1', defaultLabelTa: 'பார்க்கிங் தளம் 1' },
  { id: 'G', index: 3, labelKey: 'floor.G', shortCode: 'LOB', zone: 'lobby', defaultLabelEn: 'Ground Lobby', defaultLabelTa: 'தரைத்தளம்' },
  { id: '1', index: 4, labelKey: 'floor.1', shortCode: 'RTL', zone: 'office', defaultLabelEn: 'Retail & Concierge', defaultLabelTa: 'கடைகள் & வரவேற்பு' },
  { id: '2', index: 5, labelKey: 'floor.2', shortCode: 'CNF', zone: 'office', defaultLabelEn: 'Conference Suites', defaultLabelTa: 'மாநாட்டு அரங்குகள்' },
  { id: '3', index: 6, labelKey: 'floor.3', shortCode: 'LNG', zone: 'office', defaultLabelEn: 'Business Lounge', defaultLabelTa: 'வணிக ஓய்வறை' },
  { id: '4', index: 7, labelKey: 'floor.4', shortCode: 'STE', zone: 'office', defaultLabelEn: 'Tower Suites 4', defaultLabelTa: 'டவர் அறைகள் 4' },
  { id: '5', index: 8, labelKey: 'floor.5', shortCode: 'STE', zone: 'office', defaultLabelEn: 'Tower Suites 5', defaultLabelTa: 'டவர் அறைகள் 5' },
  { id: '6', index: 9, labelKey: 'floor.6', shortCode: 'STE', zone: 'office', defaultLabelEn: 'Tower Suites 6', defaultLabelTa: 'டவர் அறைகள் 6' },
  { id: '7', index: 10, labelKey: 'floor.7', shortCode: 'DNE', zone: 'office', defaultLabelEn: 'Dining & Wellness', defaultLabelTa: 'உணவகம் & நலவாழ்வு' },
  { id: '8', index: 11, labelKey: 'floor.8', shortCode: 'WRK', zone: 'office', defaultLabelEn: 'Workspace 8', defaultLabelTa: 'பணியிடம் 8' },
  { id: '9', index: 12, labelKey: 'floor.9', shortCode: 'WRK', zone: 'office', defaultLabelEn: 'Workspace 9', defaultLabelTa: 'பணியிடம் 9' },
  { id: '10', index: 13, labelKey: 'floor.10', shortCode: 'EXC', zone: 'executive', defaultLabelEn: 'Executive Floor 10', defaultLabelTa: 'நிர்வாகத் தளம் 10' },
  { id: '11', index: 14, labelKey: 'floor.11', shortCode: 'EXC', zone: 'executive', defaultLabelEn: 'Executive Floor 11', defaultLabelTa: 'நிர்வாகத் தளம் 11' },
  { id: '12', index: 15, labelKey: 'floor.12', shortCode: 'CLB', zone: 'executive', defaultLabelEn: 'Executive Club', defaultLabelTa: 'நிர்வாக கிளப்' },
  { id: '13', index: 16, labelKey: 'floor.13', shortCode: 'SIG', zone: 'executive', defaultLabelEn: 'Signature Rooms', defaultLabelTa: 'சிறப்பு அறைகள்' },
  { id: '14', index: 17, labelKey: 'floor.14', shortCode: 'SKY', zone: 'sky', defaultLabelEn: 'Sky Suites', defaultLabelTa: 'ஸ்கை அறைகள்' },
  { id: '15', index: 18, labelKey: 'floor.15', shortCode: 'OBS', zone: 'sky', defaultLabelEn: 'Observatory Deck', defaultLabelTa: 'காட்சி தளம்' },
  { id: '16', index: 19, labelKey: 'floor.16', shortCode: 'TER', zone: 'sky', defaultLabelEn: 'Sky Terrace & Lounge', defaultLabelTa: 'ஸ்கை டெரஸ் & ஓய்வறை' },
] as const;

export const MIN_FLOOR_INDEX = 0;
export const MAX_FLOOR_INDEX = FLOORS.length - 1;

const FLOOR_BY_ID: ReadonlyMap<FloorId, FloorMeta> = new Map(
  FLOORS.map((floor) => [floor.id, floor]),
);

export function getFloorById(floorId: FloorId): FloorMeta {
  const found = FLOOR_BY_ID.get(floorId);
  if (!found) {
    throw new Error(`Unknown floor ID: ${floorId}`);
  }
  return found;
}

export function getFloorByIndex(index: number): FloorMeta {
  const clamped = Math.max(MIN_FLOOR_INDEX, Math.min(MAX_FLOOR_INDEX, Math.round(index)));
  const found = FLOORS[clamped];
  if (!found) {
    throw new Error(`Invalid floor index: ${index}`);
  }
  return found;
}

export function getFloorIndex(floorId: FloorId): number {
  return getFloorById(floorId).index;
}

export function getDirectionBetween(fromIndex: number, toIndex: number): 'up' | 'down' | null {
  if (toIndex > fromIndex) return 'up';
  if (toIndex < fromIndex) return 'down';
  return null;
}

export function getFloorDistance(fromId: FloorId, toId: FloorId): number {
  return Math.abs(getFloorIndex(toId) - getFloorIndex(fromId));
}

export function parseFloorId(raw: string): FloorId | null {
  const normalized = raw.trim().toUpperCase();
  if (normalized === 'GROUND' || normalized === 'LOBBY') return 'G';
  if (normalized === 'BASEMENT 1' || normalized === 'B 1') return 'B1';
  if (normalized === 'BASEMENT 2' || normalized === 'B 2') return 'B2';
  if (normalized === 'BASEMENT 3' || normalized === 'B 3') return 'B3';
  const match = FLOOR_BY_ID.get(normalized as FloorId);
  return match ? match.id : null;
}

/** Descending order (top floor first) for the shaft visualizer. */
export const FLOORS_DESCENDING: readonly FloorMeta[] = [...FLOORS].reverse();
