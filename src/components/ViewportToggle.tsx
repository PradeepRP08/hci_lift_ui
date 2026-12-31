import { Monitor, Smartphone } from 'lucide-react';
import { useElevatorStore } from '../store/useElevatorStore';
import type { ViewportMode } from '../types/lift';

interface ViewportToggleProps {
  compact?: boolean;
  className?: string;
}

/**
 * Compact segmented switcher letting users toggle between Laptop (full width)
 * and Mobile (phone-bezel preview) screen layouts across both Exit (/) and Deck (/deck).
 */
export function ViewportToggle({ compact = false, className = '' }: ViewportToggleProps) {
  const viewportMode = useElevatorStore((s) => s.prefs.viewportMode);
  const lang = useElevatorStore((s) => s.prefs.language);
  const updatePrefs = useElevatorStore((s) => s.updatePrefs);
  const isTa = lang === 'ta';

  const setMode = (mode: ViewportMode) => {
    if (viewportMode !== mode) {
      updatePrefs({ viewportMode: mode });
    }
  };

  const desktopLabel = isTa ? 'டெஸ்க்டாப் திரை' : 'Desktop view';
  const mobileLabel = isTa ? 'மொபைல் திரை' : 'Mobile view';

  return (
    <div
      role="group"
      aria-label={isTa ? 'திரை அளவு தேர்வு' : 'Screen view mode'}
      className={`inline-flex items-center p-0.5 rounded-lg border border-border-strong bg-surface-elevated shrink-0 ${className}`}
    >
      <button
        type="button"
        onClick={() => setMode('laptop')}
        aria-pressed={viewportMode === 'laptop'}
        aria-label={desktopLabel}
        title={desktopLabel}
        className={`inline-flex items-center justify-center gap-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
          compact ? 'px-2 py-1 min-h-[28px]' : 'px-2.5 py-1 min-h-[30px]'
        } ${
          viewportMode === 'laptop'
            ? 'bg-accent-cyan text-text-on-cyan'
            : 'text-text-secondary hover:text-text-primary hover:bg-[var(--hover-tint)]'
        }`}
      >
        <Monitor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {!compact && <span className="hidden sm:inline">{isTa ? 'டெஸ்க்டாப்' : 'Desktop'}</span>}
      </button>

      <button
        type="button"
        onClick={() => setMode('mobile')}
        aria-pressed={viewportMode === 'mobile'}
        aria-label={mobileLabel}
        title={mobileLabel}
        className={`inline-flex items-center justify-center gap-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
          compact ? 'px-2 py-1 min-h-[28px]' : 'px-2.5 py-1 min-h-[30px]'
        } ${
          viewportMode === 'mobile'
            ? 'bg-accent-cyan text-text-on-cyan'
            : 'text-text-secondary hover:text-text-primary hover:bg-[var(--hover-tint)]'
        }`}
      >
        <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {!compact && <span className="hidden sm:inline">{isTa ? 'மொபைல்' : 'Mobile'}</span>}
      </button>
    </div>
  );
}
