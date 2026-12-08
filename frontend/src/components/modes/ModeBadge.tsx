import { Mode } from '@/lib/utils';

interface ModeBadgeProps {
  mode: { id: Mode };
  isSelected: boolean;
  onSelectMode: (mode: Mode) => void;
}

export function ModeBadge({ mode, isSelected, onSelectMode }: ModeBadgeProps) {
  return (
    <button
      onClick={() => onSelectMode(mode.id)}
      className={`px-2 py-1 rounded text-xs font-medium transition-all ${
        isSelected
          ? 'bg-darkmind-accent-purple text-darkmind-text-inverse'
          : 'bg-darkmind-bg-tertiary text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'
      }`}
      aria-pressed={isSelected}
    >
      {isSelected ? 'Active' : 'Select'}
    </button>
  );
}