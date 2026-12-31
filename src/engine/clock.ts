export interface SimulationClock {
  now(): number;
  schedule(callback: () => void, intervalMs: number): () => void;
}

export function createBrowserClock(): SimulationClock {
  return {
    now: () => performance.now(),
    schedule: (callback, intervalMs) => {
      const id = window.setInterval(callback, intervalMs);
      return () => window.clearInterval(id);
    },
  };
}

export interface ManualClock extends SimulationClock {
  advanceBy(ms: number, stepMs?: number): void;
  setTime(ms: number): void;
}

interface ScheduledHandle {
  readonly id: number;
  readonly callback: () => void;
  readonly intervalMs: number;
  nextRunAt: number;
}

export function createManualClock(initialTimeMs = 0): ManualClock {
  let currentTime = initialTimeMs;
  let nextId = 1;
  const handles = new Map<number, ScheduledHandle>();

  return {
    now: () => currentTime,
    schedule: (callback, intervalMs) => {
      const id = nextId++;
      handles.set(id, {
        id,
        callback,
        intervalMs: Math.max(1, intervalMs),
        nextRunAt: currentTime + Math.max(1, intervalMs),
      });
      return () => {
        handles.delete(id);
      };
    },
    setTime: (ms: number) => {
      currentTime = ms;
    },
    advanceBy: (ms: number, stepMs?: number) => {
      const target = currentTime + Math.max(0, ms);
      if (handles.size === 0) {
        currentTime = target;
        return;
      }
      const maxLoops = 200_000;
      let loops = 0;
      while (loops++ < maxLoops) {
        let earliest: ScheduledHandle | null = null;
        for (const handle of handles.values()) {
          if (handle.nextRunAt <= target && (!earliest || handle.nextRunAt < earliest.nextRunAt)) {
            earliest = handle;
          }
        }
        if (!earliest) {
          break;
        }
        const runAt = stepMs ? Math.min(target, currentTime + stepMs, earliest.nextRunAt) : earliest.nextRunAt;
        currentTime = runAt;
        if (currentTime >= earliest.nextRunAt) {
          earliest.nextRunAt += earliest.intervalMs;
          earliest.callback();
        }
      }
      currentTime = target;
    },
  };
}
