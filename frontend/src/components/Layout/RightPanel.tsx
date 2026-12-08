import { useLocation } from 'react-router-dom';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { Button } from '@/components/ui';

const BrainCircuitIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6l0 3M9 9l6 0M12 15l0 3" />
  </svg>
);

const MessageSquareIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const UsersIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const DatabaseIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582 4 8-4s8 1.79 8 4" />
  </svg>
);

const FolderIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
  </svg>
);


const LayersIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

export function RightPanel() {
  const location = useLocation();
  const [selectedMode, setSelectedMode] = useState<'ai-workspace' | 'darkmind'>('darkmind');
  const isDarkmindMode = selectedMode === 'darkmind';
  const isWorkspaceMode = selectedMode === 'ai-workspace';

  // Only show on dashboard and darkmind pages
  const showPanel = location.pathname === '/' || location.pathname === '/darkmind' || location.pathname.startsWith('/darkmind/');

  if (!showPanel) {
    return null;
  }

  return (
    <aside
      className="hidden lg:flex lg:flex-col w-72 bg-darkmind-bg-secondary border-l border-darkmind-border-primary flex-shrink-0"
      aria-label="Панель текущего режима"
    >
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Current Mode Header */}
        <Card variant="elevated" padding="none" className="overflow-hidden">
          <CardHeader className="px-4 py-3 border-b border-darkmind-border-primary">
            <CardTitle className="font-semibold text-darkmind-text-primary">Текущий режим</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {/* Mode selector pills */}
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedMode('ai-workspace')}
                className={cn(
                  "flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  isWorkspaceMode
                    ? 'bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue text-white shadow-lg'
                    : 'bg-darkmind-bg-tertiary text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'
                )}
              >
                <span className="flex items-center justify-center gap-1.5">
                  <MessageSquareIcon className="w-4 h-4" />
                  AI Workspace
                </span>
              </button>
              <button
                onClick={() => setSelectedMode('darkmind')}
                className={cn(
                  "flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  isDarkmindMode
                    ? 'bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue text-white shadow-lg'
                    : 'bg-darkmind-bg-tertiary text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'
                )}
              >
                <span className="flex items-center justify-center gap-1.5">
                  <BrainCircuitIcon className="w-4 h-4" />
                  DARKMIND
                </span>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* DARKMIND Visual - Neural Network Brain */}
        <Card variant="elevated" padding="none" className="overflow-hidden">
          <CardContent className="p-4 space-y-4">
            {/* Neural network brain SVG */}
            <div className="relative flex justify-center">
              <svg className="w-full max-w-[280px]" viewBox="0 0 280 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <radialGradient id="brainGlow" cx="140" cy="100" r="120">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4"/>
                    <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.15"/>
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0"/>
                  </radialGradient>
                  <linearGradient id="nodeGrad1" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6"/>
                    <stop offset="100%" stopColor="#a855f7"/>
                  </linearGradient>
                  <linearGradient id="nodeGrad2" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#3b82f6"/>
                    <stop offset="100%" stopColor="#06b6d4"/>
                  </linearGradient>
                  <linearGradient id="nodeGrad3" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#06b6d4"/>
                    <stop offset="100%" stopColor="#22d3ee"/>
                  </linearGradient>
                </defs>
                {/* Outer glow */}
                <circle cx="140" cy="100" r="110" fill="url(#brainGlow)" />
                {/* Brain outline */}
                <ellipse cx="140" cy="100" rx="85" ry="75" stroke="var(--color-accent-purple)" strokeWidth="1.5" opacity="0.3" />
                {/* Neural connections */}
                <g stroke="var(--color-accent-purple)" strokeWidth="0.8" opacity="0.4">
                  <line x1="60" y1="50" x2="140" y2="100" />
                  <line x1="220" y1="50" x2="140" y2="100" />
                  <line x1="40" y1="100" x2="140" y2="100" />
                  <line x1="240" y1="100" x2="140" y2="100" />
                  <line x1="60" y1="150" x2="140" y2="100" />
                  <line x1="220" y1="150" x2="140" y2="100" />
                  <line x1="140" y1="30" x2="140" y2="100" />
                  <line x1="140" y1="170" x2="140" y2="100" />
                </g>
                {/* Secondary connections */}
                <g stroke="var(--color-accent-blue)" strokeWidth="0.6" opacity="0.3">
                  <line x1="80" y1="70" x2="200" y2="70" />
                  <line x1="80" y1="130" x2="200" y2="130" />
                  <line x1="80" y1="70" x2="80" y2="130" />
                  <line x1="200" y1="70" x2="200" y2="130" />
                </g>
                {/* Central hub */}
                <circle cx="140" cy="100" r="22" fill="var(--color-bg-secondary)" stroke="var(--color-accent-purple)" strokeWidth="2" opacity="0.8" />
                <circle cx="140" cy="100" r="18" fill="url(#nodeGrad1)" opacity="0.9" />
                <circle cx="140" cy="100" r="12" fill="var(--color-bg-secondary)" />
                <circle cx="140" cy="100" r="8" fill="var(--color-accent-purple)" className="animate-pulse" />
                {/* Peripheral nodes */}
                <g>
                  {/* Top left */}
                  <circle cx="70" cy="55" r="12" fill="var(--color-bg-secondary)" stroke="var(--color-accent-blue)" strokeWidth="1.5" />
                  <circle cx="70" cy="55" r="9" fill="url(#nodeGrad2)" />
                  {/* Top right */}
                  <circle cx="210" cy="55" r="12" fill="var(--color-bg-secondary)" stroke="var(--color-accent-blue)" strokeWidth="1.5" />
                  <circle cx="210" cy="55" r="9" fill="url(#nodeGrad2)" />
                  {/* Left */}
                  <circle cx="50" cy="100" r="10" fill="var(--color-bg-secondary)" stroke="var(--color-accent-purple)" strokeWidth="1.5" />
                  <circle cx="50" cy="100" r="7" fill="url(#nodeGrad1)" />
                  {/* Right */}
                  <circle cx="230" cy="100" r="10" fill="var(--color-bg-secondary)" stroke="var(--color-accent-purple)" strokeWidth="1.5" />
                  <circle cx="230" cy="100" r="7" fill="url(#nodeGrad1)" />
                  {/* Bottom left */}
                  <circle cx="70" cy="145" r="12" fill="var(--color-bg-secondary)" stroke="var(--color-accent-cyan)" strokeWidth="1.5" />
                  <circle cx="70" cy="145" r="9" fill="url(#nodeGrad3)" />
                  {/* Bottom right */}
                  <circle cx="210" cy="145" r="12" fill="var(--color-bg-secondary)" stroke="var(--color-accent-cyan)" strokeWidth="1.5" />
                  <circle cx="210" cy="145" r="9" fill="url(#nodeGrad3)" />
                  {/* Top center */}
                  <circle cx="140" cy="35" r="10" fill="var(--color-bg-secondary)" stroke="var(--color-accent-blue)" strokeWidth="1.5" />
                  <circle cx="140" cy="35" r="7" fill="url(#nodeGrad2)" />
                  {/* Bottom center */}
                  <circle cx="140" cy="165" r="10" fill="var(--color-bg-secondary)" stroke="var(--color-accent-cyan)" strokeWidth="1.5" />
                  <circle cx="140" cy="165" r="7" fill="url(#nodeGrad3)" />
                </g>
                {/* Pulsing rings around central node */}
                <circle cx="140" cy="100" r="28" stroke="var(--color-accent-purple)" strokeWidth="1" opacity="0.2" className="animate-ping" />
                <circle cx="140" cy="100" r="36" stroke="var(--color-accent-blue)" strokeWidth="1" opacity="0.15" className="animate-ping" style={{animationDelay: '700ms'}} />
              </svg>
            </div>

            {/* DARKMIND Title & Description */}
            <div className="text-center space-y-2">
              <h3 className="text-h5 font-bold text-darkmind-text-primary">DARKMIND</h3>
              <p className="text-body-sm text-darkmind-text-secondary">
                Самостоятельная интеллектуальная система для решения сложных задач
              </p>
            </div>

            {/* Status & Actions */}
            <div className="space-y-2">
              <Button
                variant="secondary"
                className="w-full bg-gradient-to-r from-darkmind-accent-green to-darkmind-accent-green/80 hover:from-darkmind-accent-green/90 hover:to-darkmind-accent-green text-white"
              >
                Готова к работе
              </Button>
              <Button variant="ghost" className="w-full text-sm text-darkmind-accent-purple hover:text-darkmind-accent-blue">
                Узнать больше →
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Capabilities Section */}
        <Card variant="elevated" padding="none" className="overflow-hidden">
          <CardHeader className="px-4 py-3 border-b border-darkmind-border-primary">
            <CardTitle className="font-semibold text-darkmind-text-primary">Возможности</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Агенты и эксперты', icon: <UsersIcon className="w-5 h-5" /> },
                { label: 'Память и знания', icon: <DatabaseIcon className="w-5 h-5" /> },
                { label: 'Проекты и аналитика', icon: <FolderIcon className="w-5 h-5" /> },
                { label: 'Мультимодальность', icon: <LayersIcon className="w-5 h-5" /> },
              ].map((cap, idx) => (
                <button
                  key={idx}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-xl transition-all border",
                    "bg-darkmind-bg-tertiary/50 border-darkmind-border-primary/50",
                    "hover:bg-darkmind-accent-purple-light/20 hover:border-darkmind-accent-purple/30",
                    "hover:text-darkmind-accent-purple focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple"
                  )}
                  onClick={() => {
                    if (cap.label === 'Агенты и эксперты') window.location.href = '/darkmind';
                    if (cap.label === 'Память и знания') window.location.href = '/knowledge';
                    if (cap.label === 'Проекты и аналитика') window.location.href = '/projects';
                    if (cap.label === 'Мультимодальность') window.location.href = '/darkmind';
                  }}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center transition-all",
                    "bg-darkmind-bg-secondary border border-darkmind-border-primary",
                    "hover:bg-darkmind-accent-purple/10 hover:border-darkmind-accent-purple/30"
                  )}>
                    <span className={cn("text-darkmind-text-secondary transition-colors")}>{cap.icon}</span>
                  </div>
                  <span className="text-xs font-medium text-center text-darkmind-text-secondary transition-colors">{cap.label}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}