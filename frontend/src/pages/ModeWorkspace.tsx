import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { NavLink } from 'react-router-dom';

const BrainIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const ZapIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const SettingsIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const ArrowLeftIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const MessageSquareIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h4m4 0h4m-4 0a2 2 0 100 4 2 2 0 000-4zm0-4a2 2 0 110 4 2 2 0 010-4zm-6 8a2 2 0 100-4 2 2 0 000 4zm4-4a2 2 0 110-4 2 2 0 010 4z" />
  </svg>
);

const PlayIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const TerminalIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const GlobeIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
  </svg>
);

const DatabaseIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
  </svg>
);

const LayersIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

interface Tool {
  icon: React.ReactNode;
  label: string;
  description: string;
  enabled: boolean;
}

interface ModeConfig {
  id: 'workspace' | 'darkmind';
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ReactNode;
  accentColor: string;
  accentLight: string;
  tools: Tool[];
}

const modes: ModeConfig[] = [
  {
    id: 'workspace',
    label: 'AI Workspace',
    shortLabel: 'Workspace',
    description: 'Конвенциональный чат с ИИ. Общение, анализ, кодинг, обучение с полным контролем.',
    icon: <BrainIcon />,
    accentColor: 'accent-purple',
    accentLight: 'accent-purple-light',
    tools: [
      { icon: <MessageSquareIcon />, label: 'Чат', description: 'Диалог с сохранением контекста', enabled: true },
      { icon: <SettingsIcon />, label: 'Параметры модели', description: 'Температура, токены, системный промпт', enabled: true },
      { icon: <DatabaseIcon />, label: 'Контекст проектов', description: 'Подключение проектов и памяти', enabled: true },
      { icon: <GlobeIcon />, label: 'Веб-поиск', description: 'Поиск информации в интернете', enabled: true },
    ],
  },
  {
    id: 'darkmind',
    label: 'DARKMIND (Автономный)',
    shortLabel: 'DARKMIND',
    description: 'Мультиагентная система для автономного выполнения сложных задач без постоянного контроля.',
    icon: <ZapIcon />,
    accentColor: 'accent-orange',
    accentLight: 'accent-orange-light',
    tools: [
      { icon: <PlayIcon />, label: 'Автономные задачи', description: 'Постановка целей и делегирование', enabled: true },
      { icon: <TerminalIcon />, label: 'Код и файлы', description: 'Чтение, запись, рефакторинг файлов', enabled: true },
      { icon: <LayersIcon />, label: 'MCP серверы', description: 'Unreal, Blender, GitHub, Filesystem', enabled: true },
      { icon: <DatabaseIcon />, label: 'Долгосрочная память', description: 'Накопление знаний между сессиями', enabled: true },
    ],
  },
];

export default function ModeWorkspace() {
  const { modeId } = useParams<{ modeId: string }>();
  const navigate = useNavigate();

  const mode = modes.find((m) => m.id === modeId) || modes[0];
  const [selectedMode, setSelectedMode] = useState<ModeConfig>(mode);

  const handleModeSelect = (modeId: string) => {
    const newMode = modes.find((m) => m.id === modeId);
    if (newMode) {
      setSelectedMode(newMode);
      navigate(`/mode/${modeId}`);
    }
  };

  return (
    <div className="min-h-screen bg-darkmind-bg-primary flex">
      {/* Sidebar */}
      <div className="w-64 bg-darkmind-bg-secondary border-r border-darkmind-border-primary flex flex-col transition-all duration-normal">
        <div className="flex items-center justify-between h-14 px-3 border-b border-darkmind-border-primary">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-darkmind-accent-purple-light">
            <span className="text-darkmind-accent-purple font-bold text-h6">DARKMIND</span>
          </div>
          <NavLink
            to="/darkmind/hub"
            className="p-1.5 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors"
            title="Вернуться в Hub"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </NavLink>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {modes.map((m) => (
            <NavLink
              key={m.id}
              to={`/mode/${m.id}`}
              className={cn(
                'flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200',
                selectedMode.id === m.id
                  ? `bg-[var(--color-${m.accentLight})] border border-[var(--color-${m.accentColor})]`
                  : 'hover:bg-darkmind-bg-hover text-darkmind-text-secondary'
              )}
              onClick={() => handleModeSelect(m.id)}
            >
              <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0", selectedMode.id === m.id
                ? `bg-[var(--color-${m.accentColor})] text-darkmind-bg-primary`
                : `bg-darkmind-bg-tertiary text-darkmind-text-secondary`
              )}>
                {m.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn("font-medium truncate", selectedMode.id === m.id ? 'text-darkmind-text-primary' : 'text-darkmind-text-secondary')}>
                  {m.shortLabel}
                </p>
                <p className="text-xs truncate text-darkmind-text-tertiary">{m.description.slice(0, 40)}...</p>
              </div>
              {selectedMode.id === m.id && (
                <div className={cn("w-2 h-2 rounded-full", `bg-[var(--color-${m.accentColor})]`)} />
              )}
            </NavLink>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="p-4 border-t border-darkmind-border-primary space-y-2">
          <NavLink
            to="/workspace"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-accent-purple transition-colors"
          >
            <MessageSquareIcon className="w-4 h-4" />
            <span>AI Workspace</span>
          </NavLink>
          <NavLink
            to="/darkmind"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-accent-orange transition-colors"
          >
            <ZapIcon className="w-4 h-4" />
            <span>DARKMIND</span>
          </NavLink>
          <NavLink
            to="/darkmind/hub"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-darkmind-text-tertiary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors"
          >
            <BrainIcon className="w-4 h-4" />
            <span>DARKMIND Hub</span>
          </NavLink>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          {/* Mode Header */}
          <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center gap-4 mb-4">
              <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center", `bg-[var(--color-${selectedMode.accentLight})] text-[var(--color-${selectedMode.accentColor})]`)}>
                {selectedMode.icon}
              </div>
              <div>
                <h1 className="text-h2 font-bold text-darkmind-text-primary">{selectedMode.label}</h1>
                <p className="text-darkmind-text-secondary mt-1">{selectedMode.description}</p>
              </div>
            </div>
            <div className="h-px bg-gradient-to-r from-transparent via-darkmind-border-primary to-transparent" />
          </div>

          {/* Tools Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {selectedMode.tools.map((tool, index) => (
              <Card
                key={index}
                variant={tool.enabled ? 'elevated' : 'outlined'}
                className={cn(
                  'p-5 h-full transition-all duration-200',
                  tool.enabled
                    ? 'hover:border-darkmind-accent-purple/30 cursor-pointer'
                    : 'opacity-50 cursor-not-allowed'
                )}
              >
                <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center mb-4", tool.enabled
                  ? `bg-[var(--color-${selectedMode.accentLight})] text-[var(--color-${selectedMode.accentColor})]`
                  : 'bg-darkmind-bg-tertiary text-darkmind-text-tertiary'
                )}>
                  {tool.icon}
                </div>
                <h3 className={cn("font-semibold mb-1", tool.enabled ? 'text-darkmind-text-primary' : 'text-darkmind-text-tertiary')}>
                  {tool.label}
                </h3>
                <p className={cn("text-sm", tool.enabled ? 'text-darkmind-text-secondary' : 'text-darkmind-text-tertiary')}>
                  {tool.description}
                </p>
                {!tool.enabled && (
                  <span className="inline-block mt-3 px-2 py-0.5 text-xs bg-darkmind-bg-tertiary text-darkmind-text-tertiary rounded">
                    В разработке
                  </span>
                )}
              </Card>
            ))}
          </div>

          {/* Mode-Specific Content */}
          <div className="mt-10 animate-in fade-in slide-in-from-bottom-4 duration-300" style={{ animationDelay: '100ms' }}>
            {selectedMode.id === 'workspace' ? (
              <WorkspaceContent />
            ) : (
              <DarkmindContent />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkspaceContent() {
  return (
    <div className="space-y-6">
      <Card variant="elevated" className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-darkmind-accent-purple-light flex items-center justify-center text-darkmind-accent-purple">
            <MessageSquareIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-h4 font-semibold text-darkmind-text-primary">Быстрый старт в AI Workspace</h2>
            <p className="text-sm text-darkmind-text-secondary">Начните диалог с ИИ прямо сейчас</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Button variant="outline" className="text-left p-4 h-auto justify-start gap-3" onClick={() => window.location.href = '/workspace'}>
            <MessageSquareIcon className="w-5 h-5 text-darkmind-accent-purple" />
            <div>
              <p className="font-medium text-darkmind-text-primary">Новый чат</p>
              <p className="text-xs text-darkmind-text-tertiary">Начать новый диалог</p>
            </div>
          </Button>
          <Button variant="outline" className="text-left p-4 h-auto justify-start gap-3" onClick={() => window.location.href = '/workspace'}>
            <DatabaseIcon className="w-5 h-5 text-darkmind-accent-blue" />
            <div>
              <p className="font-medium text-darkmind-text-primary">Подключить проект</p>
              <p className="text-xs text-darkmind-text-tertiary">Добавить контекст проекта</p>
            </div>
          </Button>
          <Button variant="outline" className="text-left p-4 h-auto justify-start gap-3" onClick={() => window.location.href = '/settings'}>
            <SettingsIcon className="w-5 h-5 text-darkmind-accent-green" />
            <div>
              <p className="font-medium text-darkmind-text-primary">Настроить модель</p>
              <p className="text-xs text-darkmind-text-tertiary">Параметры ИИ</p>
            </div>
          </Button>
        </div>
      </Card>

      <Card variant="outlined" className="p-6 border-darkmind-accent-purple/20 bg-darkmind-accent-purple-light/10">
        <h3 className="font-semibold text-darkmind-text-primary mb-3 flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-darkmind-accent-purple" />
          Советы по эффективной работе
        </h3>
        <ul className="space-y-2 text-sm text-darkmind-text-secondary">
          <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-darkmind-accent-purple" /> Используйте <kbd className="px-1.5 py-0.5 bg-darkmind-bg-tertiary rounded text-darkmind-text-primary text-xs">Ctrl + K</kbd> для быстрого поиска</li>
          <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-darkmind-accent-purple" /> Прикрепляйте проекты для контекста</li>
          <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-darkmind-accent-purple" /> Настройте системный промпт под задачу</li>
          <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-darkmind-accent-purple" /> Сохраняйте важные диалоги в память</li>
        </ul>
      </Card>
    </div>
  );
}

function DarkmindContent() {
  return (
    <div className="space-y-6">
      <Card variant="elevated" className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-darkmind-accent-orange-light flex items-center justify-center text-darkmind-accent-orange">
            <PlayIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-h4 font-semibold text-darkmind-text-primary">Запуск автономной задачи</h2>
            <p className="text-sm text-darkmind-text-secondary">Опишите цель — DARKMIND спланирует и выполнит</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Button variant="outline" className="text-left p-4 h-auto justify-start gap-3" onClick={() => window.location.href = '/darkmind'}>
            <PlayIcon className="w-5 h-5 text-darkmind-accent-orange" />
            <div>
              <p className="font-medium text-darkmind-text-primary">Новая задача</p>
              <p className="text-xs text-darkmind-text-tertiary">Поставить цель DARKMIND</p>
            </div>
          </Button>
          <Button variant="outline" className="text-left p-4 h-auto justify-start gap-3" onClick={() => window.location.href = '/darkmind'}>
            <LayersIcon className="w-5 h-5 text-darkmind-accent-blue" />
            <div>
              <p className="font-medium text-darkmind-text-primary">MCP серверы</p>
              <p className="text-xs text-darkmind-text-tertiary">Настроить инструменты</p>
            </div>
          </Button>
          <Button variant="outline" className="text-left p-4 h-auto justify-start gap-3" onClick={() => window.location.href = '/projects'}>
            <DatabaseIcon className="w-5 h-5 text-darkmind-accent-green" />
            <div>
              <p className="font-medium text-darkmind-text-primary">Выбрать проект</p>
              <p className="text-xs text-darkmind-text-tertiary">Контекст для задачи</p>
            </div>
          </Button>
        </div>
      </Card>

      <Card variant="outlined" className="p-6 border-darkmind-accent-orange/20 bg-darkmind-accent-orange-light/10">
        <h3 className="font-semibold text-darkmind-text-primary mb-3 flex items-center gap-2">
          <ZapIcon className="w-5 h-5 text-darkmind-accent-orange" />
          Как работает DARKMIND
        </h3>
        <div className="grid gap-3 sm:grid-cols-4 text-sm">
          {[
            { step: '1', title: 'Планирование', desc: 'Декомпозиция цели на шаги', color: 'accent-purple' },
            { step: '2', title: 'Исполнение', desc: 'Агенты выполняют подзадачи', color: 'accent-blue' },
            { step: '3', title: 'Верификация', desc: 'Проверка результатов', color: 'accent-green' },
            { step: '4', title: 'Коррекция', desc: 'Исправление ошибок', color: 'accent-orange' },
          ].map((s) => (
            <div key={s.step} className="text-center p-3 bg-darkmind-bg-secondary/50 rounded-lg">
              <div className={cn("w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 font-bold text-darkmind-bg-primary", `bg-[var(--color-${s.color})]`)}>
                {s.step}
              </div>
              <p className="font-medium text-darkmind-text-primary">{s.title}</p>
              <p className="text-xs text-darkmind-text-tertiary">{s.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}