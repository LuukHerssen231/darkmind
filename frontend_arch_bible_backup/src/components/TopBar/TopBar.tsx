import React, { useRef, useEffect, useState } from 'react';
import { Search, Bell, Moon, User, LogOut, ChevronDown, Command, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TopBarProps {
  sidebarWidth: number;
  onSearch: (query: string) => void;
  user?: {
    name: string;
    email: string;
    avatar?: string;
  };
}

export function TopBar({ sidebarWidth, onSearch, user }: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setShowUserMenu(false);
      setShowNotifications(false);
      searchRef.current?.blur();
    }
  };

  return (
    <header
      className="top-bar"
      style={{ left: sidebarWidth, width: `calc(100% - ${sidebarWidth}px)` }}
      role="banner"
    >
      <div className="h-full px-4 flex items-center gap-4">
        {/* Global Search */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-xl" onKeyDown={handleKeyDown}>
          <label htmlFor="global-search" className="sr-only">Global search</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-darkmind-text-muted" aria-hidden="true" />
            <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 text-caption bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded text-darkmind-text-muted">
              <Command className="w-3 h-3" />
              <span>K</span>
            </kbd>
            <input
              ref={searchRef}
              id="global-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search across DARKMIND…"
              className="input pl-10 pr-4"
              autoComplete="off"
              aria-label="Global search"
            />
          </div>
        </form>

        {/* Right side actions */}
        <div className="flex items-center gap-1">
          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={cn(
                'btn btn-ghost btn-icon relative',
                showNotifications && 'bg-darkmind-bg-hover'
              )}
              aria-label="Notifications"
              aria-expanded={showNotifications}
              aria-haspopup="true"
            >
              <Bell className="w-5 h-5" aria-hidden="true" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-darkmind-accent-red rounded-full" aria-hidden="true" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-72 card-elevated animate-in" role="menu">
                <div className="p-3 border-b border-darkmind-border-primary">
                  <h3 className="font-medium text-body">Notifications</h3>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  <div className="p-3 text-center text-darkmind-text-muted text-body-sm">
                    No notifications yet
                  </div>
                </div>
                <div className="p-3 border-t border-darkmind-border-primary">
                  <button className="btn btn-ghost btn-sm w-full">View all</button>
                </div>
              </div>
            )}
          </div>

          {/* Theme toggle - placeholder for future */}
          <button
            className="btn btn-ghost btn-icon"
            aria-label="Toggle theme (coming soon)"
            disabled
            title="Theme toggle - coming soon"
          >
            <Moon className="w-5 h-5" aria-hidden="true" />
          </button>

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className={cn(
                'btn btn-ghost gap-2',
                showUserMenu && 'bg-darkmind-bg-hover'
              )}
              aria-label="User menu"
              aria-expanded={showUserMenu}
              aria-haspopup="true"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  className="w-7 h-7 rounded-full"
                  aria-hidden="true"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-darkmind-accent-blueLight flex items-center justify-center">
                  <span className="text-darkmind-accent-blue font-medium text-sm">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                </div>
              )}
              {!user && <User className="w-5 h-5" aria-hidden="true" />}
              <ChevronDown className="w-4 h-4 text-darkmind-text-muted" aria-hidden="true" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 card-elevated animate-in" role="menu">
                <div className="p-3 border-b border-darkmind-border-primary">
                  <p className="font-medium text-body truncate">{user?.name || 'User'}</p>
                  <p className="text-caption text-darkmind-text-muted truncate">{user?.email || 'user@example.com'}</p>
                </div>
                <button role="menuitem" className="w-full px-3 py-2 text-left text-body text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary rounded-lg transition-colors">
                  <User className="w-4 h-4 mr-2" aria-hidden="true" />
                  Profile
                </button>
                <button role="menuitem" className="w-full px-3 py-2 text-left text-body text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary rounded-lg transition-colors">
                  <Settings className="w-4 h-4 mr-2" aria-hidden="true" />
                  Settings
                </button>
                <div className="divider my-1" />
                <button role="menuitem" className="w-full px-3 py-2 text-left text-body text-darkmind-accent-red hover:bg-darkmind-accent-redLight flex items-center gap-2">
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}