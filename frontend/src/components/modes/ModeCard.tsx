import { ModeInfo } from '@/lib/utils';
import { ModeBadge } from './ModeBadge';
import { ModeDescription } from './ModeDescription';

interface ModeCardProps {
  mode: ModeInfo;
  isSelected: boolean;
  onSelectMode: (mode: string) => void;
}

export function ModeCard({ mode, isSelected, onSelectMode }: ModeCardProps) {
  return (
    <div className="bg-darkmind-bg-secondary rounded-lg shadow-sm p-4 hover:bg-darkmind-bg-hover transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-3xl">{mode.icon}</span>
          <span className="text-xl font-medium">{mode.name}</span>
        </div>
        <ModeBadge
          mode={mode}
          isSelected={isSelected}
          onSelectMode={onSelectMode}
        />
      </div>
      <ModeDescription
        mode={mode}
        isSelected={isSelected}
        onSelectMode={onSelectMode}
      />
    </div>
  );
}