import { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { RightPanel } from './RightPanel';

type AppMode = 'ai-workspace' | 'darkmind';

export function MainLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMode, setActiveMode] = useState<AppMode>('ai-workspace');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      if (!mobile) setSidebarOpen(false);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Sync mode with route
  useEffect(() => {
    if (location.pathname.startsWith('/darkmind')) {
      setActiveMode('darkmind');
    } else if (location.pathname === '/workspace' || location.pathname === '/') {
      setActiveMode('ai-workspace');
    }
  }, [location.pathname]);

  const handleModeChange = (mode: AppMode) => {
    setActiveMode(mode);
    if (mode === 'darkmind') {
      navigate('/darkmind');
    } else {
      navigate('/workspace');
    }
  };

  const sidebarWidth = sidebarCollapsed ? 72 : 280;

  const handleSearch = (query: string) => {
    console.log('Search:', query);
  };

  return (
    <div className="min-h-screen bg-darkmind-bg-primary flex">
      {/* Left Sidebar */}
      <Sidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeMode={activeMode}
        onModeChange={handleModeChange}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        {/* Top Bar */}
        <TopBar
          sidebarWidth={sidebarWidth}
          onSearch={handleSearch}
          user={{ name: 'Exostrider', email: 'exostrider@darkmind.example' }}
          isSidebarOpen={sidebarOpen}
          onSidebarToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Page Content + Right Panel */}
        <div className="flex-1 flex overflow-hidden">
          {/* Center Workspace */}
          <main className="flex-1 min-w-0 flex flex-col lg:pr-80">
            <div className="flex-1 overflow-y-auto p-6">
              <Outlet />
            </div>
          </main>

          {/* Right Contextual Panel - Desktop only (show on workspace and darkmind routes) */}
          <div className="hidden lg:block">
            {(location.pathname === '/workspace' || location.pathname.startsWith('/darkmind')) && <RightPanel />}
          </div>
        </div>
      </div>
    </div>
  );
}

