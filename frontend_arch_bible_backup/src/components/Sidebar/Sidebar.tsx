import {
  LayoutDashboard,
  BookOpen,
  FolderKanban,
  Library,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { NavItem } from '@/lib/utils';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  activeItem: string;
  onItemClick: (itemId: string) => void;
  mode: 'workspace' | 'darkmind';
  onModeChange: (mode: 'workspace' | 'darkmind') => void;
}

const navigationItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: 'learning', label: 'Learning Paths', icon: <BookOpen className="w-5 h-5" /> },
  { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-5 h-5" /> },
  { id: 'knowledge', label: 'Knowledge Base', icon: <Library className="w-5 h-5" /> },
];

const bottomItems: NavItem[] = [
  { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  { id: 'help', label: 'Help & Docs', icon: <HelpCircle className="w-5 h-5" /> },
];

export function Sidebar({
  isCollapsed,
  onToggle,
  activeItem,
  onItemClick,
  mode,
  onModeChange,
}: SidebarProps) {
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-sticky flex flex-col bg-darkmind-bg-secondary border-r border-darkmind-border-primary transition-all duration-normal',
        isCollapsed ? 'w-16' : 'w-64'
      )}
      style={{ height: '100vh' }}
      aria-label="Main navigation"
    >
      {/* Logo / Brand */}
      <div className="flex items-center justify-between h-14 px-3 border-b border-darkmind-border-primary">
        {!isCollapsed && (
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-darkmind-accent-purpleLight">
              <span className="text-darkmind-accent-purple font-bold text-h6">D</span>
            </div>
            <span className="font-semibold text-body truncate">DARKMIND</span>
          </div>
        )}
        <button
          onClick={onToggle}
          className={cn(
            'p-1.5 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors duration-fast flex-shrink-0',
            isCollapsed && 'mx-auto'
          )}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!isCollapsed}
        >
          {isCollapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mode Switcher */}
      <div className={cn('px-3 py-2 border-b border-darkmind-border-primary', isCollapsed && 'px-2')}>
        <div className="flex gap-1" role="radiogroup" aria-label="Application mode">
          <button
            role="radio"
            aria-checked={mode === 'workspace'}
            onClick={() => onModeChange('workspace')}
            className={cn(
              'mode-badge flex-1 justify-center',
              mode === 'workspace' ? 'mode-badge-active' : 'mode-badge-inactive',
              isCollapsed && 'px-2'
            )}
            title="AI Workspace"
          >
            {!isCollapsed && <span>AI Workspace</span>}
            <span className="w-4 h-4 rounded-full bg-darkmind-accent-blue" aria-hidden="true" />
          </button>
          <button
            role="radio"
            aria-checked={mode === 'darkmind'}
            onClick={() => onModeChange('darkmind')}
            className={cn(
              'mode-badge flex-1 justify-center',
              mode === 'darkmind' ? 'mode-badge-active' : 'mode-badge-inactive',
              isCollapsed && 'px-2'
            )}
            title="DARKMIND Mode"
          >
            {!isCollapsed && <span>DARKMIND</span>}
            <span className="w-4 h-4 rounded-full bg-darkmind-accent-purple" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-1" aria-label="Main navigation">
        {navigationItems.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            isActive={activeItem === item.id}
            isCollapsed={isCollapsed}
            onClick={() => onItemClick(item.id)}
          />
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="px-2 pb-3 border-t border-darkmind-border-primary">
        <nav className="space-y-1" aria-label="Secondary navigation">
          {bottomItems.map((item) => (
            <SidebarItem
              key={item.id}
              item={item}
              isActive={activeItem === item.id}
              isCollapsed={isCollapsed}
              onClick={() => onItemClick(item.id)}
            />
          ))}
        </nav>
      </div>
    </aside>
  );
}

interface SidebarItemProps {
  item: NavItem;
  isActive: boolean;
  isCollapsed: boolean;
  onClick: () => void;
}

function SidebarItem({ item, isActive, isCollapsed, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'sidebar-item w-full text-left',
        isActive && 'sidebar-item-active',
        item.disabled && 'opacity-50 cursor-not-allowed'
      )}
      disabled={item.disabled}
      aria-current={isActive ? 'page' : undefined}
      title={isCollapsed ? item.label : undefined}
    >
      <span aria-hidden="true">{item.icon}</span>
      {!isCollapsed && <span className="truncate">{item.label}</span>}
      {item.badge && !isCollapsed && (
        <span className="ml-auto px-1.5 py-0.5 text-caption bg-darkmind-accent-blueLight text-darkmind-accent-blue rounded-full">
          {item.badge}
        </span>
      )}
    </button>
  );
}