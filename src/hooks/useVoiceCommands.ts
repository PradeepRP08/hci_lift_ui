import { useCallback, useEffect, useRef, useState } from 'react';
import { parseFloorId } from '../engine/floors';
import { useElevatorStore } from '../store/useElevatorStore';
import type { FloorId } from '../types/lift';

export type VoiceStatus = 'idle' | 'listening' | 'heard' | 'error';

export type ParsedVoiceAction =
  | { kind: 'floors'; floorIds: readonly FloorId[]; label: string }
  | { kind: 'open_door'; label: string }
  | { kind: 'close_door'; label: string }
  | { kind: 'cancel'; label: string };

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionErrorEventLike {
  error: string;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function parseVoiceTranscript(transcript: string): ParsedVoiceAction | null {
  const clean = transcript.toLowerCase().replaceAll('.', '').trim();
  if (!clean) return null;

  if (clean.includes('open door') || clean.includes('open the door') || clean.includes('கதவு திற')) {
    return { kind: 'open_door', label: 'Open Doors' };
  }
  if (clean.includes('close door') || clean.includes('close the door') || clean.includes('கதவு மூடு')) {
    return { kind: 'close_door', label: 'Close Doors' };
  }
  if (clean.includes('cancel') || clean.includes('ரத்து')) {
    return { kind: 'cancel', label: 'Cancel Route' };
  }

  const found: FloorId[] = [];
  const pushUnique = (id: FloorId | null) => {
    if (id && !found.includes(id)) found.push(id);
  };

  for (const match of clean.matchAll(/\b(?:basement|b)\s*([123])\b/g)) {
    if (match[1]) pushUnique(parseFloorId(`B${match[1]}`));
  }
  if (clean.includes('ground') || clean.includes('lobby') || /\bg\b/.test(clean) || clean.includes('தரைத்தளம்')) {
    pushUnique('G');
  }
  for (const match of clean.matchAll(/\b(1[0-6]|[1-9])\b/g)) {
    if (match[1]) {
      // Skip numbers already consumed as basement B1..B3
      const prefix = clean.slice(Math.max(0, (match.index ?? 0) - 9), match.index ?? 0);
      if (/\bbasement\s*$/.test(prefix) || /\bb\s*$/.test(prefix)) continue;
      pushUnique(parseFloorId(match[1]));
    }
  }

  if (found.length > 0) {
    return {
      kind: 'floors',
      floorIds: found,
      label: found.length === 1 ? `Floor ${found[0]}` : `Floors ${found.join(', ')}`,
    };
  }

  return null;
}

export function useVoiceCommands() {
  const dispatch = useElevatorStore((s) => s.dispatch);
  const lang = useElevatorStore((s) => s.prefs.language);

  const isSupported = getSpeechRecognitionCtor() !== null;
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [heardText, setHeardText] = useState<string>('');
  const [errorText, setErrorText] = useState<string>('');
  const [pendingAction, setPendingAction] = useState<ParsedVoiceAction | null>(null);
  const [isSimulated, setIsSimulated] = useState<boolean>(!isSupported);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleTranscript = useCallback(
    (text: string) => {
      setHeardText(text);
      const parsed = parseVoiceTranscript(text);
      if (!parsed) {
        setStatus('error');
        setErrorText(`Not recognized: "${text}"`);
        setPendingAction(null);
        return;
      }
      setErrorText('');
      setStatus('heard');
      setPendingAction(parsed);

      if (parsed.kind === 'floors') {
        dispatch({ type: 'SELECT_MULTIPLE_FLOORS', floorIds: parsed.floorIds });
      }
    },
    [dispatch],
  );

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    setErrorText('');
    setPendingAction(null);

    if (!Ctor) {
      setIsSimulated(true);
      setStatus('listening');
      setHeardText('');
      return;
    }

    try {
      setIsSimulated(false);
      const recognition = new Ctor();
      recognition.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript ?? '';
        handleTranscript(transcript);
      };
      recognition.onerror = (event) => {
        setStatus('error');
        setErrorText(
          event.error === 'not-allowed'
            ? 'Mic blocked — use Sim Voice presets.'
            : `Voice error (${event.error}) — use Sim Voice.`,
        );
        setIsSimulated(true);
      };
      recognition.onend = () => {
        setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
      };
      recognitionRef.current = recognition;
      setStatus('listening');
      recognition.start();
    } catch {
      setIsSimulated(true);
      setStatus('error');
      setErrorText('Speech unavailable — Sim Voice active.');
    }
  }, [handleTranscript, lang]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setStatus('idle');
  }, []);

  const simulateCommand = useCallback(
    (phrase: string) => {
      setIsSimulated(true);
      handleTranscript(phrase);
    },
    [handleTranscript],
  );

  const confirmPendingAction = useCallback(() => {
    if (!pendingAction) return;
    if (pendingAction.kind === 'floors') {
      dispatch({ type: 'SELECT_MULTIPLE_FLOORS', floorIds: pendingAction.floorIds });
      dispatch({ type: 'CONFIRM_TRIP' });
    } else if (pendingAction.kind === 'open_door') {
      dispatch({ type: 'DOOR_OPEN' });
    } else if (pendingAction.kind === 'close_door') {
      dispatch({ type: 'DOOR_CLOSE' });
    } else if (pendingAction.kind === 'cancel') {
      dispatch({ type: 'CANCEL_TRIP' });
    }
    setPendingAction(null);
    setStatus('idle');
  }, [dispatch, pendingAction]);

  const dismissPendingAction = useCallback(() => {
    if (pendingAction?.kind === 'floors') {
      dispatch({ type: 'CLEAR_SELECTION' });
    }
    setPendingAction(null);
    setStatus('idle');
  }, [dispatch, pendingAction]);

  return {
    isSupported,
    isSimulated,
    status,
    heardText,
    errorText,
    pendingAction,
    startListening,
    stopListening,
    simulateCommand,
    confirmPendingAction,
    dismissPendingAction,
  };
}
