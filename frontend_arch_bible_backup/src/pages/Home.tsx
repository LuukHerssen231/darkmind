import { useState } from 'react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mode } from '@/lib/utils';
import { cn } from '@/lib/utils';

export default function Home() {
  const [mode, setMode] = useState<Mode>('workspace');
  const [sidebarWidth, setSidebarWidth] = useState(256);

  useEffect(() => {
    // Set initial sidebar width
    setSidebarWidth(256);
  }, []);

  const handleModeChange = useCallback((newMode: Mode) => {
    setMode(newMode);
    // Reset to dashboard when switching modes
    setActiveView('dashboard');
  }, []);

  return (
    <div className="min-h-screen bg-darkmind-bg-primary flex">
      <div className="fixed w-64 bg-darkmind-bg-secondary border-r border-darkmind-border-primary transition-all duration-normal">
        <div className="flex items-center justify-between h-14 px-3 border-b border-darkmind-border-primary">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-darkmind-accent-purpleLight">
            <span className="text-darkmind-accent-purple font-bold text-h6">D</span>
          </div>
          <span className="font-semibold text-body truncate">DARKMIND</span>
        </div>
        <button
          onClick={handleSidebarToggle}
          className="p-1.5 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors duration-fast flex-shrink-0"
          aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!isSidebarCollapsed}
        >
          {isSidebarCollapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </button>
      </div>
      <div className="flex-1 flex flex-col min-w-0" style={{ marginLeft: sidebarWidth }}>
        <TopBar
          sidebarWidth={sidebarWidth}
          onSearch={() => {}}
          user={{ name: 'Alex Chen', email: 'alex@darkmind.example' }}
        />
        <div className="space-y-6 animate-in">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="card-elevated">
              <div className="p-4">
                <h2 className="text-h2 font-semibold text-darkmind-text-primary">Welcome to DARKMIND</h2>
                <p className="mt-1 text-body text-darkmind-text-secondary">
                  Your AI-powered workspace for learning, research, and development.
                </p>
                <div className="mt-4">
                  <Link to="/workspace" className="btn btn-primary">
                    Enter AI Workspace
                  </Link>
                  <Link to="/darkmind" className="btn btn-secondary ml-2">
                    Explore DARKMIND Modes
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}