import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';
import type { FloorId, FloorMeta, LanguageCode } from '../types/lift';
import { getFloorLabel } from '../utils/i18n';

interface FloorSelectProps {
  id: string;
  labelledBy?: string;
  floors: readonly FloorMeta[];
  value: FloorId;
  currentFloorId?: FloorId;
  language: LanguageCode;
  disabled?: boolean;
  onChange: (floorId: FloorId) => void;
}

/**
 * Custom architectural floor selector listbox replacing native OS <select>.
 * Styled consistently across Dark, Light, and High Contrast themes with full
 * keyboard navigation, viewport-aware upward flip, and thin custom scrolling.
 */
export function FloorSelect({
  id,
  labelledBy,
  floors,
  value,
  currentFloorId,
  language,
  disabled = false,
  onChange,
}: FloorSelectProps) {
  const isTa = language === 'ta';
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);

  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [maxHeight, setMaxHeight] = useState(312);

  const selectedIndex = useMemo(
    () => Math.max(0, floors.findIndex((f) => f.id === value)),
    [floors, value],
  );
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  const selectedFloor = floors[selectedIndex] ?? floors[0]!;

  useEffect(() => {
    if (disabled && open) {
      setOpen(false);
    }
  }, [disabled, open]);

  useEffect(() => {
    if (!open) return;

    const triggerRect = triggerRef.current?.getBoundingClientRect();
    if (triggerRect) {
      const below = window.innerHeight - triggerRect.bottom - 16;
      const above = triggerRect.top - 16;
      const shouldFlip = below < 240 && above > below;
      setOpenUp(shouldFlip);
      setMaxHeight(Math.max(168, Math.min(312, shouldFlip ? above : below)));
    }

    setActiveIndex(selectedIndex);
    const frame = window.requestAnimationFrame(() => {
      optionRefs.current[selectedIndex]?.scrollIntoView?.({ block: 'nearest' });
    });

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.scrollIntoView?.({ block: 'nearest' });
  }, [activeIndex, open]);

  const commitSelection = (floorId: FloorId) => {
    onChange(floorId);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!open) {
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => Math.min(floors.length - 1, prev + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => Math.max(0, prev - 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(floors.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const target = floors[activeIndex];
      if (target) {
        commitSelection(target.id);
      }
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  const activeOptionId = open ? `${listboxId}-opt-${activeIndex}` : undefined;

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={labelledBy}
        aria-activedescendant={activeOptionId}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={`w-full min-h-[58px] pl-2.5 pr-3 py-2 rounded-2xl border flex items-center gap-3 text-left transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed keycap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-cyan/20 ${
          open
            ? 'border-accent-cyan ring-4 ring-accent-cyan/15'
            : 'border-border-strong hover:border-accent-cyan/70'
        }`}
      >
        <span className="min-w-[42px] h-9 px-2 rounded-xl bg-accent-cyan/12 border border-accent-cyan/30 text-accent-cyan text-sm font-extrabold tabular-nums flex items-center justify-center shrink-0">
          {selectedFloor.id}
        </span>

        <span className="flex-1 min-w-0 flex flex-col">
          <span className="text-[15px] font-bold text-text-primary truncate leading-tight">
            {getFloorLabel(selectedFloor, language)}
          </span>
        </span>

        <span
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all ${
            open
              ? 'bg-accent-cyan/15 text-accent-cyan rotate-180'
              : 'bg-card text-text-secondary'
          }`}
          aria-hidden="true"
        >
          <ChevronDown className="w-4 h-4" strokeWidth={2.5} />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: openUp ? 6 : -6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: openUp ? 4 : -4, scale: 0.985 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute left-0 right-0 z-50 rounded-2xl border border-border-strong bg-surface shadow-[0_24px_56px_-16px_rgba(15,23,42,0.42)] overflow-hidden ${
              openUp ? 'bottom-full mb-2' : 'top-full mt-2'
            }`}
          >
            <ul
              id={listboxId}
              role="listbox"
              aria-labelledby={labelledBy}
              style={{ maxHeight }}
              className="overflow-y-auto overscroll-contain p-1.5 flex flex-col gap-0.5 sleek-scroll"
            >
              {floors.map((floor, idx) => {
                const isSelected = floor.id === value;
                const isActive = idx === activeIndex;
                const isCurrentLift = currentFloorId === floor.id;

                return (
                  <li
                    key={floor.id}
                    id={`${listboxId}-opt-${idx}`}
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                    }}
                    onClick={() => commitSelection(floor.id)}
                    className={`min-h-[44px] px-2 py-1.5 rounded-xl flex items-center gap-3 cursor-pointer transition-colors select-none ${
                      isSelected
                        ? 'bg-accent-cyan/12 text-accent-cyan'
                        : isActive
                          ? 'bg-[var(--hover-tint)] text-text-primary'
                          : 'text-text-primary'
                    }`}
                  >
                    <span
                      className={`min-w-[38px] h-8 px-1.5 rounded-lg text-xs font-extrabold tabular-nums flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-accent-cyan text-text-on-cyan'
                          : isActive
                            ? 'bg-card-hover text-text-primary'
                            : 'bg-card text-text-secondary'
                      }`}
                    >
                      {floor.id}
                    </span>

                    <span
                      className={`flex-1 min-w-0 text-sm truncate ${
                        isSelected ? 'font-bold text-text-primary' : 'font-semibold'
                      }`}
                    >
                      {getFloorLabel(floor, language)}
                    </span>

                    {isCurrentLift && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-success/12 text-success text-[10px] font-bold uppercase tracking-[0.12em] shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                        {isTa ? 'இங்கே' : 'Lift'}
                      </span>
                    )}

                    {isSelected && (
                      <Check
                        className="w-4 h-4 text-accent-cyan shrink-0 mr-1"
                        strokeWidth={2.75}
                        aria-hidden="true"
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
