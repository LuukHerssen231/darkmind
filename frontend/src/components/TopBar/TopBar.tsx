import { useState, useEffect, useRef, useCallback } from 'react';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';

interface TopBarProps {
  sidebarWidth: number;
  onSearch: (query: string) => void;
  user: {
    name: string;
    email: string;
  };
  isSidebarOpen?: boolean;
  onSidebarToggle?: () => void;
}

const NOTIFICATION_ITEMS: DropdownItem[] = [
  { label: 'New message in AI Workspace', value: 'msg-1', icon: '💬' },
  { label: 'Project "Neural Network Research" updated', value: 'proj-1', icon: '📁' },
  { label: 'Memory sync completed', value: 'mem-1', icon: '🧠' },
  { divider: true, label: '', value: '' },
  { label: 'View all notifications', value: 'all', icon: '🔔' },
];

const USER_MENU_ITEMS: DropdownItem[] = [
  { label: 'Profile', value: 'profile', icon: '👤' },
  { label: 'Settings', value: 'settings', icon: '⚙️' },
  { divider: true, label: '', value: '' },
  { label: 'Sign out', value: 'signout', icon: '🚪', danger: true },
];

export function TopBar({ sidebarWidth, onSearch, user, isSidebarOpen, onSidebarToggle }: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [showSearchShortcut, setShowSearchShortcut] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Ctrl+K shortcut for global search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setShowSearchShortcut(true);
        setTimeout(() => setShowSearchShortcut(false), 2000);
      }
      if (e.key === 'Escape') {
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery);
    }
  };

  const handleNotificationSelect = useCallback((value: string) => {
    console.log('Notification selected:', value);
    // Navigate to notification source
  }, []);

  const handleUserMenuSelect = useCallback((value: string) => {
    if (value === 'profile') {
      window.location.href = '/profile';
    } else if (value === 'settings') {
      window.location.href = '/settings';
    } else if (value === 'signout') {
      console.log('Sign out requested');
    }
  }, []);

  const userInitials = user.name.split(' ').map((n) => n[0]).join('').toUpperCase();

  return (
    <header
      className="h-14 bg-darkmind-bg-secondary border-b border-darkmind-border-primary flex items-center justify-between px-4 z-[900]"
      style={{ left: sidebarWidth, width: `calc(100% - ${sidebarWidth}px)` }}
      role="banner"
    >
      {/* Left: Logo + Mobile Sidebar Toggle */}
      <div className="flex items-center gap-4 min-w-0">
        {isMobile && onSidebarToggle && (
          <button
            onClick={onSidebarToggle}
            className="p-2 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors lg:hidden flex-shrink-0"
            aria-label={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            aria-expanded={isSidebarOpen}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isSidebarOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        )}

        {/* DARKMIND Logo */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-darkmind-accent-purple-light flex items-center justify-center flex-shrink-0">
            <span className="text-darkmind-accent-purple font-bold text-h6">D</span>
          </div>
          {!isMobile && (
            <span className="text-h6 font-bold text-darkmind-text-primary bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue bg-clip-text text-transparent">
              DARKMIND
            </span>
          )}
        </div>
      </div>

      {/* Center: Global Search */}
      <form onSubmit={handleSearchSubmit} className="flex-1 max-w-2xl mx-4 lg:mx-8 relative">
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-darkmind-text-tertiary transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setShowSearchShortcut(true)}
            onBlur={() => setTimeout(() => setShowSearchShortcut(false), 200)}
            placeholder="Search chats, projects, files, memories... (Ctrl+K)"
            className="w-full pl-10 pr-36 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-xl text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent transition-all"
            aria-label="Global search"
            aria-describedby="search-shortcut"
          />
          {showSearchShortcut && (
            <span id="search-shortcut" className="absolute right-3 top-1/2 -translate-y-1/2 text-caption text-darkmind-text-tertiary bg-darkmind-bg-secondary px-2 py-0.5 rounded animate-in">
              Ctrl+K
            </span>
          )}
        </div>
      </form>

      {/* Right: Notifications + User Menu */}
      <div className="flex items-center gap-2 ml-4">
        {/* Notifications */}
        <Dropdown
          trigger={
            <button
              className="p-2.5 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors relative"
              aria-label="Notifications"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.035-.585 1.416L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1 right-1 w-2 h-2 bg-darkmind-accent-red rounded-full" aria-hidden="true" />
            </button>
          }
          items={NOTIFICATION_ITEMS}
          onSelect={handleNotificationSelect}
          placement="bottom"
          align="end"
          width={360}
        />

        {/* User Avatar + Menu */}
        <Dropdown
          trigger={
            <button
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-darkmind-bg-hover transition-colors"
              aria-label="User menu"
              aria-expanded={false}
            >
              <div className="w-8 h-8 rounded-full bg-darkmind-accent-purple-light flex items-center justify-center flex-shrink-0">
                <span className="text-darkmind-accent-purple font-bold text-sm">{userInitials}</span>
              </div>
              <div className="hidden md:block text-left">
                <p className="text-body-sm font-medium text-darkmind-text-primary">{user.name}</p>
                <p className="text-caption text-darkmind-text-tertiary">{user.email}</p>
              </div>
              <svg className="w-4 h-4 text-darkmind-text-tertiary hidden md:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          }
          items={USER_MENU_ITEMS}
          onSelect={handleUserMenuSelect}
          placement="bottom"
          align="end"
          width={220}
        />
      </div>
    </header>
  );
}