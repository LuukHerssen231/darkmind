import { Mode } from '@/lib/utils';
import { ModeCard } from '@/components/modes/ModeCard';
import { ModeSelector } from '@/components/modes/ModeSelector';

const modes: Mode[] = [
  { id: 'teacher', name: 'Teacher', icon: '🎓', description: 'Structured education and teaching' },
  { id: 'tutor', name: 'Tutor', icon: '👨‍🏫', description: 'Personalized 1:1 learning' },
  { id: 'curator', name: 'Curator', icon: '🎯', description: 'Goal setting and progress tracking' },
  { id: 'developer', name: 'Developer', icon: '💻', description: 'Programming and technical work' },
  { id: 'researcher', name: 'Researcher', icon: '🔬', description: 'Deep research and analysis' },
  { id: 'creator', name: 'Creator', icon: '✨', description: 'Creative content generation' },
  { id: 'analyst', name: 'Analyst', icon: '📈', description: 'Data analysis and reporting' },
  { id: 'workspace', name: 'AI Workspace', icon: '💬', description: 'Universal AI assistant' },
];

export default function ModesGallery() {
  const [selectedMode, setSelectedMode] = useState<Mode>(modes[0]);

  const handleModeSelect = (mode: Mode) => {
    setSelectedMode(mode);
  };

  return (
    <div className="min-h-screen bg-darkmind-bg-primary flex">
      <div className="w-64 bg-darkmind-bg-secondary border-r border-darkmind-border-primary transition-all duration-normal">
        <div className="flex items-center justify-between h-14 px-3 border-b border-darkmind-border-primary">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-darkmind-accent-purpleLight">
            <span className="text-darkmind-accent-purple font-bold text-h6">DARKMIND</span>
          </div>
          <button
            onClick={() => setSelectedMode(modes[0])}
            className="p-1.5 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover transition-colors"
          >
            <span className="text-darkmind-text-secondary">DARKMIND</span>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            <ModeSelector
              modes={modes}
              selectedMode={selectedMode}
              onSelectMode={setSelectedMode}
            />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {modes.map((mode) => (
                <ModeCard
                  key={mode.id}
                  mode={mode}
                  isSelected={mode.id === selectedMode.id}
                  onSelectMode={setSelectedMode}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}