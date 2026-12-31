import { Link } from 'react-router';
import { AlertTriangle, CheckCircle2, Minus, Plus, Users } from 'lucide-react';
import { getExcessPassengers, getOccupancyPercent } from '../engine/simulation';
import { useElevatorStore } from '../store/useElevatorStore';
import { getTranslations } from '../utils/i18n';

export function OverloadPage() {
  const elevator = useElevatorStore((s) => s.elevator);
  const lang = useElevatorStore((s) => s.prefs.language);
  const isMobile = useElevatorStore((s) => s.prefs.viewportMode === 'mobile');
  const dispatch = useElevatorStore((s) => s.dispatch);
  const t = getTranslations(lang);
  const isTa = lang === 'ta';

  const excess = getExcessPassengers(elevator);
  const pct = getOccupancyPercent(elevator);
  const isOverload = elevator.safety === 'overload';

  return (
    <div className="flex flex-col gap-4">
      <div
        className={`panel-surface p-6 border-2 ${
          isOverload ? 'border-warning glow-warning' : 'border-success/50'
        }`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${
              isOverload
                ? 'bg-warning/20 border-2 border-warning text-warning'
                : 'bg-success/20 border-2 border-success text-success'
            }`}
          >
            {isOverload ? (
              <AlertTriangle className="w-9 h-9" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
            )}
          </div>
          <div>
            <h1 className="text-2xl lg:text-4xl font-extrabold text-text-primary">
              {isOverload
                ? isTa
                  ? 'கேபின் அதிக சுமை எச்சரிக்கை'
                  : 'Cabin Overload Warning'
                : isTa
                  ? 'பயணிகள் சுமை சாதாரணம்'
                  : 'Capacity Normal'}
            </h1>
            <p className="text-base text-text-secondary mt-1">
              {isOverload
                ? `${t.stepOutPrefix} ${excess} ${t.stepOutSuffix}`
                : isTa
                  ? 'பயணிகள் எண்ணிக்கை 13-க்குள் உள்ளது. கதவுகள் தானாக மூடப்படும்.'
                  : 'Passenger load is within the safe 13-passenger limit. Doors will close automatically after dwell.'}
            </p>
          </div>
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-4 tabular-nums ${isMobile ? '' : 'md:grid-cols-3'}`}>
        <div className="panel-surface p-5">
          <p className="text-xs uppercase tracking-wider text-text-secondary font-semibold">
            {isTa ? 'தற்போதைய சுமை' : 'Current Load'}
          </p>
          <p className={`text-5xl font-extrabold mt-1 ${isOverload ? 'text-warning' : 'text-text-primary'}`}>
            {elevator.passengers}
          </p>
        </div>
        <div className="panel-surface p-5">
          <p className="text-xs uppercase tracking-wider text-text-secondary font-semibold">
            {isTa ? 'அதிகபட்ச கொள்ளளவு' : 'Maximum Capacity'}
          </p>
          <p className="text-5xl font-extrabold mt-1 text-text-primary">
            {elevator.maxPassengers}
          </p>
        </div>
        <div className="panel-surface p-5">
          <p className="text-xs uppercase tracking-wider text-text-secondary font-semibold">
            {isOverload
              ? isTa
                ? 'வெளியேற வேண்டியவர்'
                : 'Need to Step Out'
              : isTa
                ? 'பயன்பாடு'
                : 'Utilization'}
          </p>
          <p className={`text-5xl font-extrabold mt-1 ${isOverload ? 'text-warning' : 'text-success'}`}>
            {isOverload ? excess : `${pct}%`}
          </p>
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-4 ${isMobile ? '' : 'lg:grid-cols-2'}`}>
        <section className="panel-surface p-5 flex flex-col gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-text-secondary">
            {isTa ? 'திருத்த நடவடிக்கைகள்' : 'Corrective Steps'}
          </h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-text-primary leading-relaxed">
            <li>
              {isTa
                ? 'பயணிகள் 13-க்கு மேல் இருக்கும்போது கதவுகள் பாதுகாப்பாக திறந்திருக்கும்.'
                : 'Doors remain held open safely while passenger count exceeds 13.'}
            </li>
            <li>
              {isTa
                ? `${Math.max(1, excess)} பயணி(கள்) வெளியேறி அடுத்த லிப்டை பயன்படுத்தவும்.`
                : `Ask ${Math.max(1, excess)} passenger(s) to step out and take the next lift.`}
            </li>
            <li>
              {isTa
                ? 'எண்ணிக்கை 13 அல்லது அதற்குக் குறைந்தவுடன் எச்சரிக்கை தானாக நீங்கும்.'
                : 'As soon as count returns to 13 or fewer, overload clears automatically.'}
            </li>
            <li>
              {isTa
                ? 'பாதுகாப்பான எடை வரை பயணம் மற்றும் கதவு மூடுதல் தடுக்கப்படும்.'
                : 'Movement and door close remain blocked until weight limit is respected.'}
            </li>
          </ol>
        </section>

        <section className="panel-surface p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-text-secondary flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-accent-cyan" aria-hidden="true" />
              {isTa ? 'பயணிகள் எண்ணிக்கை மாற்றி' : 'Simulation Passenger Adjuster'}
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => dispatch({ type: 'ADJUST_PASSENGERS', delta: -1 })}
                className="min-h-[64px] rounded-xl border-2 border-border-strong bg-card hover:bg-card-hover text-text-primary font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Minus className="w-5 h-5" aria-hidden="true" />1
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'ADJUST_PASSENGERS', delta: 1 })}
                className="min-h-[64px] rounded-xl border-2 border-border-strong bg-card hover:bg-card-hover text-text-primary font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-5 h-5" aria-hidden="true" />1
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'SET_PASSENGERS', count: 13 })}
                className="min-h-[64px] rounded-xl border-2 border-success bg-success/15 hover:bg-success/25 text-success font-bold text-sm cursor-pointer"
              >
                {isTa ? 'சரி செய் (13)' : 'Clear (13)'}
              </button>
            </div>
          </div>

          <Link
            to="/deck"
            className="min-h-[56px] rounded-xl bg-accent-cyan text-text-on-cyan font-bold inline-flex items-center justify-center"
          >
            {t.returnDashboard}
          </Link>
        </section>
      </div>
    </div>
  );
}
