import { Link } from 'react-router';
import {
  ArrowLeft,
  Contrast,
  Globe,
  History,
  Lock,
  Mic,
  Monitor,
  Play,
  Repeat2,
  RotateCcw,
  Smartphone,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useElevatorStore } from '../store/useElevatorStore';
import type { LanguageCode, VoiceGender } from '../types/lift';
import { getTranslations } from '../utils/i18n';
import { getDefaultPreferences } from '../utils/storage';

export function SettingsPage() {
  const prefs = useElevatorStore((s) => s.prefs);
  const updatePrefs = useElevatorStore((s) => s.updatePrefs);
  const previewVoice = useElevatorStore((s) => s.previewVoice);
  const repeatLastAnnouncement = useElevatorStore((s) => s.repeatLastAnnouncement);
  const setHistoryDrawerOpen = useElevatorStore((s) => s.setHistoryDrawerOpen);
  const setServicePinDialogOpen = useElevatorStore((s) => s.setServicePinDialogOpen);
  const serviceUnlocked = useElevatorStore((s) => s.serviceUnlocked);
  const maintenanceMode = useElevatorStore((s) => s.elevator.maintenanceMode);
  const historyCount = useElevatorStore((s) => s.announcementHistory.length);
  const t = getTranslations(prefs.language);
  const isTa = prefs.language === 'ta';
  const isMobile = prefs.viewportMode === 'mobile';

  const languages: readonly { code: LanguageCode; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'ta', label: 'தமிழ் (Tamil)' },
  ];

  const genders: readonly { code: VoiceGender; label: string }[] = [
    { code: 'female', label: t.voiceFemale },
    { code: 'male', label: t.voiceMale },
    { code: 'neutral', label: t.voiceNeutral },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">{t.settingsTitle}</h1>
          <p className="text-sm text-text-secondary">{t.settingsSubtitle}</p>
        </div>
        <Link
          to="/deck"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border-strong bg-card hover:bg-card-hover text-sm font-semibold text-text-primary min-h-[48px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t.returnDashboard}
        </Link>
      </div>

      {/* Voice Announcement Settings */}
      <section className="panel-surface p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-accent-cyan" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-text-primary">
                {isTa ? 'மேம்பட்ட குரல் அறிவிப்பு அமைப்பு' : 'Advanced Voice Announcement System'}
              </h2>
              <p className="text-xs text-text-secondary">
                {isTa
                  ? 'தளம், கடப்பு, வருகை, கதவுகள், அதிக சுமை & அவசர அறிவிப்புகள்'
                  : 'Automatic floor, passing, arrival, door, overload & emergency speech'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={prefs.audioGuidance}
              onClick={() => updatePrefs({ audioGuidance: !prefs.audioGuidance })}
              className={`px-4 py-2 rounded-xl border text-xs font-bold min-h-[44px] cursor-pointer ${
                prefs.audioGuidance
                  ? 'bg-accent-cyan text-text-on-cyan border-accent-cyan glow-cyan'
                  : 'bg-card text-text-secondary border-border-strong'
              }`}
            >
              {prefs.audioGuidance ? t.voiceOn : t.voiceOff}
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={prefs.autoAnnouncements}
              onClick={() => updatePrefs({ autoAnnouncements: !prefs.autoAnnouncements })}
              className={`px-4 py-2 rounded-xl border text-xs font-bold min-h-[44px] cursor-pointer ${
                prefs.autoAnnouncements
                  ? 'bg-accent-blue/25 text-text-primary border-accent-blue'
                  : 'bg-card text-text-secondary border-border-strong'
              }`}
            >
              {t.autoAnnounce}: {prefs.autoAnnouncements ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        <div className={`grid grid-cols-1 gap-4 pt-2 border-t border-border ${isMobile ? '' : 'lg:grid-cols-3'}`}>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              {t.announcementLanguage}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {languages.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  aria-pressed={prefs.voiceLanguage === item.code}
                  onClick={() => updatePrefs({ voiceLanguage: item.code })}
                  className={`min-h-[48px] px-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    prefs.voiceLanguage === item.code
                      ? 'bg-accent-cyan text-text-on-cyan border-accent-cyan glow-cyan'
                      : 'bg-card hover:bg-card-hover text-text-primary border-border-strong'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              {t.voiceGender}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {genders.map((g) => (
                <button
                  key={g.code}
                  type="button"
                  aria-pressed={prefs.voiceGender === g.code}
                  onClick={() => updatePrefs({ voiceGender: g.code })}
                  className={`min-h-[48px] px-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    prefs.voiceGender === g.code
                      ? 'bg-accent-blue text-white border-accent-blue'
                      : 'bg-card hover:bg-card-hover text-text-primary border-border-strong'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              {t.playbackLog}
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={previewVoice}
                className="min-h-[48px] px-2 rounded-xl bg-accent-cyan text-text-on-cyan font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                {t.previewLabel}
              </button>
              <button
                type="button"
                onClick={repeatLastAnnouncement}
                className="min-h-[48px] px-2 rounded-xl border border-border-strong bg-card hover:bg-card-hover text-text-primary font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <Repeat2 className="w-3.5 h-3.5 text-accent-cyan" aria-hidden="true" />
                {t.repeatLabel}
              </button>
              <button
                type="button"
                onClick={() => setHistoryDrawerOpen(true)}
                className="min-h-[48px] px-2 rounded-xl border border-accent-cyan/45 bg-accent-cyan/10 hover:bg-accent-cyan/20 text-accent-cyan font-bold text-xs flex items-center justify-center gap-1 cursor-pointer tabular-nums"
              >
                <History className="w-3.5 h-3.5" aria-hidden="true" />
                {historyCount}
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className={`grid grid-cols-1 gap-4 ${isMobile ? '' : 'lg:grid-cols-2'}`}>
        <section className="panel-surface p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <label
              htmlFor="setting-brightness"
              className="inline-flex items-center gap-2 font-bold text-text-primary"
            >
              <Sun className="w-5 h-5 text-accent-cyan" aria-hidden="true" />
              {t.brightness}
            </label>
            <span className="text-lg font-bold tabular-nums text-accent-cyan">
              {prefs.brightness}%
            </span>
          </div>
          <input
            id="setting-brightness"
            type="range"
            min={60}
            max={115}
            step={5}
            value={prefs.brightness}
            onChange={(e) => updatePrefs({ brightness: Number(e.target.value) })}
            className="w-full accent-accent-cyan h-3 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-text-secondary tabular-nums">
            <span>{isTa ? '60% (இரவு)' : '60% (Night)'}</span>
            <span>{isTa ? '100% (இயல்பு)' : '100% (Default)'}</span>
            <span>{isTa ? '115% (பகல்)' : '115% (Bright)'}</span>
          </div>
        </section>

        <section className="panel-surface p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-bold text-text-primary">
              {prefs.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-accent-cyan" aria-hidden="true" />
              ) : (
                <VolumeX className="w-5 h-5 text-text-secondary" aria-hidden="true" />
              )}
              {t.sound}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.soundEnabled}
              onClick={() => updatePrefs({ soundEnabled: !prefs.soundEnabled })}
              className={`px-4 py-2 rounded-lg border font-bold text-xs min-h-[44px] cursor-pointer ${
                prefs.soundEnabled
                  ? 'bg-accent-cyan text-text-on-cyan border-accent-cyan'
                  : 'bg-card text-text-secondary border-border-strong'
              }`}
            >
              {prefs.soundEnabled ? 'ON' : isTa ? 'நிறுத்தம்' : 'MUTED'}
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="setting-volume" className="text-text-secondary font-medium">
                {t.volume}
              </label>
              <span className="tabular-nums font-bold text-text-primary">{prefs.volume}%</span>
            </div>
            <input
              id="setting-volume"
              type="range"
              min={0}
              max={100}
              step={5}
              value={prefs.volume}
              onChange={(e) => updatePrefs({ volume: Number(e.target.value) })}
              className="w-full accent-accent-cyan h-3 cursor-pointer"
            />
          </div>
        </section>

        {/* Interface Language (English & Tamil ONLY) */}
        <section className="panel-surface p-5 flex flex-col gap-3">
          <span className="inline-flex items-center gap-2 font-bold text-text-primary">
            <Globe className="w-5 h-5 text-accent-cyan" aria-hidden="true" />
            {t.interfaceLanguage}
          </span>
          <div className="grid grid-cols-2 gap-3">
            {languages.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => updatePrefs({ language: item.code, voiceLanguage: item.code })}
                aria-pressed={prefs.language === item.code}
                className={`min-h-[60px] rounded-xl border-2 font-bold text-base cursor-pointer px-3 ${
                  prefs.language === item.code
                    ? 'bg-accent-cyan text-text-on-cyan border-accent-cyan glow-cyan'
                    : 'bg-card hover:bg-card-hover text-text-primary border-border-strong'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        <section className="panel-surface p-5 flex flex-col gap-3">
          <span className="inline-flex items-center gap-2 font-bold text-text-primary">
            <Contrast className="w-5 h-5 text-accent-cyan" aria-hidden="true" />
            {t.theme}
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => updatePrefs({ theme: 'dark' })}
              aria-pressed={prefs.theme === 'dark'}
              className={`min-h-[60px] rounded-xl border-2 font-bold text-sm cursor-pointer px-2 ${
                prefs.theme === 'dark'
                  ? 'bg-accent-cyan text-text-on-cyan border-accent-cyan glow-cyan'
                  : 'bg-card hover:bg-card-hover text-text-primary border-border-strong'
              }`}
            >
              {t.darkTheme}
            </button>
            <button
              type="button"
              onClick={() => updatePrefs({ theme: 'light' })}
              aria-pressed={prefs.theme === 'light'}
              className={`min-h-[60px] rounded-xl border-2 font-bold text-sm cursor-pointer px-2 ${
                prefs.theme === 'light'
                  ? 'bg-accent-cyan text-text-on-cyan border-accent-cyan glow-cyan'
                  : 'bg-card hover:bg-card-hover text-text-primary border-border-strong'
              }`}
            >
              {t.lightTheme}
            </button>
            <button
              type="button"
              onClick={() => updatePrefs({ theme: 'high_contrast' })}
              aria-pressed={prefs.theme === 'high_contrast'}
              className={`min-h-[60px] rounded-xl border-2 font-bold text-xs cursor-pointer px-2 ${
                prefs.theme === 'high_contrast'
                  ? 'bg-accent-cyan text-text-on-cyan border-accent-cyan glow-cyan'
                  : 'bg-card hover:bg-card-hover text-text-primary border-border-strong'
              }`}
            >
              {t.highContrastTheme}
            </button>
          </div>
        </section>
      </div>

      {/* Screen Layout Mode: Desktop vs Mobile */}
      <section className="panel-surface p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-accent-cyan/12 border border-accent-cyan/40 flex items-center justify-center text-accent-cyan shrink-0">
            {prefs.viewportMode === 'mobile' ? (
              <Smartphone className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Monitor className="w-5 h-5" aria-hidden="true" />
            )}
          </div>
          <div>
            <h2 className="text-base font-bold text-text-primary">
              {isTa ? 'திரை முறை (டெஸ்க்டாப் / மொபைல்)' : 'Screen Mode (Desktop / Mobile)'}
            </h2>
            <p className="text-xs text-text-secondary">
              {isTa
                ? 'உள்ளே & வெளியே (ஹால் பேனல்) இரண்டிலும் டெஸ்க்டாப் மற்றும் மொபைல் காட்சிக்கு மாறலாம்.'
                : 'Switch between full Desktop layout and Mobile phone frame across Exit and Deck.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 w-full sm:w-auto sm:min-w-[260px]">
          <button
            type="button"
            onClick={() => updatePrefs({ viewportMode: 'laptop' })}
            aria-pressed={prefs.viewportMode === 'laptop'}
            className={`min-h-[52px] px-4 rounded-xl border-2 font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
              prefs.viewportMode === 'laptop'
                ? 'bg-accent-cyan text-text-on-cyan border-accent-cyan glow-cyan'
                : 'bg-card hover:bg-card-hover text-text-primary border-border-strong'
            }`}
          >
            <Monitor className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isTa ? 'டெஸ்க்டாப்' : 'Desktop'}</span>
          </button>
          <button
            type="button"
            onClick={() => updatePrefs({ viewportMode: 'mobile' })}
            aria-pressed={prefs.viewportMode === 'mobile'}
            className={`min-h-[52px] px-4 rounded-xl border-2 font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
              prefs.viewportMode === 'mobile'
                ? 'bg-accent-cyan text-text-on-cyan border-accent-cyan glow-cyan'
                : 'bg-card hover:bg-card-hover text-text-primary border-border-strong'
            }`}
          >
            <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isTa ? 'மொபைல்' : 'Mobile'}</span>
          </button>
        </div>
      </section>

      {/* PIN-Protected Service Mode */}
      <section className="panel-surface p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-warning/15 border border-warning/60 flex items-center justify-center text-warning shrink-0">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-text-primary">
              {isTa ? 'தொழில்நுட்ப சேவை முறை (PIN)' : 'Service / Maintenance Mode (PIN)'}
            </h2>
            <p className="text-xs text-text-secondary">
              {maintenanceMode
                ? isTa
                  ? 'பராமரிப்பு முறை இப்போது செயல்பாட்டில் உள்ளது.'
                  : 'Maintenance lockout is currently ACTIVE.'
                : isTa
                  ? 'சேவைக் கட்டுப்பாடுகளை அணுக 6 இலக்க PIN தேவை.'
                  : 'Requires 6-digit technician PIN to access.'}
            </p>
          </div>
        </div>

        {serviceUnlocked ? (
          <Link
            to="/service"
            className="min-h-[48px] px-5 rounded-xl bg-warning text-[#040914] font-extrabold text-sm inline-flex items-center gap-2"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            {isTa ? 'சேவைத் திரையைத் திற' : 'Open Service Console'}
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setServicePinDialogOpen(true)}
            className="min-h-[48px] px-5 rounded-xl border-2 border-warning/70 bg-warning/15 hover:bg-warning/25 text-warning font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            {isTa ? 'PIN மூலம் திற' : 'Unlock Service Mode'}
          </button>
        )}
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => updatePrefs(getDefaultPreferences())}
          className="min-h-[52px] px-5 rounded-xl border-2 border-border-strong bg-card hover:bg-card-hover text-text-primary font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          {t.restoreDefaults}
        </button>
      </div>
    </div>
  );
}
