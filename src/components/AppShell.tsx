import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, OctagonAlert } from 'lucide-react';
import { useElevatorStore } from '../store/useElevatorStore';
import { getTranslations } from '../utils/i18n';
import { AnnouncementBanner } from './AnnouncementBanner';
import { AnnouncementHistoryDrawer } from './AnnouncementHistoryDrawer';
import { AppHeader } from './AppHeader';
import { DemoDrawer } from './DemoDrawer';
import { EmergencyConfirmDialog } from './EmergencyConfirmDialog';
import { ServicePinDialog } from './ServicePinDialog';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const elevator = useElevatorStore((s) => s.elevator);
  const prefs = useElevatorStore((s) => s.prefs);
  const announcement = useElevatorStore((s) => s.announcement);
  const announcementPoliteness = useElevatorStore((s) => s.announcementPoliteness);
  const startLoop = useElevatorStore((s) => s.startLoop);
  const dispatch = useElevatorStore((s) => s.dispatch);
  const t = getTranslations(prefs.language);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    return startLoop();
  }, [startLoop]);

  const prevSafetyRef = useRef(elevator.safety);

  // Surface Emergency/Overload automatically ONCE on transition into that state,
  // while still letting the user navigate back to Deck (safety banner stays visible!).
  useEffect(() => {
    const prevSafety = prevSafetyRef.current;
    prevSafetyRef.current = elevator.safety;
    if (prevSafety !== elevator.safety) {
      if (elevator.safety === 'emergency') {
        void navigate('/emergency');
      } else if (elevator.safety === 'overload') {
        void navigate('/overload');
      }
    }
  }, [elevator.safety, navigate]);

  const isDashboard = location.pathname === '/deck';
  const isHallPanel = location.pathname === '/';
  const isMobile = prefs.viewportMode === 'mobile';

  // Ambient side LED light blade state matching real cabin motion/safety
  const edgeBladeClass =
    elevator.safety === 'emergency'
      ? 'bg-emergency'
      : elevator.safety === 'overload' || elevator.alarmActive
        ? 'bg-warning'
        : elevator.motion === 'moving_up' && !prefs.reducedMotion
          ? 'edge-rail-up'
          : elevator.motion === 'moving_down' && !prefs.reducedMotion
            ? 'edge-rail-down'
            : elevator.motion !== 'idle'
              ? 'bg-accent-cyan'
              : elevator.door === 'open'
                ? 'bg-success/65'
                : 'bg-[var(--rail-line)]';

  const phoneStageOuter =
    'min-h-dvh w-full bg-[var(--phone-stage)] sm:py-4 sm:px-4 flex flex-col items-center justify-center';
  const phoneChassis =
    'relative w-full min-h-dvh sm:min-h-0 sm:w-[412px] sm:h-[min(860px,calc(100dvh-2rem))] sm:rounded-[38px] sm:border-[8px] sm:border-[var(--phone-bezel)] sm:shadow-[0_32px_90px_-18px_rgba(0,0,0,0.55)] bg-bg text-text-primary flex flex-col overflow-hidden';

  if (isHallPanel) {
    if (isMobile) {
      return (
        <div className={phoneStageOuter}>
          <div className={phoneChassis} data-viewport-mode="mobile">
            <div className="sr-only" aria-live={announcementPoliteness} aria-atomic="true">
              {announcement}
            </div>
            {/* Subtle hardware speaker notch */}
            <div
              className="hidden sm:flex items-center justify-center pt-2.5 pb-1 bg-[var(--shaft-track)] shrink-0"
              aria-hidden="true"
            >
              <span className="w-20 h-1.5 rounded-full bg-border-strong/60" />
            </div>
            <main
              id="main-content"
              tabIndex={-1}
              className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden sleek-scroll flex flex-col outline-none"
            >
              {children}
            </main>
            <div
              className="hidden sm:flex items-center justify-center py-2 bg-bg shrink-0"
              aria-hidden="true"
            >
              <span className="w-28 h-1 rounded-full bg-border-strong/60" />
            </div>
          </div>
          <EmergencyConfirmDialog />
          <ServicePinDialog />
        </div>
      );
    }

    return (
      <div
        className="relative min-h-dvh flex flex-col bg-bg text-text-primary"
        data-viewport-mode="laptop"
      >
        <div className="sr-only" aria-live={announcementPoliteness} aria-atomic="true">
          {announcement}
        </div>
        <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col outline-none">
          {children}
        </main>
        <EmergencyConfirmDialog />
        <ServicePinDialog />
      </div>
    );
  }

  const innerContent = (
    <>
      <a href="#main-content" className="skip-link">
        {t.skipToMain}
      </a>

      <div className="sr-only" aria-live={announcementPoliteness} aria-atomic="true">
        {announcement}
      </div>

      <AppHeader />

      {/* Live animated speaker icon + current spoken announcement text */}
      <AnnouncementBanner />

      {elevator.safety === 'emergency' && location.pathname !== '/emergency' && (
        <div className="bg-emergency-btn text-white px-3 py-2 text-xs font-bold flex flex-wrap items-center justify-center gap-2 emergency-border-pulse border-b-2 mt-2">
          <Link to="/emergency" className="inline-flex items-center gap-1.5 hover:underline">
            <OctagonAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.emergencyDisabledReason}</span>
          </Link>
          <button
            type="button"
            onClick={() => dispatch({ type: 'DEACTIVATE_EMERGENCY' })}
            className="px-2.5 py-1 rounded-lg bg-white text-emergency-btn font-extrabold text-[11px] uppercase cursor-pointer"
          >
            {prefs.language === 'ta' ? 'அவசரம் நிறுத்து' : 'Deactivate'}
          </button>
        </div>
      )}
      {elevator.safety === 'overload' && location.pathname !== '/overload' && (
        <Link
          to="/overload"
          className="bg-warning/20 text-warning border-b border-warning px-3 py-2 text-xs font-bold flex items-center justify-center gap-2 mt-2 text-center"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.overloadDisabledReason}</span>
        </Link>
      )}
      {elevator.alarmActive && (
        <div
          className="bg-warning/15 text-warning border-b border-warning/50 px-3 py-1 text-xs font-bold flex items-center justify-center gap-2 mt-2"
          role="alert"
        >
          <span>
            {t.alarmActiveLabel} — {t.simulationBadge}
          </span>
        </div>
      )}

      <main
        id="main-content"
        tabIndex={-1}
        className={
          isMobile
            ? 'flex-1 w-full px-2.5 py-2.5 min-h-0 overflow-y-auto overflow-x-hidden sleek-scroll flex flex-col outline-none'
            : `flex-1 w-full max-w-[1920px] mx-auto px-3 sm:px-5 lg:px-6 py-3 min-h-0 outline-none ${
                isDashboard
                  ? 'flex flex-col [@media(min-width:1536px)_and_(min-height:700px)]:overflow-hidden'
                  : ''
              }`
        }
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={prefs.reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefs.reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
            transition={{ duration: prefs.reducedMotion ? 0 : 0.14, ease: 'easeOut' }}
            className={
              isDashboard && !isMobile
                ? 'flex-1 min-h-0 flex flex-col'
                : 'flex flex-col gap-3 pb-4'
            }
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </>
  );

  if (isMobile) {
    return (
      <div className={phoneStageOuter}>
        <div className={phoneChassis} data-viewport-mode="mobile">
          <div
            className="hidden sm:flex items-center justify-center pt-2.5 pb-1 bg-surface shrink-0"
            aria-hidden="true"
          >
            <span className="w-20 h-1.5 rounded-full bg-border-strong/60" />
          </div>
          {innerContent}
          <div
            className="hidden sm:flex items-center justify-center py-2 bg-bg border-t border-border/50 shrink-0"
            aria-hidden="true"
          >
            <span className="w-28 h-1 rounded-full bg-border-strong/60" />
          </div>
        </div>

        <DemoDrawer />
        <AnnouncementHistoryDrawer />
        <EmergencyConfirmDialog />
        <ServicePinDialog />
      </div>
    );
  }

  return (
    <div
      data-viewport-mode="laptop"
      className={`relative min-h-dvh flex flex-col bg-bg text-text-primary ${
        isDashboard ? '[@media(min-width:1536px)_and_(min-height:700px)]:h-dvh' : ''
      }`}
    >
      {/* Architectural ambient edge light blades */}
      <div
        className={`hidden md:block fixed top-0 bottom-0 left-0 w-[3px] z-40 pointer-events-none transition-colors duration-300 ${edgeBladeClass}`}
        aria-hidden="true"
      />
      <div
        className={`hidden md:block fixed top-0 bottom-0 right-0 w-[3px] z-40 pointer-events-none transition-colors duration-300 ${edgeBladeClass}`}
        aria-hidden="true"
      />

      {innerContent}

      <DemoDrawer />
      <AnnouncementHistoryDrawer />
      <EmergencyConfirmDialog />
      <ServicePinDialog />
    </div>
  );
}
