import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type Mode =
  | 'workspace'
  | 'teacher'
  | 'tutor'
  | 'curator'
  | 'developer'
  | 'researcher'
  | 'creator'
  | 'analyst';

export interface ModeInfo {
  id: Mode;
  name: string;
  icon: string;
  description: string;
  keyFeatures?: string[];
}

export const MODES: ModeInfo[] = [
  { id: 'teacher', name: 'Teacher', icon: '🎓', description: 'Structured education and teaching', keyFeatures: ['Curriculum Builder', 'Lesson Planner', 'Quiz Generator', 'Progress Tracker'] },
  { id: 'tutor', name: 'Tutor', icon: '👨‍🏫', description: 'Personalized 1:1 learning', keyFeatures: ['Personalized Learning Path', 'Spaced Repetition', 'Progress Dashboard', 'Feedback System'] },
  { id: 'curator', name: 'Curator', icon: '🎯', description: 'Goal setting and progress tracking', keyFeatures: ['Goal Setting', 'Milestone Tracker', 'Progress Analytics', 'Resource Library'] },
  { id: 'developer', name: 'Developer', icon: '💻', description: 'Programming and technical work', keyFeatures: ['Code Editor', 'Git Integration', 'Testing Tools', 'Debugging', 'Deployment Manager'] },
  { id: 'researcher', name: 'Researcher', icon: '🔬', description: 'Deep research and analysis', keyFeatures: ['Source Analysis', 'Citation Manager', 'Hypothesis Testing', 'Literature Review', 'Data Synthesis'] },
  { id: 'creator', name: 'Creator', icon: '✨', description: 'Creative content generation', keyFeatures: ['Content Generator', 'Image Creator', 'Design Toolkit', 'Style Transfer', 'Presentation Maker'] },
  { id: 'analyst', name: 'Analyst', icon: '📈', description: 'Data analysis and reporting', keyFeatures: ['Data Visualization', 'Statistical Analysis', 'Report Generator', 'Pattern Recognition', 'Forecasting'] },
  { id: 'workspace', name: 'AI Workspace', icon: '💬', description: 'Universal AI assistant', keyFeatures: ['Chat Interface', 'File Manager', 'Code Execution', 'Search', 'Settings'] },
];