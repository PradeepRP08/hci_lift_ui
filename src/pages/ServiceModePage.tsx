import { useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowLeft,
  ArrowLeftToLine,
  ArrowRightFromLine,
  CheckCircle2,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { FLOORS } from '../engine/floors';
import { useElevatorStore } from '../store/useElevatorStore';
import type { FloorId } from '../types/lift';
import { getFloorLabel, getTranslations } from '../utils/i18n';

export function ServiceModePage() {
  const elevator = useElevatorStore((s) => s.elevator);
  const serviceUnlocked = useElevatorStore((s) => s.serviceUnlocked);
  const lockService = useElevatorStore((s) => s.lockService);
  const setServicePinDialogOpen = useElevatorStore((s) => s.setServicePinDialogOpen);
  const updateServicePin = useElevatorStore((s) => s.updateServicePin);
  const dispatch = useElevatorStore((s) => s.dispatch);
  const lang = useElevatorStore((s) => s.prefs.language);
  const isMobile = useElevatorStore((s) => s.prefs.viewportMode === 'mobile');
  const t = getTranslations(lang);
  const isTa = lang === 'ta';

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMsg, setPinMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!serviceUnlocked) {
    return (
      <div className="panel-surface p-10 flex flex-col items-center justify-center text-center gap-4 min-h-[420px]">
        <div className="w-16 h-16 rounded-2xl bg-warning/15 border-2 border-warning/60 flex items-center justify-center text-warning">
          <Lock className="w-8 h-8" aria-hidden="true" />
        </div>
        <h1 className="text-2xl lg:text-3xl font-extrabold text-text-primary">
          {isTa ? 'சேவை முறை பூட்டப்பட்டுள்ளது' : 'Service Mode Locked'}
        </h1>
        <p className="text-sm text-text-secondary max-w-md">
          {isTa
            ? 'பராமரிப்பு கட்டுப்பாடுகளை அணுக 6 இலக்க தொழில்நுட்ப PIN-ஐ உள்ளிடவும்.'
            : 'Enter the 6-digit technician PIN to access maintenance & diagnostic controls.'}
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <button
            type="button"
            onClick={() => setServicePinDialogOpen(true)}
            className="min-h-[54px] px-6 rounded-xl bg-warning text-[#040914] font-extrabold cursor-pointer inline-flex items-center gap-2"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            {isTa ? 'PIN உள்ளிடவும்' : 'Enter PIN'}
          </button>
          <Link
            to="/deck"
            className="min-h-[54px] px-6 rounded-xl border border-border-strong bg-card hover:bg-card-hover text-text-primary font-semibold inline-flex items-center"
          >
            {t.returnDashboard}
          </Link>
        </div>
      </div>
    );
  }

  const canJump = elevator.motion === 'idle' && elevator.safety !== 'emergency';

  const handlePinSave = () => {
    if (!/^\d{6}$/.test(newPin)) {
      setPinMsg({
        ok: false,
        text: isTa ? 'புதிய PIN 6 இலக்க எண்ணாக இருக்க வேண்டும்.' : 'New PIN must be exactly 6 digits.',
      });
      return;
    }
    if (newPin !== confirmPin) {
      setPinMsg({
        ok: false,
        text: isTa ? 'PIN பொருந்தவில்லை.' : 'PINs do not match.',
      });
      return;
    }
    updateServicePin(newPin);
    setNewPin('');
    setConfirmPin('');
    setPinMsg({
      ok: true,
      text: isTa ? 'சேவை PIN மாற்றப்பட்டது.' : 'Service PIN updated successfully.',
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="panel-surface p-5 border-2 border-warning/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-warning/15 border border-warning flex items-center justify-center text-warning shrink-0">
            <Wrench className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-text-primary">
              {isTa ? 'தொழில்நுட்ப சேவை முறை' : 'Technician Service Mode'}
            </h1>
            <p className="text-xs text-warning font-semibold">
              {isTa ? 'PIN மூலம் திறக்கப்பட்டது · சிமுலேஷன்' : 'Unlocked via PIN · Simulation Controls'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={lockService}
            className="min-h-[46px] px-4 rounded-xl border border-warning/60 bg-warning/15 hover:bg-warning/25 text-warning font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            {isTa ? 'பூட்டி வெளியேறு' : 'Lock & Exit'}
          </button>
          <Link
            to="/deck"
            className="min-h-[46px] px-4 rounded-xl border border-border-strong bg-card hover:bg-card-hover text-text-primary font-semibold text-sm inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {t.returnDashboard}
          </Link>
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-4 ${isMobile ? '' : 'lg:grid-cols-2'}`}>
        {/* Maintenance lock toggle & manual diagnostics */}
        <section className="panel-surface p-5 flex flex-col gap-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-text-secondary">
            {isTa ? 'பராமரிப்பு கட்டுப்பாடு' : 'Maintenance Lockout'}
          </h2>

          <button
            type="button"
            role="switch"
            aria-checked={elevator.maintenanceMode}
            onClick={() =>
              dispatch({ type: 'SET_MAINTENANCE', enabled: !elevator.maintenanceMode })
            }
            className={`min-h-[68px] px-4 rounded-xl border-2 flex items-center justify-between text-base font-bold cursor-pointer ${
              elevator.maintenanceMode
                ? 'bg-warning/20 border-warning text-warning'
                : 'bg-card hover:bg-card-hover border-border-strong text-text-primary'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Wrench className="w-5 h-5" aria-hidden="true" />
              {t.systemMaintenance}
            </span>
            <span>{elevator.maintenanceMode ? 'ACTIVE' : 'OFF'}</span>
          </button>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="service-jump-floor"
              className="text-xs font-bold uppercase tracking-wider text-text-secondary"
            >
              {isTa ? 'தளத்திற்குத் தாவு (நிற்கும் போது)' : 'Test Floor Positioning (idle only)'}
            </label>
            <select
              id="service-jump-floor"
              disabled={!canJump}
              value={elevator.currentFloorId}
              onChange={(e) =>
                dispatch({ type: 'JUMP_TO_FLOOR', floorId: e.target.value as FloorId })
              }
              className="min-h-[48px] px-3 rounded-xl border border-border-strong bg-bg text-text-primary text-sm font-semibold disabled:opacity-45"
            >
              {FLOORS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.id} — {getFloorLabel(f, lang)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={elevator.motion !== 'idle'}
              onClick={() => dispatch({ type: 'DOOR_OPEN' })}
              className="min-h-[52px] rounded-xl border border-border-strong bg-card hover:bg-card-hover text-text-primary font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
            >
              <ArrowRightFromLine className="w-4 h-4 text-accent-cyan" aria-hidden="true" />
              {t.doorOpenBtn}
            </button>
            <button
              type="button"
              disabled={elevator.motion !== 'idle' || elevator.safety !== 'normal'}
              onClick={() => dispatch({ type: 'DOOR_CLOSE' })}
              className="min-h-[52px] rounded-xl border border-border-strong bg-card hover:bg-card-hover text-text-primary font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
            >
              <ArrowLeftToLine className="w-4 h-4 text-accent-cyan" aria-hidden="true" />
              {t.doorCloseBtn}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-border">
            {elevator.safety === 'emergency' && (
              <button
                type="button"
                onClick={() => dispatch({ type: 'DEACTIVATE_EMERGENCY' })}
                className="min-h-[50px] rounded-xl bg-accent-cyan text-text-on-cyan font-extrabold text-sm cursor-pointer"
              >
                {isTa ? 'அவசரம் நிறுத்து' : 'Deactivate Emergency'}
              </button>
            )}
            <button
              type="button"
              onClick={() => dispatch({ type: 'RESET_SIMULATION' })}
              className={`min-h-[50px] rounded-xl border border-accent-cyan/50 bg-accent-cyan/10 hover:bg-accent-cyan/20 text-accent-cyan font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
                elevator.safety === 'emergency' ? '' : 'col-span-2'
              }`}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              {t.resetSimulation}
            </button>
          </div>
        </section>

        {/* Change 6-digit PIN */}
        <section className="panel-surface p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-accent-cyan" aria-hidden="true" />
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-text-secondary">
              {isTa ? 'சேவை PIN மாற்று' : 'Change Service PIN'}
            </h2>
          </div>

          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-secondary">
              {isTa ? 'புதிய 6 இலக்க PIN' : 'New 6-digit PIN'}
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                className="min-h-[48px] px-3 rounded-xl border border-border-strong bg-bg text-text-primary text-lg font-bold tracking-[0.3em] tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-text-secondary">
              {isTa ? 'PIN உறுதிப்படுத்து' : 'Confirm New PIN'}
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                className="min-h-[48px] px-3 rounded-xl border border-border-strong bg-bg text-text-primary text-lg font-bold tracking-[0.3em] tabular-nums"
              />
            </label>

            {pinMsg && (
              <p
                className={`text-xs font-semibold flex items-center gap-1.5 ${
                  pinMsg.ok ? 'text-success' : 'text-emergency'
                }`}
                role="status"
              >
                {pinMsg.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                {pinMsg.text}
              </p>
            )}

            <button
              type="button"
              onClick={handlePinSave}
              className="min-h-[50px] rounded-xl bg-accent-cyan text-text-on-cyan font-extrabold text-sm cursor-pointer"
            >
              {isTa ? 'புதிய PIN சேமி' : 'Save New PIN'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
