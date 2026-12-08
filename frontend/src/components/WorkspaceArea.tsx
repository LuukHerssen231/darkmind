import { ChatWorkspace } from '@/components/Chat/ChatWorkspace/ChatWorkspace';
import { useMode } from '@/lib/useMode';
import { MODES } from '@/lib/utils';
import Dashboard from '@/pages/Dashboard';

interface WorkspaceAreaProps {
  sidebarWidth: number;
  topBarHeight: number;
  activeView: string;
}

export function WorkspaceArea({ sidebarWidth, topBarHeight, activeView }: WorkspaceAreaProps) {
  const { mode: currentMode } = useMode();
  const isWorkspaceMode = currentMode === 'workspace';

  return (
    <main
      className="flex-1 overflow-auto"
      style={{
        left: sidebarWidth,
        top: topBarHeight,
        width: `calc(100% - ${sidebarWidth}px)`,
        height: `calc(100vh - ${topBarHeight}px)`,
      }}
      role="main"
      aria-label="Workspace area"
    >
      <div className="h-full" data-testid="workspace-content">
        {activeView === 'dashboard' ? (
          <Dashboard />
        ) : isWorkspaceMode ? (
          <ChatWorkspace
            sidebarWidth={sidebarWidth}
            topBarHeight={topBarHeight}
            mode={currentMode}
          />
        ) : (
          <div className="h-full p-6 animate-in">
            <div className="card-elevated h-full flex flex-col">
              <div className="p-6">
                <h1 className="text-h2 font-semibold text-darkmind-text-primary">
                  {MODES.find((m) => m.id === currentMode)?.name || 'DARKMIND Mode'}
                </h1>
                <p className="mt-1 text-body text-darkmind-text-secondary">
                  {MODES.find((m) => m.id === currentMode)?.description || 'Engage with DARKMIND for goal-oriented planning, execution, and verification.'}
                </p>
              </div>
              <div className="flex-1 p-6 pt-0">
                <div className="h-full flex items-center justify-center">
                  <p className="text-darkmind-text-secondary">Mode workspace - implementation pending</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}