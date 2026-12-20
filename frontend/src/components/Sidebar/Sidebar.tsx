import { Mode, MODES } from '@/lib/utils';
import { ModeSelector } from '@/components/modes/ModeSelector';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useMode } from '@/lib/useMode';
import { useLocalStorage } from '@/lib/usePersistence';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  activeItem: string;
  onItemClick: (itemId: string) => void;
  onModeChange: (mode: Mode) => void;
  isOpen?: boolean;
  onClose?: () => void;
  // mode prop removed - uses useMode() context instead
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏠', href: '/' },
  { id: 'workspace', label: 'AI Workspace', icon: '💬', href: '/workspace' },
  { id: 'darkmind', label: 'DARKMIND', icon: '🎯', href: '/darkmind' },
  { id: 'darkmind-hub', label: 'DARKMIND Modes', icon: '🧠', href: '/darkmind/hub' },
  { id: 'projects', label: 'Projects', icon: '📁', href: '/projects' },
  { id: 'knowledge', label: 'Knowledge Base', icon: '📚', href: '/knowledge' },
  { id: 'plugins', label: 'Plugins & MCP', icon: '🔌', href: '/plugins' },
  { id: 'settings', label: 'Settings', icon: '⚙️', href: '/settings' },
];

const bottomItems = [
  { id: 'help', label: 'Help', icon: '❓', href: '/help' },
  { id: 'profile', label: 'Profile', icon: '👤', href: '/profile' },
];

export function Sidebar({
  isCollapsed,
  onToggle,
  activeItem,
  onItemClick,
  onModeChange,
  isOpen,
  onClose,
}: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(false);
  const { mode: currentMode } = useMode();
  const [userStatus] = useLocalStorage<'online' | 'away' | 'busy'>('darkmind-user-status', 'online');
  const { user } = useAuth();

  // Compute active state based on current location
  const isPathActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/darkmind') return location.pathname === '/darkmind';
    if (path === '/darkmind/hub') return location.pathname === '/darkmind/hub';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleModeSelect = (modeId: string) => {
    const newMode = MODES.find((m) => m.id === modeId);
    if (newMode) {
      onModeChange(newMode.id);
      navigate(`/mode/${modeId}`);
      onClose?.();
    }
  };

  const handleNavClick = (itemId: string) => {
    onItemClick(itemId);
    onClose?.();
  };

  const sidebarWidth = isCollapsed
    ? 'w-[var(--sidebar-width-collapsed)]'
    : 'w-[var(--sidebar-width-expanded)]';
  const mobileClasses = isMobile
    ? `fixed inset-y-0 left-0 z-[800] transform transition-transform duration-300 ease-in-out lg:static lg:z-auto lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`
    : '';

  // Determine active state for nav items
  const getActiveItem = (itemId: string) => {
    if (itemId === 'darkmind' && (activeItem === 'modes' || activeItem === 'darkmind-hub')) return true;
    if (itemId === 'workspace' && activeItem === 'workspace') return true;
    return activeItem === itemId;
  };

  const displayName = user?.email?.split('@')[0] || 'User';
  const initials = displayName.slice(0, 2).toUpperCase();
  const tierLabel = user?.tier === 'Free' ? 'Free' : user?.tier === 'Pro' ? 'Pro' : 'Enterprise';
  const tierColor = user?.tier === 'Free' ? 'text-gray-400' : user?.tier === 'Pro' ? 'text-darkmind-accent-purple' : 'text-yellow-400';

  // Avatar size based on collapse state
  const avatarSize = isCollapsed ? 'avatar-xs' : 'avatar-md';

  return (
    <aside
      className={`bg-darkmind-bg-secondary border-r border-darkmind-border-primary flex flex-col ${sidebarWidth} ${mobileClasses}`}
      role="navigation"
      aria-label="Main navigation"
      style={{ boxShadow: isMobile && isOpen ? 'var(--shadow-xl)' : 'var(--shadow-sm)' }}
    >
      {/* Top Section - Brand & Quick Actions */}
      <div className="flex flex-col h-14 border-b border-darkmind-border-primary px-3">
        {/* Collapse/Expand Toggle */}
        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover transition-colors self-end mb-2"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!isCollapsed}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isCollapsed ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            )}
          </svg>
        </button>

        {/* Brand / Quick Access Buttons */}
        {!isCollapsed && (
          <div className="space-y-1 mt-2">
            <NavLink
              to="/workspace"
              onClick={() => handleNavClick('workspace')}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                getActiveItem('workspace')
                  ? 'bg-gradient-to-r from-darkmind-accent-primary to-darkmind-accent-primary-strong text-darkmind-text-inverse hover:shadow-accent-glow text-darkmind-text-inverse'
                  : 'text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'}
              }`}
              aria-current={getActiveItem('workspace') ? 'page' : undefined}
            >
              <span className="text-xl flex-shrink-0">💬</span>
              <span className="font-medium text-body-sm">AI Workspace</span>
            </NavLink>
            <NavLink
              to="/darkmind"
              onClick={() => handleNavClick('darkmind')}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                getActiveItem('darkmind') || getActiveItem('modes')
                  ? 'bg-gradient-to-r from-darkmind-accent-primary to-darkmind-accent-primary-strong text-darkmind-text-inverse hover:shadow-accent-glow text-darkmind-text-inverse'
                  : 'text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'}
              }`}
              aria-current={getActiveItem('darkmind') || getActiveItem('modes') ? 'page' : undefined}
            >
              <span className="text-xl flex-shrink-0">🎯</span>
              <span className="font-medium text-body-sm">DARKMIND</span>
            </NavLink>
          </div>
        )}

        {isCollapsed && (
          <div className="space-y-1 mt-2">
            <NavLink
              to="/workspace"
              onClick={() => handleNavClick('workspace')}
              className={`flex items-center justify-center px-3 py-2.5 rounded-lg transition-all ${
                getActiveItem('workspace')
                  ? 'bg-gradient-to-r from-darkmind-accent-primary to-darkmind-accent-primary-strong text-darkmind-text-inverse hover:shadow-accent-glow text-darkmind-text-inverse'
                  : 'text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'}
              }`}
              aria-current={getActiveItem('workspace') ? 'page' : undefined}
              title="AI Workspace"
            >
              <span className="text-xl flex-shrink-0">💬</span>
            </NavLink>
            <NavLink
              to="/darkmind"
              onClick={() => handleNavClick('darkmind')}
              className={`flex items-center justify-center px-3 py-2.5 rounded-lg transition-all ${
                getActiveItem('darkmind') || getActiveItem('modes')
                  ? 'bg-gradient-to-r from-darkmind-accent-primary to-darkmind-accent-primary-strong text-darkmind-text-inverse hover:shadow-accent-glow text-darkmind-text-inverse'
                  : 'text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'}
              }`}
              aria-current={getActiveItem('darkmind') || getActiveItem('modes') ? 'page' : undefined}
              title="DARKMIND"
            >
              <span className="text-xl flex-shrink-0">🎯</span>
            </NavLink>
          </div>
        )}
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.slice(2).map((item) => ( // Skip first two (workspace, darkmind) as they're in top section
          <NavLink
            key={item.id}
            to={item.href}
            onClick={() => handleNavClick(item.id)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
              isPathActive(item.href)
                ? 'bg-gradient-to-r from-darkmind-accent-primary to-darkmind-accent-primary-strong text-darkmind-text-inverse hover:shadow-accent-glow text-darkmind-text-inverse'
                : 'text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'
            } ${isCollapsed ? 'justify-center' : ''}`}
            title={isCollapsed ? item.label : undefined}
            aria-current={isPathActive(item.href) ? 'page' : undefined}
          >
            <span className="text-lg flex-shrink-0">{item.icon}</span>
            {!isCollapsed && <span className="font-medium text-body-sm truncate">{item.label}</span>}
          </NavLink>
        ))}

        {/* Mode Selector Section */}
        <div className="pt-4 mt-4 border-t border-darkmind-border-primary animate-in">
          <div className="flex items-center justify-between px-3 mb-3">
            {!isCollapsed && (
              <h3 className="text-xs font-semibold text-darkmind-text-tertiary uppercase tracking-wider">
                DARKMIND Modes
              </h3>
            )}
            {!isCollapsed && (
              <span className="badge badge-primary text-xs">
                {MODES.length} Modes
              </span>
            )}
          </div>
          <ModeSelector
            modes={MODES}
            selectedMode={MODES.find((m) => m.id === currentMode) || MODES[MODES.length - 1]}
            onSelectMode={handleModeSelect}
            isCollapsed={isCollapsed}
          />
        </div>
      </div>

      {/* Bottom Section - User Profile & Help */}
      <div className="border-t border-darkmind-border-primary p-3 space-y-2 animate-in">
        {/* User Profile */}
        {!isCollapsed && (
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-darkmind-bg-hover transition-colors">
            <div className="relative flex-shrink-0">
              <div className={"avatar " + avatarSize + " bg-gradient-to-br from-darkmind-accent-primary to-darkmind-accent-primary-strong text-darkmind-text-inverse"}>
                {initials}
              </div>
              <span
                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-darkmind-bg-secondary ${
                  userStatus === 'online' ? 'bg-darkmind-accent-green' :
                  userStatus === 'away' ? 'bg-darkmind-accent-orange' : 'bg-darkmind-accent-red'
                }`}
                aria-label={`Status: ${userStatus}`}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-body-sm text-darkmind-text-primary truncate">{displayName}</p>
              <div className="flex items-center gap-1">
                <span className="text-caption text-darkmind-text-tertiary truncate">{user?.email}</span>
                <span className={cn("text-caption", tierColor)}>• {tierLabel}</span>
              </div>
            </div>
            <button
              className="p-1.5 rounded-lg text-darkmind-text-tertiary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors"
              aria-label="User menu"
              onClick={() => navigate('/profile')}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </button>
          </div>
        )}

        {isCollapsed && (
          <NavLink
            to="/profile"
            onClick={() => handleNavClick('profile')}
            className="flex items-center justify-center px-3 py-2.5 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors"
            title="Profile"
            aria-label="Profile"
          >
            <div className={"avatar " + avatarSize + " bg-gradient-to-br from-darkmind-accent-primary to-darkmind-accent-primary-strong text-darkmind-text-inverse"}>
              {initials}
            </div>
          </NavLink>
        )}

        {/* Bottom Navigation Items */}
        <div className="space-y-1 pt-2 border-t border-darkmind-border-primary">
          {bottomItems.map((item) => (
            <NavLink
              key={item.id}
              to={item.href}
              onClick={() => handleNavClick(item.id)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                isPathActive(item.href)
                  ? 'bg-gradient-to-r from-darkmind-accent-primary to-darkmind-accent-primary-strong text-darkmind-text-inverse hover:shadow-accent-glow text-darkmind-text-inverse'
                  : 'text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'}
              } ${isCollapsed ? 'justify-center' : ''}`}
              title={isCollapsed ? item.label : undefined}
              aria-current={isPathActive(item.href) ? 'page' : undefined}
            >
              <span className="text-lg flex-shrink-0">{item.icon}</span>
              {!isCollapsed && <span className="font-medium text-body-sm truncate">{item.label}</span>}
            </NavLink>
          ))}
        </div>
      </div>
    </aside>
  );
}