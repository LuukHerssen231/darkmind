import { useLocation } from 'react-router-dom';
import { useMemory } from '@/lib/useMemory';
import { useSettings, useLocalStorage } from '@/lib/usePersistence';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Button } from '@/components/ui';

export function RightPanel() {
  const location = useLocation();
  const isWorkspace = location.pathname === '/workspace';
  const { memories } = useMemory();
  const { settings } = useSettings();
  const [darkmindTask] = useLocalStorage<{
    title?: string;
    description?: string;
    progress?: number;
    status?: 'pending' | 'running' | 'completed';
    agents?: Array<{
      name: string;
      type: string;
      currentAction: string;
      status: 'pending' | 'running' | 'completed';
    }>;
  } | null>('darkmind-current-task', null);

  const memoryCount = Object.keys(memories).length;

  // AI Workspace content
  if (isWorkspace) {
    return (
      <aside
        className="hidden lg:flex lg:flex-col w-80 bg-darkmind-bg-secondary border-l border-darkmind-border-primary flex-shrink-0"
        aria-label="Контекстная панель AI Workspace"
      >
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Model Info */}
          <Card variant="elevated" padding="md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <svg className="w-5 h-5 text-darkmind-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                Модель
              </CardTitle>
              <CardDescription>Текущая конфигурация ИИ</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-darkmind-text-secondary">Модель</span>
                <span className="font-medium text-darkmind-text-primary">{settings.model}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-darkmind-text-secondary">Температура</span>
                <span className="font-medium text-darkmind-text-primary">{settings.temperature}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-darkmind-text-secondary">Макс. токенов</span>
                <span className="font-medium text-darkmind-text-primary">{settings.maxTokens.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-darkmind-text-secondary">Системный промпт</span>
                <span className="font-medium text-darkmind-text-primary">{settings.systemPrompt ? 'Настроен' : 'Не задан'}</span>
              </div>
            </CardContent>
          </Card>

          {/* Chat Parameters */}
          <Card variant="elevated" padding="md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <svg className="w-5 h-5 text-darkmind-accent-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Параметры чата
              </CardTitle>
              <CardDescription>Настройки текущего диалога</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked={settings.autoSave} className="w-4 h-4 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple" />
                  <span className="text-sm text-darkmind-text-secondary">Автосохранение</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked={settings.notificationsEnabled} className="w-4 h-4 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple" />
                  <span className="text-sm text-darkmind-text-secondary">Уведомления</span>
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Project Context */}
          <Card variant="elevated" padding="md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <svg className="w-5 h-5 text-darkmind-accent-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
                Контекст проекта
              </CardTitle>
              <CardDescription>Активный проект и файлы</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-darkmind-bg-tertiary/50 rounded-lg">
                <p className="font-medium text-darkmind-text-primary">Текущий проект</p>
                <p className="text-sm text-darkmind-text-secondary mt-1">Нет активного проекта</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-darkmind-text-secondary">Подключенные файлы</p>
                <p className="text-sm text-darkmind-text-tertiary">Файлов не подключено</p>
              </div>
              <Button variant="secondary" className="w-full mt-2" size="sm">
                Выбрать проект
              </Button>
            </CardContent>
          </Card>

          {/* Memory Context */}
          <Card variant="elevated" padding="md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <svg className="w-5 h-5 text-darkmind-accent-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                Память
              </CardTitle>
              <CardDescription>Доступные элементы памяти</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-darkmind-text-secondary">Всего элементов</span>
                <span className="font-bold text-h5 text-darkmind-accent-orange">{memoryCount}</span>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {Object.entries(memories).slice(0, 5).map(([key, value]) => (
                  <div key={key} className="p-2 bg-darkmind-bg-tertiary/50 rounded text-sm truncate">
                    <span className="font-medium text-darkmind-text-primary">{key}</span>
                    <span className="text-darkmind-text-secondary ml-2">{String(value).slice(0, 50)}...</span>
                  </div>
                ))}
                {memoryCount === 0 && (
                  <p className="text-sm text-darkmind-text-tertiary text-center py-2">Память пуста</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Settings */}
          <Card variant="elevated" padding="md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <svg className="w-5 h-5 text-darkmind-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Быстрые настройки
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" size="sm">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Новый чат
              </Button>
              <Button variant="outline" className="w-full justify-start" size="sm">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Очистить контекст
              </Button>
              <Button variant="outline" className="w-full justify-start" size="sm">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
                Экспорт чата
              </Button>
            </CardContent>
          </Card>
        </div>
      </aside>
    );
  }

  // DARKMIND content
  return (
    <aside
      className="hidden lg:flex lg:flex-col w-80 bg-darkmind-bg-secondary border-l border-darkmind-border-primary flex-shrink-0"
      aria-label="Панель состояния DARKMIND"
    >
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Task Status */}
        <Card variant="elevated" padding="md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-lg bg-darkmind-accent-purple-light flex items-center justify-center">
                <svg className="w-4 h-4 text-darkmind-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              Статус задачи
            </CardTitle>
            <CardDescription>Текущее выполнение DARKMIND</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {darkmindTask ? (
              <div className="space-y-3">
                <div>
                  <p className="font-medium text-darkmind-text-primary">{darkmindTask.title || 'Задача'}</p>
                  <p className="text-sm text-darkmind-text-secondary truncate mt-1">{darkmindTask.description || ''}</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-darkmind-text-secondary">Прогресс</span>
                    <span className="font-medium text-darkmind-text-primary">{darkmindTask.progress || 0}%</span>
                  </div>
                  <div className="w-full h-2 bg-darkmind-bg-tertiary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue rounded-full transition-all duration-500"
                      style={{ width: `${darkmindTask.progress || 0}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className={`w-2 h-2 rounded-full ${
                    darkmindTask.status === 'running' ? 'bg-darkmind-accent-blue animate-pulse' :
                    darkmindTask.status === 'completed' ? 'bg-darkmind-accent-green' :
                    'bg-darkmind-accent-orange'
                  }`} />
                  <span className="text-darkmind-text-secondary capitalize">{darkmindTask.status || 'pending'}</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <svg className="w-12 h-12 mx-auto text-darkmind-text-tertiary mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <p className="text-darkmind-text-secondary">Нет активной задачи</p>
                <p className="text-sm text-darkmind-text-tertiary mt-1">Перейдите на страницу DARKMIND для запуска</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* System Activity */}
        <Card variant="elevated" padding="md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <svg className="w-5 h-5 text-darkmind-accent-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Активность системы
            </CardTitle>
            <CardDescription>Мультиагентное выполнение</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {darkmindTask?.agents?.map((agent: {
                name: string;
                type: string;
                currentAction: string;
                status: 'pending' | 'running' | 'completed';
              }, idx: number) => (
                <div key={idx} className="flex items-start gap-3 p-3 bg-darkmind-bg-tertiary/50 rounded-lg">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    agent.status === 'completed' ? 'bg-darkmind-accent-green-light text-darkmind-accent-green' :
                    agent.status === 'running' ? 'bg-darkmind-accent-blue-light text-darkmind-accent-blue animate-pulse' :
                    'bg-darkmind-bg-tertiary text-darkmind-text-tertiary'
                  }`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={agent.type === 'planner' ? 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' : 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4'} />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-darkmind-text-primary text-sm">{agent.name}</p>
                    <p className="text-xs text-darkmind-text-secondary truncate">{agent.currentAction}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        agent.status === 'completed' ? 'bg-darkmind-accent-green-light text-darkmind-accent-green' :
                        agent.status === 'running' ? 'bg-darkmind-accent-blue-light text-darkmind-accent-blue' :
                        'bg-darkmind-bg-tertiary text-darkmind-text-tertiary'
                      }`}>
                        {agent.status === 'completed' ? 'Завершён' : agent.status === 'running' ? 'Выполняется' : 'Ожидание'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {!darkmindTask?.agents?.length && (
                <div className="text-center py-4">
                  <p className="text-darkmind-text-tertiary">Агенты не запущены</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Resources */}
        <Card variant="elevated" padding="md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <svg className="w-5 h-5 text-darkmind-accent-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Ресурсы
            </CardTitle>
            <CardDescription>Доступные возможности</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Веб-поиск', icon: '🌐', available: true },
                { label: 'Выполнение кода', icon: '💻', available: true },
                { label: 'Файловая система', icon: '📁', available: true },
                { label: 'База знаний', icon: '🧠', available: memoryCount > 0 },
                { label: 'MCP серверы', icon: '🔌', available: false },
                { label: 'Плагины', icon: '🧩', available: false },
              ].map((resource) => (
                <div
                  key={resource.label}
                  className={cn(
                    'p-3 rounded-lg text-center',
                    resource.available ? 'bg-darkmind-accent-green-light/20 border border-darkmind-accent-green/30' : 'bg-darkmind-bg-tertiary/50 border border-darkmind-border-primary'
                  )}
                >
                  <span className="text-xl">{resource.icon}</span>
                  <p className={cn("text-xs font-medium mt-1", resource.available ? 'text-darkmind-accent-green' : 'text-darkmind-text-tertiary')}>
                    {resource.label}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Available Capabilities */}
        <Card variant="elevated" padding="md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <svg className="w-5 h-5 text-darkmind-accent-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Возможности
            </CardTitle>
            <CardDescription>Что может сделать DARKMIND</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                'Автономное планирование задач',
                'Мультиагентное выполнение',
                'Веб-исследование и сбор данных',
                'Генерация и выполнение кода',
                'Работа с файлами и проектами',
                'Интеграция с памятью DARKMIND',
                'Использование инструментов (MCP)',
                'Саморефлексия и улучшение',
              ].map((cap, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm">
                  <svg className="w-4 h-4 text-darkmind-accent-green flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-darkmind-text-secondary">{cap}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}