import type {
  AnnouncementRecord,
  ElevatorState,
  FloorId,
  LanguageCode,
} from '../types/lift';

export interface VoiceScript {
  readonly text: string;
  readonly category: AnnouncementRecord['category'];
  readonly interrupt: boolean;
  readonly rate: number;
  readonly floorId?: FloorId;
}

const TAMIL_ORDINALS: Readonly<Record<string, string>> = {
  '1': 'முதலாவது',
  '2': 'இரண்டாவது',
  '3': 'மூன்றாவது',
  '4': 'நான்காவது',
  '5': 'ஐந்தாவது',
  '6': 'ஆறாவது',
  '7': 'ஏழாவது',
  '8': 'எட்டாவது',
  '9': 'ஒன்பதாவது',
  '10': 'பத்தாவது',
  '11': 'பதினோராவது',
  '12': 'பன்னிரண்டாவது',
  '13': 'பதின்மூன்றாவது',
  '14': 'பதினான்காவது',
  '15': 'பதினைந்தாவது',
  '16': 'பதினாறாவது',
};

function getFloorPhrase(floorId: FloorId, lang: LanguageCode): string {
  if (lang === 'ta') {
    if (floorId === 'G') return 'தரைத்தளம்';
    if (floorId === 'B1') return 'அடித்தளம் 1';
    if (floorId === 'B2') return 'அடித்தளம் 2';
    if (floorId === 'B3') return 'அடித்தளம் 3';
    return `${TAMIL_ORDINALS[floorId] ?? `${floorId}-வது`} தளம்`;
  }
  if (floorId === 'G') return 'Ground Floor';
  if (floorId === 'B1') return 'Basement Level 1';
  if (floorId === 'B2') return 'Basement Level 2';
  if (floorId === 'B3') return 'Basement Level 3';
  return `Floor ${floorId}`;
}

export function getPreviewScript(lang: LanguageCode): VoiceScript {
  if (lang === 'ta') {
    return {
      text: 'ஐந்தாவது தளத்தை அடைந்துவிட்டோம். கதவுகள் திறக்கப்படுகின்றன.',
      category: 'preview',
      interrupt: true,
      rate: 0.96,
      floorId: '5',
    };
  }
  return {
    text: 'You have reached Floor 5. Please exit carefully. Doors are opening.',
    category: 'preview',
    interrupt: true,
    rate: 1.0,
    floorId: '5',
  };
}

function buildArrivalText(floorId: FloorId, lang: LanguageCode, nextStop?: FloorId): string {
  if (lang === 'ta') {
    if (floorId === 'G') {
      return nextStop
        ? `தரைத்தளம். தயவுசெய்து வெளியேறவும். கதவுகள் திறக்கப்படுகின்றன. அடுத்த நிறுத்தம் ${getFloorPhrase(nextStop, 'ta')}.`
        : 'தரைத்தளம். தயவுசெய்து வெளியேறவும். கதவுகள் திறக்கப்படுகின்றன.';
    }
    if (floorId.startsWith('B')) {
      const level = floorId.slice(1);
      return nextStop
        ? `அடித்தளம் ${level}. கதவுகள் திறக்கப்படுகின்றன. அடுத்த நிறுத்தம் ${getFloorPhrase(nextStop, 'ta')}.`
        : `அடித்தளம் ${level}. தயவுசெய்து கவனமாக வெளியேறவும். கதவுகள் திறக்கப்படுகின்றன.`;
    }
    const ord = TAMIL_ORDINALS[floorId] ?? `${floorId}-வது`;
    return nextStop
      ? `${ord} தளத்தை அடைந்துவிட்டோம். கதவுகள் திறக்கப்படுகின்றன. அடுத்த நிறுத்தம் ${getFloorPhrase(nextStop, 'ta')}.`
      : `${ord} தளத்தை அடைந்துவிட்டோம். தயவுசெய்து கவனமாக வெளியேறவும். கதவுகள் திறக்கப்படுகின்றன.`;
  }

  if (floorId === 'G') {
    return nextStop
      ? `Ground Floor. Please exit. Doors are opening. Next stop, ${getFloorPhrase(nextStop, 'en')}.`
      : 'Ground Floor. Please exit. Doors are opening.';
  }
  if (floorId.startsWith('B')) {
    const level = floorId.slice(1);
    return nextStop
      ? `Basement Level ${level}. Please exit carefully. Doors are opening. Next stop, ${getFloorPhrase(nextStop, 'en')}.`
      : `Basement Level ${level}. Please exit carefully. Doors are opening.`;
  }
  return nextStop
    ? `You have reached Floor ${floorId}. Please exit carefully. Doors are opening. Next stop, ${getFloorPhrase(nextStop, 'en')}.`
    : `You have reached Floor ${floorId}. Please exit carefully. Doors are opening.`;
}

export function buildVoiceAnnouncement(
  next: ElevatorState,
  lang: LanguageCode,
): VoiceScript | null {
  const notice = next.lastNotice;
  const floorId = notice.floorId;

  switch (notice.code) {
    case 'trip_started': {
      const goingUp = next.motion !== 'moving_down';
      if (lang === 'ta') {
        return {
          text: goingUp ? 'லிப்ட் மேலே செல்கிறது.' : 'லிப்ட் கீழே செல்கிறது.',
          category: 'motion',
          interrupt: true,
          rate: 1.0,
          floorId,
        };
      }
      return {
        text: goingUp ? 'Elevator is moving up.' : 'Elevator is moving down.',
        category: 'motion',
        interrupt: true,
        rate: 1.0,
        floorId,
      };
    }

    case 'floor_passed': {
      if (!floorId) return null;
      if (lang === 'ta') {
        return {
          text: `${getFloorPhrase(floorId, 'ta')} கடக்கப்படுகிறது.`,
          category: 'passing',
          interrupt: false,
          rate: 1.12,
          floorId,
        };
      }
      return {
        text: `Passing ${getFloorPhrase(floorId, 'en')}`,
        category: 'passing',
        interrupt: false,
        rate: 1.18,
        floorId,
      };
    }

    case 'arrived': {
      if (!floorId) return null;
      return {
        text: buildArrivalText(floorId, lang),
        category: 'arrival',
        interrupt: true,
        rate: 0.96,
        floorId,
      };
    }

    case 'arrived_more_stops': {
      if (!floorId) return null;
      return {
        text: buildArrivalText(floorId, lang, notice.nextFloorId),
        category: 'arrival',
        interrupt: true,
        rate: 0.98,
        floorId,
      };
    }

    case 'door_opening':
    case 'door_reopening': {
      return {
        text: lang === 'ta' ? 'கதவுகள் திறக்கப்படுகின்றன.' : 'Doors are opening.',
        category: 'door',
        interrupt: true,
        rate: 1.0,
        floorId,
      };
    }

    case 'door_closing': {
      return {
        text:
          lang === 'ta'
            ? 'கதவுகள் மூடப்படுகின்றன. தயவுசெய்து விலகி நில்லுங்கள்.'
            : 'Doors are closing. Please stand clear.',
        category: 'door',
        interrupt: true,
        rate: 1.0,
        floorId,
      };
    }

    case 'overload_active': {
      return {
        text:
          lang === 'ta'
            ? 'அதிக சுமை கண்டறியப்பட்டது. தயவுசெய்து பயணிகள் எண்ணிக்கையைக் குறைக்கவும்.'
            : 'Overload detected. Please reduce passenger count.',
        category: 'safety',
        interrupt: true,
        rate: 0.98,
      };
    }

    case 'overload_cleared': {
      return {
        text:
          lang === 'ta'
            ? 'அதிக சுமை நீங்கியது. இயல்பு நிலை திரும்பியது.'
            : 'Overload cleared. Normal service resumed.',
        category: 'safety',
        interrupt: true,
        rate: 1.0,
      };
    }

    case 'emergency_active':
    case 'emergency_en_route': {
      return {
        text:
          lang === 'ta'
            ? 'அவசர உதவி கோரப்பட்டுள்ளது. தயவுசெய்து அமைதியாக இருங்கள்.'
            : 'Emergency detected. Please remain calm. Assistance has been notified.',
        category: 'safety',
        interrupt: true,
        rate: 0.95,
        floorId,
      };
    }

    case 'emergency_doors_held': {
      return {
        text:
          lang === 'ta'
            ? 'அவசர நிறுத்தம். கதவுகள் திறந்து வைக்கப்பட்டுள்ளன.'
            : 'Emergency hold. Doors are held open. Please exit safely.',
        category: 'safety',
        interrupt: true,
        rate: 0.95,
        floorId,
      };
    }

    case 'emergency_deactivated': {
      return {
        text:
          lang === 'ta'
            ? 'அவசர நிறுத்தம் நீக்கப்பட்டது. இயல்பு நிலை திரும்பியது.'
            : 'Emergency deactivated. Normal service resumed.',
        category: 'safety',
        interrupt: true,
        rate: 1.0,
        floorId,
      };
    }

    case 'alarm_triggered': {
      return {
        text: lang === 'ta' ? 'அலாரம் இயக்கப்பட்டது.' : 'Simulated alarm activated.',
        category: 'safety',
        interrupt: true,
        rate: 1.0,
      };
    }

    default:
      return null;
  }
}
