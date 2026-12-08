import { useState, useCallback } from 'react';
import { Mode } from '@/lib/utils';
import { ChatWorkspace } from '@/components/Chat/ChatWorkspace/ChatWorkspace';
import { Sidebar } from '@/components/Sidebar/Sidebar';
import { TopBar } from '@/components/TopBar/TopBar';
import { useMode } from '@/lib/utils';

export default function AIWorkspace() {
  const [mode, setMode] = useState<Mode>('workspace');
  const [sidebarWidth, setSidebarWidth] = useState(256);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const handleSidebarToggle = useCallback(() => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  }, []);

  const handleModeChange = useCallback((newMode: Mode) => {
    setMode(newMode);
    // Reset to dashboard when switching modes
    setActiveView('dashboard');
  }, []);

  return (
    <div className="min-h-screen bg-darkmind-bg-primary flex">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={handleSidebarToggle}
        activeItem="dashboard"
        onItemClick={() => {}}
        mode={mode}
        onModeChange={handleModeChange}
      />
      <div className="flex-1 flex flex-col min-w-0" style={{ marginLeft: sidebarWidth }}>
        <TopBar
          sidebarWidth={sidebarWidth}
          onSearch={() => {}}
          user={{ name: 'Alex Chen', email: 'alex@darkmind.example' }}
        />
        <ChatWorkspace
          sidebarWidth={sidebarWidth}
          topBarHeight={56}
          mode={mode}
        />
      </div>
    </div>
  );
}