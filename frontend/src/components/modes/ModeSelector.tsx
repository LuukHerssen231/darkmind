import { ModeInfo } from '@/lib/utils';
import { ModeCard } from './ModeCard';

interface ModeSelectorProps {
  modes: ModeInfo[];
  selectedMode: ModeInfo;
  onSelectMode: (modeId: string) => void;
  isCollapsed?: boolean;
}

export function ModeSelector({ modes, selectedMode, onSelectMode, isCollapsed = false }: ModeSelectorProps) {
  return (
    <div className="mb-6">
      {!isCollapsed && (
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-darkmind-text-primary">Select a Mode</h3>
          <button
            onClick={() => onSelectMode(modes[0].id)}
            className="btn-secondary text-sm"
          >
            Show All Modes
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {modes.map((mode) => (
          <ModeCard
            key={mode.id}
            mode={mode}
            isSelected={mode.id === selectedMode.id}
            onSelectMode={onSelectMode}
          />
        ))}
      </div>
    </div>
  );
}