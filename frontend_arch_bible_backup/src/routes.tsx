import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App';
import { ModeProvider } from '@/lib/utils';
import { MemoryProvider } from '@/lib/memory-context';

// Import all page components
import Home from './pages/Home';
import AIWorkspace from './pages/AIWorkspace';
import DarkmindHub from './pages/DarkmindHub';
import ModesGallery from './pages/ModesGallery';
import ModeWorkspace from './pages/ModeWorkspace';
import Projects from './pages/Projects';
import KnowledgeBase from './pages/KnowledgeBase';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import PluginsMCP from './pages/PluginsMCP';
import Help from './pages/Help';
import NotFound from './pages/NotFound';

// Define the routes
export const routes = (
  <Routes>
    <Route path="/" element={<App />} />
    <Route path="/workspace" element={<AIWorkspace />} />
    <Route path="/darkmind" element={<DarkmindHub />} />
    <Route path="/modes" element={<ModesGallery />} />
    <Route path="/mode/:modeId" element={<ModeWorkspace />} />
    <Route path="/projects" element={<Projects />} />
    <Route path="/knowledge" element={<KnowledgeBase />} />
    <Route path="/settings" element={<Settings />} />
    <Route path="/profile" element={<Profile />} />
    <Route path="/plugins" element={<PluginsMCP />} />
    <Route path="/help" element={<Help />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
);

// Export a wrapper component to provide context
export const AppRouter = () => {
  return (
    <MemoryProvider>
      <ModeProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ModeProvider>
    </MemoryProvider>
  );
};