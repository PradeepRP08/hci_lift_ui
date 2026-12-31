import { useEffect, useState } from 'react';
import type { LanguageCode } from '../types/lift';

export interface LiveClockValue {
  timeText: string;
  dateText: string;
}

function formatClock(date: Date, lang: LanguageCode): LiveClockValue {
  const locale = lang === 'ta' ? 'ta-IN' : 'en-GB';
  return {
    timeText: date.toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }),
    dateText: date.toLocaleDateString(locale, {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
  };
}

export function useLiveClock(lang: LanguageCode): LiveClockValue {
  const [value, setValue] = useState<LiveClockValue>(() => formatClock(new Date(), lang));

  useEffect(() => {
    setValue(formatClock(new Date(), lang));
    const id = window.setInterval(() => {
      setValue(formatClock(new Date(), lang));
    }, 1000);
    return () => window.clearInterval(id);
  }, [lang]);

  return value;
}
