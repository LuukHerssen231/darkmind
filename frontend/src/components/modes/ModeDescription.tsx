import { ModeInfo } from '@/lib/utils';

interface ModeDescriptionProps {
  mode: ModeInfo;
  isSelected: boolean;
  onSelectMode: (mode: string) => void;
}

export function ModeDescription({ mode, isSelected, onSelectMode }: ModeDescriptionProps) {
  return (
    <div className="bg-darkmind-bg-primary rounded-lg p-6 border border-darkmind-border-primary mt-4">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-semibold text-darkmind-text-primary">
            {mode.name}
            {isSelected && (
              <span className="inline-block bg-darkmind-accent-blue-light text-darkmind-text-inverse px-2 py-1 rounded-sm ml-2 text-sm">
                Active
              </span>
            )}
          </h3>
        </div>
        <button
          onClick={() => onSelectMode('workspace')}
          className="btn-secondary text-sm"
        >
          Back to AI Workspace
        </button>
      </div>
      <p className="text-darkmind-text-secondary text-sm mb-2">
        {mode.description}
      </p>
      <div className="mt-4">
        <p className="text-lg font-medium text-darkmind-text-primary">Key Features:</p>
        <ul className="list-disc list-inside space-y-1 mt-2 text-darkmind-text-secondary">
          {mode.keyFeatures?.map((feature, index) => (
            <li key={index}>{feature}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}