import { NavLink, useLocation } from 'react-router-dom';
import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/Modal';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

type AppMode = 'ai-workspace' | 'darkmind';

// ============ ICONS (defined first to avoid hoisting issues) ============

const HomeIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const FolderIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
  </svg>
);

const BrainIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);


const SettingsIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const PlugIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
  </svg>
);

const HelpIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const CrownIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m10-14v4m-2-2h4m-10 10v4m0-4h4m4-4v4m0 4h-4" />
  </svg>
);

const ChevronDownIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-3 h-3", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

const BookOpenIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2 12h20M7 3l10 10L17 3M12 18l10-10L12 2m-1 16l-10 10L2 8" />
  </svg>
);

const FileIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707L15.414 6H13a1 1 0 01-1-1H7a1 1 0 00-1 1v14a2 2 0 012 2z" />
  </svg>
);

const ChartIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 012 2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 00-2 2z" />
  </svg>
);

const ChatWorkspaceIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const BrainCircuitIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6l0 3M9 9l6 0M12 15l0 3" />
  </svg>
);

// Navigation sections
const modeItems = [
  { id: 'ai-workspace', label: 'AI Workspace', icon: ChatWorkspaceIcon, href: '/workspace', description: 'Обычный ИИ-клиент, выбор модели' },
  { id: 'darkmind', label: 'DARKMIND', icon: BrainCircuitIcon, href: '/darkmind', description: 'Самостоятельная интеллектуальная система' },
];

const navSections = [
  {
    id: 'main',
    label: 'Основное',
    items: [
      { id: 'home', label: 'Главная', icon: HomeIcon, href: '/' },
      { id: 'projects', label: 'Проекты', icon: FolderIcon, href: '/projects' },
      { id: 'memory', label: 'Память', icon: BrainIcon, href: '/knowledge' },
      { id: 'learning', label: 'Обучение', icon: BookOpenIcon, href: '/learning' },
      { id: 'files', label: 'Файлы', icon: FileIcon, href: '/files' },
      { id: 'analytics', label: 'Аналитика', icon: ChartIcon, href: '/analytics' },
      { id: 'plugins', label: 'Плагины и МСР', icon: PlugIcon, href: '/plugins' },
      { id: 'help', label: 'Справка', icon: HelpIcon, href: '/help' },
    ],
  },
  {
    id: 'advanced',
    label: 'Дополнительно',
    items: [
      { id: 'settings', label: 'Настройки', icon: SettingsIcon, href: '/settings' },
    ],
  },
];

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  isOpen: boolean;
  onClose: () => void;
  activeMode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

export function Sidebar({
  isCollapsed,
  onToggle,
  isOpen,
  onClose,
  activeMode,
  onModeChange
}: SidebarProps) {
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUrl(URL.createObjectURL(file));
    setShowAvatarModal(false);
    e.target.value = '';
  };

  const subscriptionTiers = [
    {
      id: 'free' as const,
      name: 'Free',
      price: '0 ₽/мес',
      description: 'Базовый доступ к DARKMIND',
      features: ['Базовые запросы', 'История сообщений', 'Экспорт чатов'],
    },
    {
      id: 'lite' as const,
      name: 'Lite',
      price: '299 ₽/мес',
      description: 'Для комфортной повседневной работы',
      features: ['Всё из Free', 'Приоритетная очередь', 'Больше токенов'],
    },
    {
      id: 'pro' as const,
      name: 'Pro',
      price: '799 ₽/мес',
      description: 'Полный набор функций для команд',
      features: ['Всё из Lite', 'Режим DARKMIND', 'Обучение на файлах', 'Аналитика в реальном времени'],
    },
    {
      id: 'ultra' as const,
      name: 'Ultra',
      price: '1 999 ₽/мес',
      description: 'Безлимит и приоритетная поддержка',
      features: ['Всё из Pro', 'Безлимит запросов', 'Приватные модели', 'Поддержка 24/7'],
    },
  ];

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const isActive = (href: string) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname === href || location.pathname.startsWith(href + '/');
  };

  const sidebarWidth = isCollapsed ? 72 : 280;
  const mobileClasses = isMobile
    ? `fixed inset-y-0 left-0 z-[800] transform transition-transform duration-300 ease-in-out lg:static lg:z-auto lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`
    : '';

  return (
    <aside
      className={cn(
        'bg-darkmind-bg-secondary border-r border-darkmind-border-primary flex flex-col',
        `w-[${sidebarWidth}px]`,
        mobileClasses
      )}
      role="navigation"
      aria-label="Главная навигация"
      style={{ boxShadow: isMobile && isOpen ? 'var(--shadow-xl)' : 'none' }}
    >
      {/* Top: Logo + Mode Switcher + Toggle */}
      <div className="flex flex-col border-b border-darkmind-border-primary px-3 py-4">
        {/* Logo */}
        {!isCollapsed && (
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-darkmind-accent-purple-light flex items-center justify-center flex-shrink-0">
              <span className="text-darkmind-accent-purple font-bold text-h6">D</span>
            </div>
            <span className="text-h6 font-bold text-darkmind-text-primary bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue bg-clip-text text-transparent">
              DARKMIND
            </span>
          </div>
        )}

        {/* Mode Switcher */}
        {!isCollapsed && (
          <div className="space-y-2 mb-4" role="group" aria-label="Выбор режима">
            <button
              key="ai-workspace"
              onClick={() => onModeChange('ai-workspace')}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all text-left',
                activeMode === 'ai-workspace'
                  ? 'bg-gradient-to-r from-darkmind-accent-purple-light to-darkmind-accent-blue-light border border-darkmind-accent-purple/30'
                  : 'bg-darkmind-bg-tertiary/50 hover:bg-darkmind-bg-hover border border-transparent',
              )}
              title="Обычный ИИ-клиент, выбор модели"
            >
              <div className={cn(
                'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                activeMode === 'ai-workspace'
                  ? 'bg-darkmind-accent-purple'
                  : 'bg-darkmind-bg-secondary'
              )}>
                <ChatWorkspaceIcon className={cn("w-5 h-5", activeMode === 'ai-workspace' ? 'text-darkmind-text-inverse' : 'text-darkmind-text-secondary')} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn("font-semibold text-body-sm truncate", activeMode === 'ai-workspace' ? 'text-darkmind-accent-purple' : 'text-darkmind-text-primary')}>
                  AI Workspace
                </p>
                <p className={cn("text-xs truncate", activeMode === 'ai-workspace' ? 'text-darkmind-accent-purple/80' : 'text-darkmind-text-tertiary')}>
                  Обычный ИИ-клиент, выбор модели
                </p>
              </div>
            </button>

            <button
              key="collapse"
              onClick={onToggle}
              className="w-10 h-10 rounded-lg flex items-center justify-center bg-darkmind-bg-tertiary hover:bg-darkmind-bg-hover transition-colors"
              aria-label={isCollapsed ? 'Раскрыть боковую панель' : 'Свернуть боковую панель'}
            >
              <svg className="w-4 h-4 text-darkmind-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isCollapsed ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                )}
              </svg>
            </button>

            <button
              key="darkmind"
              onClick={() => onModeChange('darkmind')}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all text-left',
                activeMode === 'darkmind'
                  ? 'bg-gradient-to-r from-darkmind-accent-purple-light to-darkmind-accent-blue-light border border-darkmind-accent-purple/30'
                  : 'bg-darkmind-bg-tertiary/50 hover:bg-darkmind-bg-hover border border-transparent',
              )}
              title="Самостоятельная интеллектуальная система"
            >
              <div className={cn(
                'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                activeMode === 'darkmind'
                  ? 'bg-darkmind-accent-purple'
                  : 'bg-darkmind-bg-secondary'
              )}>
                <BrainCircuitIcon className={cn("w-5 h-5", activeMode === 'darkmind' ? 'text-darkmind-text-inverse' : 'text-darkmind-text-secondary')} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn("font-semibold text-body-sm truncate", activeMode === 'darkmind' ? 'text-darkmind-accent-purple' : 'text-darkmind-text-primary')}>
                  DARKMIND
                </p>
                <p className={cn("text-xs truncate", activeMode === 'darkmind' ? 'text-darkmind-accent-purple/80' : 'text-darkmind-text-tertiary')}>
                  Самостоятельная интеллектуальная система
                </p>
              </div>
            </button>
          </div>
        )}

        {/* Collapsed mode indicator — toggle sits between the two mode icons */}
        {isCollapsed && (
          <div className="flex flex-col items-center gap-2 mb-4">
            {modeItems.map((mode, idx) => (
              <React.Fragment key={mode.id}>
                <button
                  onClick={() => onModeChange(mode.id as AppMode)}
                  className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center transition-all',
                    activeMode === mode.id
                      ? 'bg-gradient-to-br from-darkmind-accent-purple to-darkmind-accent-blue'
                      : 'bg-darkmind-bg-tertiary hover:bg-darkmind-bg-hover'
                  )}
                  title={mode.label}
                  aria-label={mode.label}
                >
                  <mode.icon className={cn("w-5 h-5", activeMode === mode.id ? 'text-darkmind-text-inverse' : 'text-darkmind-text-secondary')} />
                </button>
                {idx === 0 && (
                  <button
                    onClick={onToggle}
                    className="w-10 h-10 rounded-lg flex items-center justify-center bg-darkmind-bg-tertiary hover:bg-darkmind-bg-hover transition-colors"
                    aria-label={isCollapsed ? 'Раскрыть боковую панель' : 'Свернуть боковую панель'}
                  >
                    <svg className="w-4 h-4 text-darkmind-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {isCollapsed ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      )}
                    </svg>
                  </button>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-4" aria-label="Главное меню">
        {navSections.map((section) => (
          <div key={section.id}>
            {!isCollapsed && (
              <h3 className="px-3 py-1 text-xs font-semibold text-darkmind-text-tertiary uppercase tracking-wider">
                {section.label}
              </h3>
            )}
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.id}
                  to={item.href}
                  onClick={onClose}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all',
                    isActive(item.href)
                      ? 'bg-darkmind-accent-purple-light text-darkmind-accent-purple'
                      : 'text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary',
                    isCollapsed && 'justify-center'
                  )}
                  title={isCollapsed ? item.label : undefined}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                >
                  <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive(item.href) && 'text-darkmind-accent-purple')} />
                  {!isCollapsed && <span className="font-medium text-body-sm">{item.label}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom: User Profile with Subscription - Combined Block like TopBar */}
      <div className="border-t border-darkmind-border-primary p-3 flex-shrink-0 bg-darkmind-bg-secondary">
        {/* Profile button: opens avatar change modal. Stable flex layout — no shifting positioning. */}
        <button
          onClick={() => setShowAvatarModal(true)}
          className="w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-darkmind-bg-hover/50 transition-colors text-left"
          aria-label="Профиль"
        >
          <div className="relative flex-shrink-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-darkmind-accent-purple to-darkmind-accent-blue flex items-center justify-center">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Аватар" className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              )}
            </div>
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

        {/* Hidden file input for avatar upload (triggered from the avatar modal) */}
        <input
          type="file"
          accept="image/*"
          ref={avatarInputRef}
          className="hidden"
          onChange={handleAvatarChange}
        />

        <button
          onClick={() => setShowSubscriptionModal(true)}
          className="w-full mt-2 px-3 py-2 text-xs font-medium text-darkmind-accent-purple bg-darkmind-accent-purple/10 rounded-lg hover:bg-darkmind-accent-purple/20 transition-colors text-left"
        >
          Улучшить план
        </button>
      </div>

      {/* Avatar change modal */}
      <Modal
        isOpen={showAvatarModal}
        onClose={() => setShowAvatarModal(false)}
        title="Аватар"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-darkmind-accent-purple to-darkmind-accent-blue flex items-center justify-center mb-3">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Аватар" className="w-24 h-24 rounded-full object-cover" />
              ) : (
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              )}
            </div>
            <p className="text-body-sm text-darkmind-text-secondary">Текущий аватар</p>
          </div>
          <div>
            <label className="block text-body-sm text-darkmind-text-secondary mb-2">Загрузить новое фото</label>
            <p className="text-caption text-darkmind-text-tertiary">
              Нажмите «Изменить фото», чтобы выбрать файл с устройства
            </p>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowAvatarModal(false)}>
              Отмена
            </Button>
            <Button className="flex-1" onClick={() => avatarInputRef.current?.click()}>
              Изменить фото
            </Button>
          </div>
        </div>
      </Modal>

      {/* Subscription modal */}
      <Modal
        isOpen={showSubscriptionModal}
        onClose={() => setShowSubscriptionModal(false)}
        title="Выбор подписки"
        size="lg"
      >
        <div className="space-y-4">
          <p className="text-body-sm text-darkmind-text-secondary">
            Выберите подходящий тариф для работы с DARKMIND
          </p>
          <div className="grid gap-4 md:grid-cols-4">
            {subscriptionTiers.map((tier) => (
              <Card
                key={tier.id}
                variant={tier.id === 'pro' ? 'elevated' : 'outlined'}
                className={cn(
                  'flex flex-col',
                  tier.id === 'pro'
                    ? 'ring-1 ring-darkmind-accent-purple bg-darkmind-accent-purple/10'
                    : 'hover:border-darkmind-border-primary/50 transition-colors',
                )}
              >
                <div className="flex flex-col items-start gap-1">
                  {tier.id === 'pro' && (
                    <span className="text-xs font-semibold text-darkmind-accent-purple bg-darkmind-accent-purple/10 px-2 py-0.5 rounded">
                      Текущий план
                    </span>
                  )}
                  <span className="text-h5 font-semibold text-darkmind-text-primary">{tier.name}</span>
                  <span className="text-h3 font-bold text-darkmind-text-primary">{tier.price}</span>
                  <p className="text-caption text-darkmind-text-secondary leading-relaxed">{tier.description}</p>
                </div>
                <div className="mt-4 space-y-2">
                  {tier.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-2">
                      <svg className="w-3.5 h-3.5 mt-0.5 shrink-0 text-darkmind-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-body-sm text-darkmind-text-secondary">{feature}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-auto pt-4">
                  <Button
                    className="w-full"
                    variant={tier.id === 'pro' ? 'secondary' : 'primary'}
                    onClick={() => {
                      setShowSubscriptionModal(false);
                    }}
                  >
                    {tier.id === 'pro' ? 'Уже подключено' : 'Выбрать'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </Modal>
    </aside>
  );
}