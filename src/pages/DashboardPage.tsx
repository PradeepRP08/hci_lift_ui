import { ControlsPanel } from '../components/ControlsPanel';
import { FloorGrid } from '../components/FloorGrid';
import { FloorTelemetryPanel } from '../components/FloorTelemetryPanel';
import { VoiceAssistBar } from '../components/VoiceAssistBar';
import { useElevatorStore } from '../store/useElevatorStore';

/**
 * Main Dashboard (/): Unified Obsidian Monolith Car Operating Panel.
 * Divided by crisp 1px architectural hairlines instead of nested card soup.
 */
export function DashboardPage() {
  const wheelchairMode = useElevatorStore((s) => s.prefs.wheelchairMode);
  const viewportMode = useElevatorStore((s) => s.prefs.viewportMode);
  const lang = useElevatorStore((s) => s.prefs.language);
  const isMobile = viewportMode === 'mobile';

  if (isMobile) {
    return (
      <div className="cop-monolith flex flex-col w-full min-w-0 overflow-hidden">
        <div className="border-b border-border min-w-0">
          <FloorTelemetryPanel compact />
        </div>
        <div className="flex flex-col border-b border-border min-w-0">
          <FloorGrid compact />
          <VoiceAssistBar />
        </div>
        <div className="min-w-0">
          <ControlsPanel />
        </div>
      </div>
    );
  }

  if (wheelchairMode) {
    return (
      <div className="cop-monolith flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] border-b border-border 2xl:max-h-[42%]">
          <FloorTelemetryPanel compact />
          <div className="p-5 border-t lg:border-t-0 lg:border-l border-border flex flex-col justify-center gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent-cyan">
              {lang === 'ta' ? 'சக்கர நாற்காலி அணுகல் முறை செயல்பாட்டில்' : 'Wheelchair Reach Mode Active'}
            </p>
            <p className="text-sm text-text-secondary leading-relaxed">
              {lang === 'ta'
                ? 'தளப் பொத்தான்கள், கதவு கட்டுப்பாடுகள் மற்றும் அவசரம் கீழ் பகுதியில் வைக்கப்பட்டுள்ளன.'
                : 'Multi-floor keypad, door controls, and Emergency are positioned in the lower half for seated reach.'}
            </p>
            <div className="-mx-5 mt-2">
              <VoiceAssistBar />
            </div>
          </div>
        </div>

        {/* Lower half: all interactive controls within comfortable reach */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,62%)_minmax(0,38%)] flex-1 min-h-0">
          <FloorGrid compact />
          <div className="border-t lg:border-t-0 lg:border-l border-border">
            <ControlsPanel />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cop-monolith grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-[minmax(0,40fr)_minmax(0,36fr)_minmax(0,24fr)] flex-1 min-h-0 min-w-0 max-w-full overflow-hidden">
      {/* Zone 1 (~40%): Monumental optical floor numeral + Glass hoistway */}
      <div className="min-h-0 min-w-0 overflow-hidden lg:col-span-2 2xl:col-span-1 border-b 2xl:border-b-0 2xl:border-r border-border">
        <FloorTelemetryPanel />
      </div>

      {/* Zone 2 (~36%): Multi-floor anodized keypad + Voice dock */}
      <div className="flex flex-col min-h-0 min-w-0 overflow-hidden border-b lg:border-b-0 lg:border-r border-border">
        <div className="flex-1 min-h-0 min-w-0">
          <FloorGrid />
        </div>
        <VoiceAssistBar />
      </div>

      {/* Zone 3 (~24%): Cabin command, armored Emergency, digital load equalizer */}
      <div className="min-h-0 min-w-0 overflow-hidden">
        <ControlsPanel />
      </div>
    </div>
  );
}
