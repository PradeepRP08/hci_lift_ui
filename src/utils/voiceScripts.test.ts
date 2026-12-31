import { describe, expect, it } from 'vitest';
import { createInitialState, reduceElevator } from '../engine/simulation';
import { buildVoiceAnnouncement, getPreviewScript } from './voiceScripts';

describe('Advanced Voice Announcement scripts (English & Tamil)', () => {
  it('announces direction on departure in EN and TA', () => {
    let state = createInitialState();
    state = reduceElevator(state, { type: 'SELECT_FLOOR', floorId: '5' });
    state = reduceElevator(state, { type: 'CONFIRM_TRIP' });

    expect(buildVoiceAnnouncement(state, 'en')?.text).toBe('Elevator is moving up.');
    expect(buildVoiceAnnouncement(state, 'ta')?.text).toBe('லிப்ட் மேலே செல்கிறது.');

    let down = createInitialState();
    down = reduceElevator(down, { type: 'SELECT_FLOOR', floorId: 'B1' });
    down = reduceElevator(down, { type: 'CONFIRM_TRIP' });
    expect(buildVoiceAnnouncement(down, 'en')?.text).toBe('Elevator is moving down.');
    expect(buildVoiceAnnouncement(down, 'ta')?.text).toBe('லிப்ட் கீழே செல்கிறது.');
  });

  it('announces passing floors, ground floor, basements, and Tamil ordinals', () => {
    const base = createInitialState();
    const passing3 = {
      ...base,
      lastNotice: { id: 10, code: 'floor_passed' as const, severity: 'info' as const, timestampMs: 100, floorId: '3' as const },
    };
    expect(buildVoiceAnnouncement(passing3, 'en')?.text).toBe('Passing Floor 3');
    expect(buildVoiceAnnouncement(passing3, 'ta')?.text).toContain('மூன்றாவது தளம்');

    const arrived5 = {
      ...base,
      lastNotice: { id: 11, code: 'arrived' as const, severity: 'success' as const, timestampMs: 200, floorId: '5' as const },
    };
    expect(buildVoiceAnnouncement(arrived5, 'en')?.text).toContain('You have reached Floor 5.');
    expect(buildVoiceAnnouncement(arrived5, 'en')?.text).toContain('Please exit carefully.');
    expect(buildVoiceAnnouncement(arrived5, 'ta')?.text).toContain('ஐந்தாவது தளத்தை அடைந்துவிட்டோம்');

    const arrivedG = {
      ...base,
      lastNotice: { id: 12, code: 'arrived' as const, severity: 'success' as const, timestampMs: 300, floorId: 'G' as const },
    };
    expect(buildVoiceAnnouncement(arrivedG, 'en')?.text).toContain('Ground Floor. Please exit.');
    expect(buildVoiceAnnouncement(arrivedG, 'ta')?.text).toContain('தரைத்தளம்');

    const arrivedB2 = {
      ...base,
      lastNotice: { id: 13, code: 'arrived' as const, severity: 'success' as const, timestampMs: 400, floorId: 'B2' as const },
    };
    expect(buildVoiceAnnouncement(arrivedB2, 'en')?.text).toContain('Basement Level 2');
  });

  it('announces doors, overload, emergency, and preview scripts accurately', () => {
    const base = createInitialState();
    const closing = {
      ...base,
      lastNotice: { id: 20, code: 'door_closing' as const, severity: 'info' as const, timestampMs: 0 },
    };
    expect(buildVoiceAnnouncement(closing, 'en')?.text).toBe('Doors are closing. Please stand clear.');
    expect(buildVoiceAnnouncement(closing, 'ta')?.text).toBe('கதவுகள் மூடப்படுகின்றன. தயவுசெய்து விலகி நில்லுங்கள்.');

    const opening = {
      ...base,
      lastNotice: { id: 21, code: 'door_opening' as const, severity: 'info' as const, timestampMs: 0 },
    };
    expect(buildVoiceAnnouncement(opening, 'en')?.text).toBe('Doors are opening.');
    expect(buildVoiceAnnouncement(opening, 'ta')?.text).toBe('கதவுகள் திறக்கப்படுகின்றன.');

    const overload = {
      ...base,
      lastNotice: { id: 22, code: 'overload_active' as const, severity: 'warning' as const, timestampMs: 0 },
    };
    expect(buildVoiceAnnouncement(overload, 'en')?.text).toBe('Overload detected. Please reduce passenger count.');

    const emergency = {
      ...base,
      lastNotice: { id: 23, code: 'emergency_active' as const, severity: 'danger' as const, timestampMs: 0 },
    };
    expect(buildVoiceAnnouncement(emergency, 'en')?.text).toBe(
      'Emergency detected. Please remain calm. Assistance has been notified.',
    );
    expect(buildVoiceAnnouncement(emergency, 'ta')?.text).toContain('அவசர உதவி கோரப்பட்டுள்ளது.');

    expect(getPreviewScript('ta').text).toContain('ஐந்தாவது தளத்தை அடைந்துவிட்டோம்');
  });
});
