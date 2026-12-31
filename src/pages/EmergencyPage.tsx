import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  CheckCircle2,
  FlaskConical,
  OctagonAlert,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { ELEVATOR_CONFIG } from '../engine/config';
import { useElevatorStore } from '../store/useElevatorStore';
import { getTranslations } from '../utils/i18n';

type SosCallState = 'idle' | 'calling' | 'connected';

export function EmergencyPage() {
  const elevator = useElevatorStore((s) => s.elevator);
  const lang = useElevatorStore((s) => s.prefs.language);
  const isMobile = useElevatorStore((s) => s.prefs.viewportMode === 'mobile');
  const dispatch = useElevatorStore((s) => s.dispatch);
  const setEmergencyDialogOpen = useElevatorStore((s) => s.setEmergencyDialogOpen);
  const t = getTranslations(lang);
  const isTa = lang === 'ta';

  const isEmergencyActive = elevator.safety === 'emergency';
  const isOnline = elevator.connectivity === 'online';

  const [callState, setCallState] = useState<SosCallState>('idle');
  const [callSeconds, setCallSeconds] = useState(0);

  useEffect(() => {
    if (callState === 'idle') {
      setCallSeconds(0);
      return;
    }
    if (callState === 'calling') {
      const connectTimer = globalThis.setTimeout(() => {
        setCallState('connected');
      }, 1800);
      return () => globalThis.clearTimeout(connectTimer);
    }
    const tick = globalThis.setInterval(() => {
      setCallSeconds((s) => s + 1);
    }, 1000);
    return () => globalThis.clearInterval(tick);
  }, [callState]);

  const formattedDuration = `${String(Math.floor(callSeconds / 60)).padStart(2, '0')}:${String(
    callSeconds % 60,
  ).padStart(2, '0')}`;

  return (
    <div className="flex flex-col gap-4">
      <div
        className={`panel-surface p-6 border-2 ${
          isEmergencyActive ? 'border-emergency glow-emergency emergency-border-pulse' : 'border-border'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-emergency/20 border-2 border-emergency flex items-center justify-center text-emergency shrink-0">
              <OctagonAlert className="w-9 h-9" aria-hidden="true" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-warning/15 text-warning border border-warning/40 mb-2">
                <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                {t.simulationBadge} —{' '}
                {isTa ? 'உண்மையான அவசர அழைப்பு இல்லை' : 'No real emergency call placed'}
              </span>
              <h1 className="text-2xl lg:text-4xl font-extrabold text-text-primary">
                {t.emergencyInstructionsTitle}
              </h1>
              <p className="text-sm text-text-secondary mt-1">
                {t.buildingLift} · {t.currentFloor}:{' '}
                <strong className="text-text-primary tabular-nums">{elevator.currentFloorId}</strong> ·{' '}
                {t.doorStatus}: <strong className="text-text-primary">{elevator.door}</strong>
              </p>
            </div>
          </div>

          {!isEmergencyActive && (
            <button
              type="button"
              onClick={() => setEmergencyDialogOpen(true)}
              className="min-h-[56px] px-5 rounded-xl bg-emergency-btn hover:bg-[#b91c1c] text-white font-bold cursor-pointer inline-flex items-center gap-2"
            >
              <OctagonAlert className="w-5 h-5" aria-hidden="true" />
              {t.emergencyConfirmAction}
            </button>
          )}
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-4 ${isMobile ? '' : 'lg:grid-cols-2'}`}>
        <section className="panel-surface p-5 flex flex-col gap-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-text-secondary">
            {t.simulatedCallStatus}
          </h2>

          {/* Simulated SOS Number Card */}
          <div className="panel-card p-4 border-emergency/40 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                    callState === 'connected'
                      ? 'bg-success/20 border-success text-success'
                      : callState === 'calling'
                        ? 'bg-warning/20 border-warning text-warning animate-pulse'
                        : 'bg-emergency/15 border-emergency/60 text-emergency'
                  }`}
                >
                  <PhoneCall className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                    {isTa ? 'SOS கட்டுப்பாட்டு அறை (மாதிரி எண்)' : 'SOS Control Desk (Demo Number)'}
                  </p>
                  <p className="text-2xl font-extrabold text-text-primary tabular-nums tracking-wide">
                    {ELEVATOR_CONFIG.sosDemoNumber}
                  </p>
                  <p className="text-xs text-text-secondary tabular-nums">
                    {ELEVATOR_CONFIG.sosDemoExtension} · {elevator.buildingId} · {elevator.liftId}
                  </p>
                </div>
              </div>

              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-warning/15 text-warning border border-warning/40">
                {t.simulationBadge}
              </span>
            </div>

            {callState === 'idle' ? (
              <button
                type="button"
                onClick={() => setCallState('calling')}
                className="min-h-[52px] rounded-xl bg-emergency-btn hover:bg-[#b91c1c] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <PhoneCall className="w-4 h-4" aria-hidden="true" />
                {isTa ? 'SOS அழைப்பு (சிமுலேஷன்)' : 'Call SOS Desk (Sim)'}
              </button>
            ) : (
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-border">
                <div className="text-sm font-bold tabular-nums">
                  {callState === 'calling' ? (
                    <span className="text-warning">
                      {isTa ? 'இணைக்கப்படுகிறது… (சிமுலேஷன்)' : 'Dialing demo desk… (Sim)'}
                    </span>
                  ) : (
                    <span className="text-success">
                      {isTa ? 'இணைந்தது (டெமோ)' : 'Connected (Demo)'} · {formattedDuration}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setCallState('idle')}
                  className="min-h-[42px] px-4 rounded-xl border border-emergency bg-emergency/20 hover:bg-emergency/30 text-emergency font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4" aria-hidden="true" />
                  {isTa ? 'துண்டி' : 'End Call'}
                </button>
              </div>
            )}
          </div>

          <div className="panel-card p-4 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary">
              {isOnline ? (
                <Wifi className="w-5 h-5 text-success" aria-hidden="true" />
              ) : (
                <WifiOff className="w-5 h-5 text-warning" aria-hidden="true" />
              )}
              {t.connectionStatus}
            </span>
            <span className={`font-bold text-sm ${isOnline ? 'text-success' : 'text-warning'}`}>
              {isOnline ? t.online : t.offline}
            </span>
          </div>

          <div className="panel-card p-4 text-xs text-text-secondary leading-relaxed">
            <p className="font-semibold text-text-primary mb-1">
              {isTa ? 'முக்கிய அறிவிப்பு' : 'Important Notice'}
            </p>
            {isTa
              ? 'இது ஒரு முன்பக்க HCI சிமுலேஷன் மட்டுமே. காட்டப்பட்டுள்ள எண் ஒரு மாதிரி எண் — உண்மையான தொலைபேசி அல்லது அவசர அழைப்பு செய்யப்படாது.'
              : 'This is a frontend simulation. The number above is a demo placeholder — no real phone call or emergency dispatch occurs.'}
          </div>
        </section>

        <section className="panel-surface p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-text-secondary">
              {isTa ? 'பயணிகளுக்கான அறிவுறுத்தல்கள்' : 'Passenger Instructions'}
            </h2>
            <ol className="space-y-3 text-sm text-text-primary">
              <li className="panel-card p-3 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-accent-cyan shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {isTa
                    ? 'அமைதியாக இருங்கள். லிப்ட் அருகிலுள்ள தளத்தில் பாதுகாப்பாக நிற்கும்.'
                    : 'Stay calm. The cabin stops automatically at the nearest floor ahead.'}
                </span>
              </li>
              <li className="panel-card p-3 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-accent-cyan shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {isTa
                    ? 'நின்றவுடன் கதவுகள் திறந்து பாதுகாப்பான வெளியேற்றத்திற்குத் திறந்தே இருக்கும்.'
                    : 'Once stopped, the doors open and stay held open for safe exit.'}
                </span>
              </li>
              <li className="panel-card p-3 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-accent-cyan shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {isTa
                    ? 'கதவுகளை வலுக்கட்டாயமாகத் திறக்க வேண்டாம். கீழே உள்ள நிறுத்து பொத்தானால் அவசர நிலையை நீக்கலாம்.'
                    : 'Do not attempt to force the doors. Use Deactivate Emergency below to return to normal operation.'}
                </span>
              </li>
            </ol>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {isEmergencyActive && (
              <button
                type="button"
                onClick={() => {
                  setCallState('idle');
                  dispatch({ type: 'DEACTIVATE_EMERGENCY' });
                }}
                className="min-h-[64px] rounded-xl border-2 border-success bg-success text-[#040914] font-extrabold text-base cursor-pointer inline-flex items-center justify-center gap-2 sm:col-span-2"
              >
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span>{isTa ? 'அவசர நிலையை நிறுத்து' : 'Deactivate Emergency'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setCallState('idle');
                dispatch({ type: 'RESET_SIMULATION' });
              }}
              className="min-h-[60px] rounded-xl border-2 border-accent-cyan bg-accent-cyan/15 hover:bg-accent-cyan/25 text-accent-cyan font-bold text-base cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>{t.resetSimulation}</span>
            </button>

            <Link
              to="/deck"
              className="min-h-[60px] rounded-xl border-2 border-border-strong bg-card hover:bg-card-hover text-text-primary font-semibold text-base inline-flex items-center justify-center"
            >
              {t.returnDashboard}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
