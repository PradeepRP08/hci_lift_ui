import { Link, NavLink, useLocation } from 'react-router';
import {
  Activity,
  AlertTriangle,
  FlaskConical,
  Home,
  LogOut,
  Moon,
  OctagonAlert,
  Settings,
  ShieldCheck,
  Sun,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { ELEVATOR_CONFIG } from '../engine/config';
import { getHealthStatus } from '../engine/simulation';
import { useLiveClock } from '../hooks/useLiveClock';
import { useElevatorStore } from '../store/useElevatorStore';
import { getTranslations } from '../utils/i18n';
import { ViewportToggle } from './ViewportToggle';

export function AppHeader() {
  const elevator = useElevatorStore((s) => s.elevator);
  const lang = useElevatorStore((s) => s.prefs.language);
  const theme = useElevatorStore((s) => s.prefs.theme);
  const viewportMode = useElevatorStore((s) => s.prefs.viewportMode);
  const audioGuidance = useElevatorStore((s) => s.prefs.audioGuidance);
  const updatePrefs = useElevatorStore((s) => s.updatePrefs);
  const setEmergencyDialogOpen = useElevatorStore((s) => s.setEmergencyDialogOpen);
  const location = useLocation();
  const clock = useLiveClock(lang);
  const t = getTranslations(lang);
  const health = getHealthStatus(elevator);

  const isDashboard = location.pathname === '/deck';
  const isMobile = viewportMode === 'mobile';
  const setLandingFloorId = useElevatorStore((s) => s.setLandingFloorId);

  const statusConfig = {
    optimal: { label: t.systemOptimal, icon: ShieldCheck, cls: 'text-success' },
    degraded: { label: t.systemDegraded, icon: Activity, cls: 'text-warning' },
    maintenance: { label: t.systemMaintenance, icon: Wrench, cls: 'text-warning' },
    overload: { label: t.systemOverload, icon: AlertTriangle, cls: 'text-warning' },
    emergency: { label: t.systemEmergency, icon: OctagonAlert, cls: 'text-emergency' },
  }[health];

  const StatusIcon = statusConfig.icon;

  if (isMobile) {
    return (
      <header className="w-full border-b border-border bg-surface/95 backdrop-blur-md px-3 py-2 flex flex-col gap-2 shrink-0 z-30">
        {/* Row 1: Brand + SIM + Exit */}
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/deck"
            className="flex items-center gap-2 rounded-lg focus-visible:outline-offset-2 min-w-0"
            aria-label={`${ELEVATOR_CONFIG.brandName} — ${t.navDashboard}`}
          >
            <div className="w-7 h-7 rounded-lg bg-accent-cyan text-text-on-cyan flex items-center justify-center glow-cyan shrink-0">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m7 10 5-5 5 5" />
                <path d="m7 14 5 5 5-5" />
              </svg>
            </div>
            <span className="font-extrabold tracking-[0.14em] text-text-primary text-xs whitespace-nowrap">
              {ELEVATOR_CONFIG.brandName}
            </span>
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-warning/15 text-warning border border-warning/35 shrink-0"
              aria-label={t.simulationBadge}
            >
              <FlaskConical className="w-2.5 h-2.5" aria-hidden="true" />
              {t.simulationBadge}
            </span>
          </Link>

          <Link
            to="/"
            onClick={() => setLandingFloorId(elevator.currentFloorId)}
            title={lang === 'ta' ? 'லிப்டிலிருந்து வெளியேறு (ஹால் பேனல்)' : 'Exit to Hall Panel'}
            aria-label={lang === 'ta' ? 'வெளியேறு' : 'Exit'}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-border-strong bg-surface-elevated hover:bg-card-hover text-[11px] font-bold text-text-primary transition-colors min-h-[30px] shrink-0"
          >
            <LogOut className="w-3.5 h-3.5 text-accent-cyan" aria-hidden="true" />
            <span>{lang === 'ta' ? 'வெளியேறு' : 'Exit'}</span>
          </Link>
        </div>

        {/* Row 2: Nav pill + Viewport toggle + Theme + Voice (+ Emergency off-deck) */}
        <div className="flex items-center justify-between gap-1.5">
          <nav
            aria-label="Primary navigation"
            className="inline-flex items-center gap-0.5 p-0.5 rounded-full border border-border bg-surface-elevated/90 shrink-0"
          >
            <NavLink
              to="/deck"
              className={({ isActive }) =>
                `inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all min-h-[28px] ${
                  isActive
                    ? 'bg-accent-cyan text-text-on-cyan'
                    : 'text-text-secondary hover:text-text-primary hover:bg-[var(--hover-tint)]'
                }`
              }
            >
              <Home className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{t.navDashboard}</span>
            </NavLink>
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all min-h-[28px] ${
                  isActive
                    ? 'bg-accent-cyan text-text-on-cyan'
                    : 'text-text-secondary hover:text-text-primary hover:bg-[var(--hover-tint)]'
                }`
              }
            >
              <Settings className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{t.navSettings}</span>
            </NavLink>
          </nav>

          <div className="flex items-center gap-1 shrink-0">
            <ViewportToggle compact />

            <button
              type="button"
              onClick={() => updatePrefs({ theme: theme === 'light' ? 'dark' : 'light' })}
              aria-pressed={theme === 'light'}
              aria-label={theme === 'light' ? t.darkTheme : t.lightTheme}
              title={theme === 'light' ? t.darkTheme : t.lightTheme}
              className="w-[30px] h-[30px] rounded-lg border border-border-strong bg-surface-elevated hover:bg-card-hover flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {theme === 'light' ? (
                <Moon className="w-3.5 h-3.5 text-accent-cyan" aria-hidden="true" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-warning" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => updatePrefs({ audioGuidance: !audioGuidance })}
              aria-pressed={audioGuidance}
              aria-label={audioGuidance ? t.voiceOff : t.voiceOn}
              title={audioGuidance ? t.voiceOn : t.voiceOff}
              className={`w-[30px] h-[30px] rounded-lg border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                audioGuidance
                  ? 'border-accent-cyan/50 bg-accent-cyan/12 text-accent-cyan'
                  : 'border-border-strong bg-surface-elevated text-text-secondary'
              }`}
            >
              {audioGuidance ? (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            {!isDashboard &&
              (elevator.safety === 'emergency' ? (
                <Link
                  to="/emergency"
                  aria-label={lang === 'ta' ? 'அவசரம் செயல்பாட்டில்' : 'Emergency Active'}
                  className="w-[30px] h-[30px] rounded-lg border-2 border-emergency bg-emergency/25 text-emergency flex items-center justify-center shrink-0"
                >
                  <OctagonAlert className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setEmergencyDialogOpen(true)}
                  aria-label={t.emergencyBtn}
                  className="w-[30px] h-[30px] rounded-lg bg-emergency-btn hover:bg-[#b91c1c] text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <OctagonAlert className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ))}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="w-full border-b border-border bg-surface/90 backdrop-blur-md px-4 lg:px-6 min-h-[62px] py-2 flex flex-wrap items-center justify-between gap-3 shrink-0 z-30">
      {/* Left: Emblem + Building ID + SIM */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        <Link
          to="/deck"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-offset-4 shrink-0"
          aria-label={`${ELEVATOR_CONFIG.brandName} — ${t.navDashboard}`}
        >
          <div className="w-9 h-9 rounded-xl bg-accent-cyan text-text-on-cyan flex items-center justify-center glow-cyan shrink-0">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m7 10 5-5 5 5" />
              <path d="m7 14 5 5 5-5" />
            </svg>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold tracking-[0.18em] text-text-primary text-sm lg:text-base whitespace-nowrap">
              {ELEVATOR_CONFIG.brandName}
            </span>
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-warning/15 text-warning border border-warning/35"
              aria-label={t.simulationBadge}
            >
              <FlaskConical className="w-2.5 h-2.5" aria-hidden="true" />
              {t.simulationBadge}
            </span>
          </div>
        </Link>
      </div>

      {/* Right: Navigation pill (Deck | Settings) + Telemetry + Controls */}
      <div className="flex items-center gap-2 lg:gap-2.5 shrink-0 flex-wrap justify-end">
        <div className="hidden xl:flex flex-col items-end leading-tight pr-2.5 border-r border-border tabular-nums">
          <span className="text-sm font-bold text-text-primary">{clock.timeText}</span>
          <span className="text-[10px] text-text-secondary uppercase tracking-wider">{clock.dateText}</span>
        </div>

        <div
          className={`hidden sm:inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap pr-2 border-r border-border ${statusConfig.cls}`}
          role="status"
          aria-label={`${t.elevatorHealth}: ${statusConfig.label}`}
        >
          <StatusIcon className="w-4 h-4" aria-hidden="true" />
          <span>{statusConfig.label}</span>
        </div>

        {/* Moved Deck | Settings pill switcher */}
        <nav
          aria-label="Primary navigation"
          className="inline-flex items-center gap-0.5 p-1 rounded-full border border-border bg-surface-elevated/90"
        >
          <NavLink
            to="/deck"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all min-h-[32px] ${
                isActive
                  ? 'bg-accent-cyan text-text-on-cyan glow-cyan'
                  : 'text-text-secondary hover:text-text-primary hover:bg-[var(--hover-tint)]'
              }`
            }
          >
            <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.navDashboard}</span>
          </NavLink>
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all min-h-[32px] ${
                isActive
                  ? 'bg-accent-cyan text-text-on-cyan glow-cyan'
                  : 'text-text-secondary hover:text-text-primary hover:bg-[var(--hover-tint)]'
              }`
            }
          >
            <Settings className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.navSettings}</span>
          </NavLink>
        </nav>

        {/* Laptop / Mobile screen preview switcher */}
        <ViewportToggle />

        {/* Dark / Light Mode Toggle */}
        <button
          type="button"
          onClick={() => updatePrefs({ theme: theme === 'light' ? 'dark' : 'light' })}
          aria-pressed={theme === 'light'}
          aria-label={theme === 'light' ? t.darkTheme : t.lightTheme}
          title={theme === 'light' ? t.darkTheme : t.lightTheme}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border-strong bg-surface-elevated hover:bg-card-hover text-xs font-bold text-text-primary transition-colors cursor-pointer min-h-[38px] whitespace-nowrap"
        >
          {theme === 'light' ? (
            <Moon className="w-3.5 h-3.5 text-accent-cyan" aria-hidden="true" />
          ) : (
            <Sun className="w-3.5 h-3.5 text-warning" aria-hidden="true" />
          )}
          <span className="hidden lg:inline">
            {theme === 'light' ? t.darkTheme : t.lightTheme}
          </span>
        </button>

        <button
          type="button"
          onClick={() => updatePrefs({ audioGuidance: !audioGuidance })}
          aria-pressed={audioGuidance}
          aria-label={audioGuidance ? t.voiceOff : t.voiceOn}
          title={audioGuidance ? t.voiceOn : t.voiceOff}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer min-h-[38px] whitespace-nowrap ${
            audioGuidance
              ? 'border-accent-cyan/50 bg-accent-cyan/12 text-accent-cyan hover:bg-accent-cyan/20'
              : 'border-border-strong bg-surface-elevated text-text-secondary hover:text-text-primary'
          }`}
        >
          {audioGuidance ? (
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span className="hidden lg:inline">{audioGuidance ? t.voiceOn : t.voiceOff}</span>
        </button>

        {/* Step back outside to the Hall Panel at the current floor */}
        <Link
          to="/"
          onClick={() => setLandingFloorId(elevator.currentFloorId)}
          title={lang === 'ta' ? 'லிப்டிலிருந்து வெளியேறு (ஹால் பேனல்)' : 'Exit to Hall Panel'}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border-strong bg-surface-elevated hover:bg-card-hover text-xs font-bold text-text-primary transition-colors min-h-[38px] whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 text-accent-cyan" aria-hidden="true" />
          <span className="hidden sm:inline">{lang === 'ta' ? 'வெளியேறு' : 'Exit'}</span>
        </Link>

        {/* Keep Emergency reachable on secondary screens (/settings, /overload, etc.) */}
        {!isDashboard &&
          (elevator.safety === 'emergency' ? (
            <Link
              to="/emergency"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-emergency bg-emergency/25 hover:bg-emergency/35 text-emergency font-extrabold text-xs uppercase tracking-wider min-h-[38px] whitespace-nowrap"
            >
              <OctagonAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">
                {lang === 'ta' ? 'அவசரம் செயல்பாட்டில்' : 'Emergency Active'}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setEmergencyDialogOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emergency-btn hover:bg-[#b91c1c] text-white font-extrabold text-xs uppercase tracking-wider min-h-[38px] cursor-pointer whitespace-nowrap"
            >
              <OctagonAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.emergencyBtn}</span>
            </button>
          ))}
      </div>
    </header>
  );
}
