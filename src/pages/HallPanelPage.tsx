import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Minus,
  OctagonAlert,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { FloorSelect } from '../components/FloorSelect';
import { ViewportToggle } from '../components/ViewportToggle';
import { FLOORS, MAX_FLOOR_INDEX, getFloorById, getFloorIndex } from '../engine/floors';
import { getEtaSeconds } from '../engine/simulation';
import { useLiveClock } from '../hooks/useLiveClock';
import { useElevatorStore } from '../store/useElevatorStore';
import type { FloorId } from '../types/lift';
import { getFloorLabel, getTranslations } from '../utils/i18n';

/**
 * Full-bleed luxury lobby Hall Call Station (/).
 * Left: Architectural brushed-titanium elevator doorway with overhead LED lintel
 *       and real sliding doors synchronized to `elevator.doorProgress`.
 * Right: Minimalist wall-mounted glass call station with Landing selector,
 *       live telemetry, illuminated Up/Down hall discs, Voice & EN/TA toggle.
 */
export function HallPanelPage() {
  const elevator = useElevatorStore((s) => s.elevator);
  const prefs = useElevatorStore((s) => s.prefs);
  const landingFloorId = useElevatorStore((s) => s.landingFloorId);
  const hallCallDirection = useElevatorStore((s) => s.hallCallDirection);
  const setLandingFloorId = useElevatorStore((s) => s.setLandingFloorId);
  const callLiftFromHall = useElevatorStore((s) => s.callLiftFromHall);
  const cancelHallCall = useElevatorStore((s) => s.cancelHallCall);
  const updatePrefs = useElevatorStore((s) => s.updatePrefs);
  const t = getTranslations(prefs.language);
  const isTa = prefs.language === 'ta';
  const isMobile = prefs.viewportMode === 'mobile';
  const clock = useLiveClock(prefs.language);
  const navigate = useNavigate();

  const [enteringCabin, setEnteringCabin] = useState(false);

  const isAtLanding =
    elevator.currentFloorId === landingFloorId && elevator.motion === 'idle';
  const landingMeta = getFloorById(landingFloorId);
  const currentMeta = getFloorById(elevator.currentFloorId);
  const distanceFloors = Math.abs(
    getFloorIndex(landingFloorId) - getFloorIndex(elevator.currentFloorId),
  );
  const liveEtaSec =
    getEtaSeconds(elevator) ?? (distanceFloors > 0 ? distanceFloors * 1.2 : null);

  const isTopFloor = landingFloorId === '16';
  const isBottomFloor = landingFloorId === 'B3';
  const blocked = elevator.safety !== 'normal' || elevator.maintenanceMode;

  const doorLeafPct = elevator.doorProgress * 92;
  const positionPct = (elevator.position / MAX_FLOOR_INDEX) * 100;
  const landingPct = (getFloorIndex(landingFloorId) / MAX_FLOOR_INDEX) * 100;

  useEffect(() => {
    if (
      hallCallDirection !== null &&
      isAtLanding &&
      (elevator.door === 'opening' || elevator.door === 'open')
    ) {
      setEnteringCabin(true);
      const timer = globalThis.setTimeout(() => {
        useElevatorStore.setState({ hallCallDirection: null });
        void navigate('/deck');
      }, 1350);
      return () => globalThis.clearTimeout(timer);
    }
    setEnteringCabin(false);
    return undefined;
  }, [elevator.door, hallCallDirection, isAtLanding, navigate]);

  const motionLabel =
    elevator.motion === 'moving_up'
      ? isTa
        ? 'மேலே வருகிறது'
        : 'Ascending'
      : elevator.motion === 'moving_down'
        ? isTa
          ? 'கீழே வருகிறது'
          : 'Descending'
        : isAtLanding && (elevator.door === 'open' || elevator.door === 'opening')
          ? isTa
            ? 'வந்துவிட்டது'
            : 'Arrived'
          : isTa
            ? 'காத்திருப்பில்'
            : 'Standing by';

  const doorLabel =
    elevator.door === 'closed'
      ? t.doorClosed
      : elevator.door === 'opening'
        ? t.doorOpening
        : elevator.door === 'open'
          ? t.doorOpen
          : t.doorClosing;

  const etaDisplay =
    isAtLanding && elevator.door !== 'closed'
      ? isTa
        ? 'தயார்'
        : 'Ready now'
      : liveEtaSec !== null
        ? liveEtaSec <= 0.2
          ? t.arrivingNow
          : `~${Math.max(1, Math.round(liveEtaSec))}s`
        : '—';

  const lanternColor =
    elevator.safety === 'emergency'
      ? 'text-emergency'
      : elevator.safety === 'overload'
        ? 'text-warning'
        : isAtLanding && elevator.door !== 'closed'
          ? 'text-success'
          : elevator.motion !== 'idle'
            ? 'text-accent-cyan'
            : 'text-text-secondary';

  return (
    <div
      className={
        isMobile
          ? 'w-full bg-bg flex flex-col overflow-x-hidden'
          : 'min-h-dvh w-full bg-bg grid grid-cols-1 lg:grid-cols-[58fr_42fr] overflow-x-hidden'
      }
    >
      {/* Ambient edge light blades (laptop view only) */}
      {!isMobile && (
        <div
          className={`hidden md:block fixed inset-y-0 left-0 w-[3px] z-40 pointer-events-none ${
            elevator.safety === 'emergency'
              ? 'bg-emergency'
              : elevator.motion === 'moving_up'
                ? 'edge-rail-up'
                : elevator.motion === 'moving_down'
                  ? 'edge-rail-down'
                  : 'bg-[var(--rail-line)]'
          }`}
          aria-hidden="true"
        />
      )}

      {/* LEFT: Architectural Lobby Elevator Doorway */}
      <section
        className={`relative flex flex-col justify-between bg-[var(--shaft-track)] overflow-hidden ${
          isMobile
            ? 'border-b border-border p-4 min-h-[290px]'
            : 'border-b lg:border-b-0 lg:border-r border-border p-5 sm:p-8 lg:p-10 min-h-[400px] lg:h-dvh'
        }`}
        aria-label={isTa ? 'லிப்ட் கதவு காட்சி' : 'Elevator doorway status'}
      >
        {/* Subtle ceiling downlight wash */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[280px] rounded-full blur-[110px] opacity-60"
          style={{
            background:
              elevator.safety === 'emergency'
                ? 'rgba(239,68,68,0.28)'
                : isAtLanding && elevator.door !== 'closed'
                  ? 'rgba(34,197,94,0.24)'
                  : 'rgba(34,211,238,0.18)',
          }}
          aria-hidden="true"
        />

        {/* Top Lobby Lintel Bar */}
        <div
          className={`relative z-10 flex items-center justify-between gap-2 ${
            isMobile ? 'pb-3' : 'pb-5 gap-4'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`font-extrabold uppercase text-text-secondary truncate ${
                isMobile ? 'text-[10px] tracking-[0.16em]' : 'text-xs tracking-[0.22em]'
              }`}
            >
              {t.buildingLift}
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-warning/15 text-warning border border-warning/35 shrink-0">
              <FlaskConical className="w-2.5 h-2.5" aria-hidden="true" />
              {t.simulationBadge}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ViewportToggle compact={isMobile} />
            <span className="text-[11px] font-bold text-text-secondary tabular-nums">
              {clock.timeText}
            </span>
          </div>
        </div>

        {/* Overhead LED Floor Lintel + Full-Height Sliding Doors */}
        <div
          className={`relative z-10 flex-1 flex flex-col items-center justify-center min-h-0 ${
            isMobile ? 'gap-3' : 'gap-5'
          }`}
        >
          {/* Overhead Transom Display */}
          <div
            className={`w-full max-w-[540px] rounded-2xl border border-border-strong bg-[var(--shaft-bg)] flex items-center justify-between gap-3 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.28)] ${
              isMobile ? 'px-4 py-2.5' : 'px-6 py-4 gap-4'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className={`flex flex-col items-center w-7 shrink-0 ${lanternColor}`} aria-hidden="true">
                {elevator.motion === 'moving_up' ? (
                  <>
                    <ChevronUp className="w-5 h-5 -mb-2.5 led-pulse" strokeWidth={3} />
                    <ChevronUp className="w-5 h-5 opacity-50" strokeWidth={2.5} />
                  </>
                ) : elevator.motion === 'moving_down' ? (
                  <>
                    <ChevronDown className="w-5 h-5 opacity-50 -mb-2.5" strokeWidth={2.5} />
                    <ChevronDown className="w-5 h-5 led-pulse" strokeWidth={3} />
                  </>
                ) : (
                  <Minus className="w-5 h-5" />
                )}
              </div>

              <div className="relative overflow-hidden min-w-[56px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={elevator.currentFloorId}
                    initial={
                      prefs.reducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: elevator.motion === 'moving_down' ? -16 : 16 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefs.reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: elevator.motion === 'moving_down' ? 16 : -16 }
                    }
                    transition={{ duration: prefs.reducedMotion ? 0 : 0.14 }}
                    className={`block font-extrabold leading-none tracking-[-0.05em] tabular-nums ${
                      isMobile ? 'text-4xl' : 'text-5xl sm:text-6xl'
                    } ${lanternColor === 'text-text-secondary' ? 'text-text-primary' : lanternColor}`}
                  >
                    {elevator.currentFloorId}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            <div className="flex flex-col items-end leading-tight min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-secondary">
                {motionLabel}
              </span>
              <span
                className={`font-semibold text-text-primary truncate mt-0.5 ${
                  isMobile ? 'text-xs max-w-[150px]' : 'text-sm max-w-[200px]'
                }`}
              >
                {getFloorLabel(currentMeta, prefs.language)}
              </span>
            </div>
          </div>

          {/* Real Architectural Sliding Doorway + Side Shaft Progress Meter */}
          <div
            className={`flex items-stretch justify-center gap-3 w-full max-w-[540px] ${
              isMobile ? 'h-[190px]' : 'flex-1 min-h-[220px] max-h-[540px] gap-4'
            }`}
          >
            {/* Slim Vertical Lobby Shaft Strip */}
            <div
              className={`relative w-3 rounded-full bg-[var(--shaft-bg)] border border-border overflow-visible shrink-0 ${
                isMobile ? 'block' : 'hidden sm:block'
              }`}
              aria-hidden="true"
            >
              {/* Passenger landing marker */}
              <div
                className="absolute left-1/2 -translate-x-1/2 w-5 h-1 rounded-full bg-warning/80"
                style={{ bottom: `${landingPct}%` }}
              />
              {/* Live lift car marker */}
              <div
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-6 rounded-sm bg-accent-cyan glow-cyan transition-all duration-100"
                style={{ bottom: `${positionPct}%` }}
              />
            </div>

            {/* Brushed Titanium Double Door Frame */}
            <div
              className={`relative flex-1 rounded-t-2xl border-2 border-b-0 bg-[var(--shaft-bg)] overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.35)] ${
                enteringCabin ? 'border-success/70' : 'border-border-strong'
              }`}
              role="img"
              aria-label={`Elevator doors ${doorLabel} at floor ${elevator.currentFloorId}`}
            >
              {/* Illuminated Cabin Interior revealed as doors part */}
              <div
                className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 gap-3"
                style={{
                  background:
                    elevator.safety === 'emergency'
                      ? 'var(--cabin-interior-emergency)'
                      : 'var(--cabin-interior)',
                }}
              >
                <div className="w-44 h-1.5 rounded-full bg-amber-300/65 mb-2" aria-hidden="true" />
                <span className="text-xs font-extrabold uppercase tracking-[0.26em] text-accent-cyan">
                  {t.buildingLift}
                </span>
                <p className="text-2xl sm:text-3xl font-extrabold text-text-primary">
                  {enteringCabin
                    ? isTa
                      ? 'உள்ளே செல்கிறோம்…'
                      : 'Welcome aboard'
                    : getFloorLabel(currentMeta, prefs.language)}
                </p>
                {enteringCabin && (
                  <p className="text-xs font-semibold text-success">
                    {isTa ? 'கேபின் திரை திறக்கிறது…' : 'Opening cabin controls…'}
                  </p>
                )}
              </div>

              {/* Left Sliding Door Leaf */}
              <div
                className="absolute inset-y-0 left-0 w-1/2 brushed-door border-r border-accent-cyan/45 will-change-transform flex items-center justify-end pr-3"
                style={{ transform: `translateX(-${doorLeafPct}%)` }}
                aria-hidden="true"
              >
                <span className="w-[2px] h-28 rounded-full bg-[var(--door-handle)]" />
              </div>

              {/* Right Sliding Door Leaf */}
              <div
                className="absolute inset-y-0 right-0 w-1/2 brushed-door border-l border-accent-cyan/45 will-change-transform flex items-center justify-start pl-3"
                style={{ transform: `translateX(${doorLeafPct}%)` }}
                aria-hidden="true"
              >
                <span className="w-[2px] h-28 rounded-full bg-[var(--door-handle)]" />
              </div>

              {/* Crisp center seam light when closed */}
              {elevator.doorProgress < 0.05 && (
                <div
                  className={`absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1.5px] pointer-events-none ${
                    elevator.motion !== 'idle' ? 'bg-accent-cyan/60' : 'bg-[var(--rail-line)]'
                  }`}
                  aria-hidden="true"
                />
              )}

              {/* Metallic Floor Sill Track */}
              <div
                className="absolute inset-x-0 bottom-0 h-2.5 border-t border-border-strong pointer-events-none"
                style={{ background: 'var(--sill-gradient)' }}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Bottom Subtle Door Floor Reflection Bar */}
        <div className="relative z-10 flex items-center pt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-text-secondary">
          <span>
            {t.doorStatus}: <strong className="text-text-primary">{doorLabel}</strong>
          </span>
        </div>
      </section>

      {/* RIGHT: Sculptural Wall-Mounted Glass Hall Call Station */}
      <section
        className={`flex flex-col justify-between bg-bg ${
          isMobile ? 'gap-5 p-4' : 'gap-6 p-6 sm:p-10 lg:p-12 lg:h-dvh'
        }`}
      >
        {/* Clean Brand Header (no crowding!) */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-accent-cyan text-text-on-cyan flex items-center justify-center glow-cyan shrink-0">
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m7 10 5-5 5 5" />
              <path d="m7 14 5 5 5-5" />
            </svg>
          </div>
          <div className="leading-tight">
            <span className="block text-xl font-extrabold tracking-[0.18em] text-text-primary">
              ELEVATE X
            </span>
            <span className="block text-[11px] font-bold uppercase tracking-[0.22em] text-accent-cyan mt-0.5">
              {isTa ? 'ஹால் அழைப்பு நிலையம்' : 'Hall Call Station'}
            </span>
          </div>
        </div>

        {/* Middle Control Stack */}
        <div className="flex flex-col gap-7 my-auto max-w-[440px] w-full mx-auto lg:mx-0">
          {/* Full-width Custom Architectural Landing Selector */}
          <div className="flex flex-col gap-2">
            <label
              id="hall-landing-label"
              htmlFor="hall-landing-select"
              className="text-[11px] font-bold uppercase tracking-[0.2em] text-text-secondary"
            >
              {isTa ? 'நீங்கள் நிற்கும் தளம்' : 'Your Floor (Landing)'}
            </label>
            <FloorSelect
              id="hall-landing-select"
              labelledBy="hall-landing-label"
              floors={FLOORS}
              value={landingFloorId}
              currentFloorId={elevator.currentFloorId}
              language={prefs.language}
              disabled={hallCallDirection !== null}
              onChange={(nextFloorId: FloorId) => setLandingFloorId(nextFloorId)}
            />
          </div>

          {/* Clean Borderless Telemetry Pair */}
          <div className="grid grid-cols-2 gap-6 py-4 border-y border-border">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-text-secondary">
                {t.currentFloor}
              </span>
              <span className="text-4xl font-extrabold text-text-primary tabular-nums leading-none mt-1">
                {elevator.currentFloorId}
              </span>
              <span className="text-xs text-text-secondary truncate mt-1">
                {isTa ? `இலக்கு: ${landingMeta.id}` : `At ${landingMeta.id}`}
              </span>
            </div>

            <div className="flex flex-col gap-1 pl-6 border-l border-border">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-text-secondary">
                {isTa ? 'வருகிற நேரம்' : 'Est. Arrival'}
              </span>
              <span className="text-4xl font-extrabold text-accent-cyan tabular-nums leading-none mt-1">
                {etaDisplay}
              </span>
              <span className="text-xs text-text-secondary mt-1">{motionLabel}</span>
            </div>
          </div>

          {/* Active Safety Alerts */}
          {elevator.safety === 'emergency' && (
            <Link
              to="/emergency"
              className="px-4 py-3 rounded-2xl bg-emergency/20 border border-emergency text-emergency text-xs font-bold flex items-center justify-center gap-2"
            >
              <OctagonAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isTa ? 'அவசர நிலை செயல்பாட்டில் — விவரம்' : 'Emergency active — view status'}
              </span>
            </Link>
          )}
          {elevator.maintenanceMode && (
            <div className="px-4 py-3 rounded-2xl bg-warning/15 border border-warning/50 text-warning text-xs font-bold flex items-center justify-center gap-2">
              <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.maintenanceDisabledReason}</span>
            </div>
          )}

          {/* Sculptural Illuminated Hall Call Plates */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-extrabold text-text-primary tracking-tight">
                {isTa ? 'லிப்டை அழை' : 'Call Lift'}
              </h1>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-text-secondary">
                {hallCallDirection
                  ? isTa
                    ? 'ரத்து செய்ய மீண்டும் தட்டவும்'
                    : 'Tap again to cancel'
                  : isTa
                    ? 'திசை தேர்வு'
                    : 'Choose direction'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                disabled={
                  isTopFloor ||
                  blocked ||
                  (hallCallDirection !== null && hallCallDirection !== 'up')
                }
                onClick={() =>
                  hallCallDirection === 'up' ? cancelHallCall() : callLiftFromHall('up')
                }
                className={`group rounded-3xl border-2 p-4 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  isMobile ? 'min-h-[116px]' : 'min-h-[144px] p-5 gap-2.5'
                } ${
                  hallCallDirection === 'up'
                    ? 'keycap-active border-accent-cyan text-text-on-cyan'
                    : 'keycap border-border-strong hover:border-accent-cyan text-text-primary active:scale-[0.97]'
                }`}
              >
                <span
                  className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all ${
                    hallCallDirection === 'up'
                      ? 'border-text-on-cyan/40 bg-black/15'
                      : 'border-accent-cyan/45 bg-accent-cyan/10 group-hover:bg-accent-cyan/20'
                  }`}
                >
                  <ArrowUp
                    className={`w-7 h-7 ${
                      hallCallDirection === 'up'
                        ? 'text-text-on-cyan animate-bounce'
                        : 'text-accent-cyan'
                    }`}
                    strokeWidth={2.8}
                    aria-hidden="true"
                  />
                </span>
                <span className="text-lg font-extrabold leading-none">
                  {isTa ? 'மேலே' : 'Up'}
                </span>
              </button>

              <button
                type="button"
                disabled={
                  isBottomFloor ||
                  blocked ||
                  (hallCallDirection !== null && hallCallDirection !== 'down')
                }
                onClick={() =>
                  hallCallDirection === 'down' ? cancelHallCall() : callLiftFromHall('down')
                }
                className={`group rounded-3xl border-2 p-4 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  isMobile ? 'min-h-[116px]' : 'min-h-[144px] p-5 gap-2.5'
                } ${
                  hallCallDirection === 'down'
                    ? 'keycap-active border-accent-cyan text-text-on-cyan'
                    : 'keycap border-border-strong hover:border-accent-cyan text-text-primary active:scale-[0.97]'
                }`}
              >
                <span
                  className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all ${
                    hallCallDirection === 'down'
                      ? 'border-text-on-cyan/40 bg-black/15'
                      : 'border-accent-cyan/45 bg-accent-cyan/10 group-hover:bg-accent-cyan/20'
                  }`}
                >
                  <ArrowDown
                    className={`w-7 h-7 ${
                      hallCallDirection === 'down'
                        ? 'text-text-on-cyan animate-bounce'
                        : 'text-accent-cyan'
                    }`}
                    strokeWidth={2.8}
                    aria-hidden="true"
                  />
                </span>
                <span className="text-lg font-extrabold leading-none">
                  {isTa ? 'கீழே' : 'Down'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Clean Minimal Footer (NO Settings outside, per request!) */}
        <footer className="flex items-center justify-between gap-3 pt-4 border-t border-border">
          <button
            type="button"
            onClick={() => updatePrefs({ audioGuidance: !prefs.audioGuidance })}
            aria-pressed={prefs.audioGuidance}
            className={`inline-flex items-center gap-2 text-xs font-bold cursor-pointer ${
              prefs.audioGuidance ? 'text-accent-cyan' : 'text-text-secondary'
            }`}
          >
            {prefs.audioGuidance ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {prefs.audioGuidance
                ? isTa
                  ? 'குரல் ON'
                  : 'Voice on'
                : isTa
                  ? 'குரல் OFF'
                  : 'Voice off'}
            </span>
          </button>

          <div className="flex items-center gap-3">
            <div className="flex items-center p-0.5 rounded-lg border border-border bg-surface">
              <button
                type="button"
                aria-pressed={prefs.language === 'en'}
                onClick={() => updatePrefs({ language: 'en', voiceLanguage: 'en' })}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer ${
                  prefs.language === 'en'
                    ? 'bg-accent-cyan text-text-on-cyan'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed={prefs.language === 'ta'}
                onClick={() => updatePrefs({ language: 'ta', voiceLanguage: 'ta' })}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer ${
                  prefs.language === 'ta'
                    ? 'bg-accent-cyan text-text-on-cyan'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                தமிழ்
              </button>
            </div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-text-secondary hidden sm:inline">
              TOWER A
            </span>
          </div>
        </footer>
      </section>
    </div>
  );
}
