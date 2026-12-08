import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ModeProvider } from '@/lib/mode-context';
import { MemoryProvider } from '@/lib/memory-context';
import { ThemeProvider } from '@/lib/ThemeProvider';
import { ToastProvider } from '@/components/ui/Toast';
import { MainLayout } from '@/components/Layout';
import Dashboard from './pages/Dashboard';
import AIWorkspace from './pages/AIWorkspace';
import DarkmindHub from './pages/DarkmindHub';
import DarkmindTask from './pages/DarkmindTask';
import ModeWorkspace from './pages/ModeWorkspace';
import Projects from './pages/Projects';
import KnowledgeBase from './pages/KnowledgeBase';
import Learning from './pages/Learning';
import Files from './pages/Files';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import PluginsMCP from './pages/PluginsMCP';
import Help from './pages/Help';
import Analytics from './pages/Analytics';
import NotFound from './pages/NotFound';

function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="workspace" element={<AIWorkspace />} />
        <Route path="darkmind" element={<DarkmindTask />} />
        <Route path="darkmind/hub" element={<DarkmindHub />} />
        <Route path="modes" element={<Navigate to="/darkmind/hub" replace />} />
        <Route path="mode/:modeId" element={<ModeWorkspace />} />
        <Route path="projects" element={<Projects />} />
        <Route path="knowledge" element={<KnowledgeBase />} />
        <Route path="learning" element={<Learning />} />
        <Route path="files" element={<Files />} />
        <Route path="settings" element={<Settings />} />
        <Route path="profile" element={<Profile />} />
        <Route path="plugins" element={<PluginsMCP />} />
        <Route path="help" element={<Help />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export const AppRouter = () => {
  return (
    <MemoryProvider>
      <ModeProvider>
        <ThemeProvider>
          <ToastProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </ToastProvider>
        </ThemeProvider>
      </ModeProvider>
    </MemoryProvider>
  );
};