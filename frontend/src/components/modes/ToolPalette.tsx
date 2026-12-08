import { ModeInfo } from '@/lib/utils';

interface ToolPaletteProps {
  mode: ModeInfo;
}

export function ToolPalette({ mode }: ToolPaletteProps) {
  const getTools = () => {
    switch (mode.id) {
      case 'teacher':
        return ['Curriculum Builder', 'Lesson Planner', 'Quiz Generator', 'Progress Tracker'];
      case 'tutor':
        return ['Personalized Learning Path', 'Spaced Repetition', 'Progress Dashboard', 'Feedback System'];
      case 'curator':
        return ['Goal Setting', 'Milestone Tracker', 'Progress Analytics', 'Resource Library'];
      case 'developer':
        return ['Code Editor', 'Git Integration', 'Testing Tools', 'Debugging', 'Deployment Manager'];
      case 'researcher':
        return ['Source Analysis', 'Citation Manager', 'Hypothesis Testing', 'Literature Review', 'Data Synthesis'];
      case 'creator':
        return ['Content Generator', 'Image Creator', 'Design Toolkit', 'Style Transfer', 'Presentation Maker'];
      case 'analyst':
        return ['Data Visualization', 'Statistical Analysis', 'Report Generator', 'Pattern Recognition', 'Forecasting'];
      case 'workspace':
        return ['Chat Interface', 'File Manager', 'Code Execution', 'Search', 'Settings'];
      default:
        return [];
    }
  };

  const tools = getTools();

  return (
    <div className="bg-darkmind-bg-tertiary rounded-lg p-6 border border-darkmind-border-primary">
      <h4 className="text-lg font-medium text-darkmind-text-primary mb-4">Available Tools</h4>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {tools.map((tool, index) => (
          <div key={index} className="bg-darkmind-bg-primary/10 rounded-lg p-3 hover:bg-darkmind-bg-primary/20 transition-colors">
            <div className="flex items-center justify-center h-10">
              <svg className="w-6 h-6 text-darkmind-text-primary" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 11.5 2 17.52 6.48 22 12 22s15.52-4.48 17.52-11.5C21.52 6.48 21.52 2 21 2H12c-1.66 0-3.22.7-4.55 1.88C13.11 3.88 12 4.5 12 6c1.66 1.35 2.7 2.9 4.55 1.88C17.52 11.5 17.52 17.52 12 22c1.66 1.35 2.7 2.9 4.55 1.88C21.52 17.52 21.52 11.5 12 22c-1.66 1.35-2.7 2.9-4.55 1.88C10.48 17.52 10.48 11.5 12 11.5s1.66-6.02 4.55-11.5C17.52 6.48 17.52 6.48 12 22z" />
              </svg>
            </div>
            <div className="text-sm text-darkmind-text-primary">{tool}</div>
          </div>
        ))}
      </div>
    </div>
  );
}