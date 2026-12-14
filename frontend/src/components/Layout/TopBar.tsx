import { useState, useEffect, useRef, useCallback } from 'react';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { useTheme } from '@/lib/usePersistence';
import { cn } from '@/lib/utils';

// ============ ICONS (defined first) ============

const SearchIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const ChatIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const FolderIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
  </svg>
);

const BrainIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const BellIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.035-.585 1.416L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
  </svg>
);

const SettingsIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const LogoutIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
);

const BotIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const ShieldIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

const PlugIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
  </svg>
);

const PaletteIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17a4 4 0 01-4-4v-4a2 2 0 012-2h4a2 2 0 012 2v4a4 4 0 01-4 4z" />
  </svg>
);

const InfoIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const SunIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 008 0z" />
  </svg>
);

const MoonIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
  </svg>
);

const CrownIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m10-14v4m-2-2h4m-10 10v4m0-4h4m4-4v4m0 4h-4" />
  </svg>
);

const ChevronDownIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-3 h-3", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

interface TopBarProps {
  sidebarWidth: number;
  onSearch: (query: string) => void;
  isSidebarOpen?: boolean;
  onSidebarToggle?: () => void;
}

const NOTIFICATION_ITEMS: DropdownItem[] = [
  { label: 'Новое сообщение в AI Workspace', value: 'msg-1', icon: <ChatIcon className="w-4 h-4" /> },
  { label: 'Проект "DARKMIND" обновлён', value: 'proj-1', icon: <FolderIcon className="w-4 h-4" /> },
  { label: 'Синхронизация памяти завершена', value: 'mem-1', icon: <BrainIcon className="w-4 h-4" /> },
  { divider: true, label: '', value: '' },
  { label: 'Все уведомления', value: 'all', icon: <BellIcon className="w-4 h-4" /> },
];

const SETTINGS_MENU_ITEMS: DropdownItem[] = [
  { label: 'Модели и провайдеры', value: 'models', icon: <BotIcon className="w-4 h-4" /> },
  { label: 'Память и данные', value: 'memory', icon: <BrainIcon className="w-4 h-4" /> },
  { label: 'Безопасность', value: 'security', icon: <ShieldIcon className="w-4 h-4" /> },
  { label: 'Интеграция (MCP)', value: 'mcp', icon: <PlugIcon className="w-4 h-4" /> },
  { label: 'Внешний вид', value: 'appearance', icon: <PaletteIcon className="w-4 h-4" /> },
  { label: 'Уведомления', value: 'notifications', icon: <BellIcon className="w-4 h-4" /> },
  { divider: true, label: '', value: '' },
  { label: 'О приложении', value: 'about', icon: <InfoIcon className="w-4 h-4" /> },
];

const USER_MENU_ACTIONS: DropdownItem[] = [
  { label: 'Настройки', value: 'settings', icon: <SettingsIcon className="w-4 h-4" /> },
  { divider: true, label: '', value: '' },
  { label: 'Выйти', value: 'signout', icon: <LogoutIcon className="w-4 h-4" />, danger: true },
];

// Custom User Menu with combined profile block
function UserMenu({ onClose }: { onClose: () => void }) {
  const userRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleAction = (value: string) => {
    if (value === 'profile') window.location.href = '/profile';
    else if (value === 'settings') window.location.href = '/settings';
    else if (value === 'signout') console.log('Sign out requested');
    setIsOpen(false);
    onClose();
  };

  return (
    <div ref={userRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-1.5 rounded-lg hover:bg-darkmind-bg-hover transition-colors flex items-center gap-2"
        aria-label="Меню пользователя"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {/* Combined Profile Block - clickable, navigates to profile */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            window.location.href = '/profile';
          }}
          className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-darkmind-bg-hover/50 transition-colors w-full text-left"
          aria-label="Профиль"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-darkmind-accent-purple to-darkmind-accent-blue flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0 flex flex-col items-start">
            <span className="font-medium text-body-sm text-darkmind-text-primary truncate">Exostrider</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <CrownIcon className="w-3 h-3 text-darkmind-accent-purple" />
              <span className="text-caption text-darkmind-text-secondary">Профессиональный уровень</span>
            </div>
            <span className="text-caption text-darkmind-text-tertiary">Подписка Pro • Ур. 12</span>
          </div>
          <ChevronDownIcon className="text-darkmind-text-tertiary flex-shrink-0" />
        </button>
      </button>

      {isOpen && (
        <div
          className="fixed z-dropdown right-0 mt-1 min-w-[280px] bg-darkmind-bg-secondary rounded-lg border border-darkmind-border-primary shadow-lg animate-in fade-in zoom-in-95 duration-150"
          role="menu"
          tabIndex={-1}
        >
          {USER_MENU_ACTIONS.map((item, index) => {
            if (item.divider) {
              return <div key={`divider-${index}`} className="h-px bg-darkmind-border-primary my-1" role="separator" />;
            }
            return (
              <button
                key={item.value}
                type="button"
                role="menuitem"
                tabIndex={-1}
                disabled={item.disabled}
                onClick={() => {
                  if (!item.disabled) handleAction(item.value);
                }}
                className={cn(
                  'w-full px-4 py-2.5 text-left text-sm transition-colors flex items-center gap-3',
                  'focus:outline-none focus:bg-darkmind-bg-hover',
                  item.danger
                    ? 'text-red-400 hover:bg-red-500/10'
                    : 'text-darkmind-text-primary hover:bg-darkmind-bg-hover',
                  item.disabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function TopBar({ sidebarWidth, onSearch, isSidebarOpen, onSidebarToggle }: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [isSmallMobile, setIsSmallMobile] = useState(false);
  const [showSearchShortcut, setShowSearchShortcut] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [theme, setTheme] = useTheme();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      setIsSmallMobile(window.innerWidth <= 480);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Focus mobile search input when modal opens
  useEffect(() => {
    if (isMobileSearchOpen) {
      setTimeout(() => mobileSearchInputRef.current?.focus(), 100);
    }
  }, [isMobileSearchOpen]);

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
  }, []);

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
            aria-label={isSidebarOpen ? 'Закрыть боковую панель' : 'Открыть боковую панель'}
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

      {/* Center: Global Search - Desktop/Tablet */}
      <form onSubmit={handleSearchSubmit} className="flex-1 max-w-2xl mx-4 lg:mx-8 relative hidden sm:block">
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
            placeholder="Поиск по всему DARKMIND..."
            className="w-full pl-10 pr-12 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-xl text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent transition-all"
            aria-label="Глобальный поиск"
            aria-describedby="search-shortcut"
          />
          {showSearchShortcut && (
            <span id="search-shortcut" className="absolute right-3 top-1/2 -translate-y-1/2 text-caption text-darkmind-text-tertiary bg-darkmind-bg-secondary px-2 py-0.5 rounded animate-in">
              Ctrl+K
            </span>
          )}
        </div>
      </form>

      {/* Mobile Search Button - for 481px-767px */}
      {isMobile && !isSmallMobile && (
        <button
          onClick={() => searchInputRef.current?.focus()}
          className="p-2 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors lg:hidden mx-2"
          aria-label="Поиск"
        >
          <SearchIcon className="w-5 h-5" />
        </button>
      )}

      {/* Small Mobile (≤480px) - Search icon opens fullscreen modal */}
      {isSmallMobile && (
        <button
          onClick={() => setIsMobileSearchOpen(true)}
          className="p-2 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors lg:hidden mx-2"
          aria-label="Поиск"
        >
          <SearchIcon className="w-5 h-5" />
        </button>
      )}

      {/* Fullscreen Mobile Search Modal (≤480px) */}
      {isSmallMobile && isMobileSearchOpen && (
        <div className="fixed inset-0 z-[1000] bg-darkmind-bg-primary flex flex-col animate-in fade-in duration-200" role="search" aria-label="Полноэкранный поиск">
          <div className="flex items-center gap-3 p-4 border-b border-darkmind-border-primary">
            <button
              onClick={() => setIsMobileSearchOpen(false)}
              className="p-2 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors flex-shrink-0"
              aria-label="Закрыть поиск"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <form onSubmit={handleSearchSubmit} className="flex-1 relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-darkmind-text-tertiary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                ref={mobileSearchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по всему DARKMIND..."
                className="w-full pl-10 pr-4 py-3 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-xl text-darkmind-text-primary placeholder-darkmind-text-tertiary text-base focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent"
                aria-label="Глобальный поиск"
                autoFocus
              />
            </form>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {/* Search results would go here */}
            <div className="text-center text-darkmind-text-tertiary py-8">
              <p className="text-body-sm">Начните вводить запрос для поиска</p>
            </div>
          </div>
        </div>
      )}

      {/* Right: Theme toggle + Notifications + Settings + User Menu */}
      <div className="flex items-center gap-1 ml-4">
        {/* Theme Toggle */}
        <button
          onClick={() => {
            const next = theme === 'system' ? 'dark' : theme === 'dark' ? 'light' : 'system';
            setTheme(next);
          }}
          className="p-2.5 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors"
          aria-label="Переключение темы оформления"
          title={theme === 'system' ? 'Системная тема' : theme === 'dark' ? 'Тёмная тема' : 'Светлая тема'}
        >
          {theme === 'light' ? (
            <MoonIcon className="w-5 h-5" />
          ) : (
            <SunIcon className="w-5 h-5" />
          )}
        </button>

        {/* Notifications */}
        <Dropdown
          trigger={
            <button
              className="p-2.5 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors relative"
              aria-label="Уведомления"
            >
              <BellIcon className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-darkmind-accent-red rounded-full" aria-hidden="true" />
            </button>
          }
          items={NOTIFICATION_ITEMS}
          onSelect={handleNotificationSelect}
          placement="bottom"
          align="end"
          width={360}
        />

        {/* Settings */}
        <Dropdown
          trigger={
            <button
              className="p-2.5 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors"
              aria-label="Настройки"
            >
              <SettingsIcon className="w-5 h-5" />
            </button>
          }
          items={SETTINGS_MENU_ITEMS}
          onSelect={(v) => console.log('Setting:', v)}
          placement="bottom"
          align="end"
          width={240}
        />

        {/* User Menu with Combined Profile Block */}
        <UserMenu onClose={() => {}} />
      </div>
    </header>
  );
}