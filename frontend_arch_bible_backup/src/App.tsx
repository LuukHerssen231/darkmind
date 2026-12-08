import { useState, useCallback, useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar/Sidebar';
import { TopBar } from '@/components/TopBar/TopBar';
import { WorkspaceArea } from '@/components/WorkspaceArea/WorkspaceArea';
import { ChatWorkspace } from '@/components/Chat/ChatWorkspace/ChatWorkspace';
import { Mode } from '@/lib/utils';
import { AppRouter } from './routes';
import { ModeProvider } from '@/lib/utils';
import { MemoryProvider } from '@/lib/memory-context';

// Define constants
const SIDEBAR_WIDTH_EXPANDED = 256; // 64 * 4 = w-64
const SIDEBAR_WIDTH_COLLAPSED = 64; // w-16
const TOP_BAR_HEIGHT = 56; // h-14

export function App() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  const [mode, setMode] = useState<Mode>('workspace');
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_WIDTH_EXPANDED);

  // Update sidebar width when collapsed state changes
  useEffect(() => {
    setSidebarWidth(isSidebarCollapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED);
  }, [isSidebarCollapsed]);

  const handleSidebarToggle = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  const handleNavClick = useCallback((itemId: string) => {
    setActiveView(itemId);
  }, []);

  const handleModeChange = useCallback((newMode: Mode) => {
    setMode(newMode);
    // Reset to dashboard when switching modes
    setActiveView('dashboard');
  }, []);

  const handleSearch = useCallback((query: string) => {
    if (query.trim()) {
      console.log('Search:', query);
      // TODO: Implement global search
    }
  }, []);

  const mockUser = {
    name: 'Alex Chen',
    email: 'alex@darkmind.example',
  };

  return (
    <div className="min-h-screen bg-darkmind-bg-primary flex">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={handleSidebarToggle}
        activeItem={activeView}
        onItemClick={handleNavClick}
        mode={mode}
        onModeChange={handleModeChange}
      />
      <div className="flex-1 flex flex-col min-w-0" style={{ marginLeft: sidebarWidth }}>
        <TopBar
          sidebarWidth={sidebarWidth}
          onSearch={handleSearch}
          user={mockUser}
        />
        <AppRouter />
      </div>
    </div>
  );
}