import { useMode } from '@/lib/useMode';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

const ArrowRightIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
  </svg>
);

const SparklesIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m10-14v4m-2-2h4m-10 10v4m0-4h4m4-4v4m0 4h-4" />
  </svg>
);

const FolderOpenIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
  </svg>
);

const BrainCircuitIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6l0 3M9 9l6 0M12 15l0 3" />
  </svg>
);

const DatabaseIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582 4 8-4s8 1.79 8 4" />
  </svg>
);

const ZapIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const UserIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const MODES: { id: string; name: string; icon: string; description: string }[] = [
  { id: 'workspace', name: 'AI Workspace', icon: '💬', description: 'Обычный ИИ-клиент, выбор модели' },
  { id: 'darkmind', name: 'DARKMIND', icon: '🧠', description: 'Самостоятельная интеллектуальная система' },
];

export default function Dashboard() {
  const { mode } = useMode();

  const stats = [
    { label: 'Активные сессии', value: '3', icon: SparklesIcon, color: 'accent-purple', delta: '+1 за день' },
    { label: 'Проекты', value: '12', icon: FolderOpenIcon, color: 'accent-blue', delta: '+2 за неделю' },
    { label: 'Память', value: '247 ГБ', icon: DatabaseIcon, color: 'accent-green', delta: '+12%' },
    { label: 'Токены (сегодня)', value: '8.4K', icon: ZapIcon, color: 'accent-orange', delta: '≈ 342 ₽' },
  ];

  const quickActions = [
    { label: 'Новый чат с ИИ', description: 'Начать новый диалог в AI Workspace', icon: SparklesIcon, href: '/workspace', gradient: 'from-darkmind-accent-purple to-darkmind-accent-blue' },
    { label: 'Создать задачу DARKMIND', description: 'Запустить автономную задачу', icon: BrainCircuitIcon, href: '/darkmind', gradient: 'from-darkmind-accent-blue to-darkmind-accent-purple' },
    { label: 'Создать проект', description: 'Создать или управлять проектами', icon: FolderOpenIcon, href: '/projects', gradient: 'from-darkmind-accent-green to-darkmind-accent-blue' },
    { label: 'Открыть базу знаний', description: 'Просмотр памяти и контекста', icon: DatabaseIcon, href: '/knowledge', gradient: 'from-darkmind-accent-orange to-darkmind-accent-red' },
  ];

  const recentActivity = [
    { id: 1, action: 'Создан новый проект', target: 'Исследование нейросетей', time: '2 часа назад', type: 'project', emoji: '📁' },
    { id: 2, action: 'Завершён чат', target: 'Режим Учитель — Планирование уроков', time: '5 часов назад', type: 'chat', emoji: '💬' },
    { id: 3, action: 'Сохранён элемент памяти', target: 'Заметки по трансформерам', time: '1 день назад', type: 'memory', emoji: '🧠' },
    { id: 4, action: 'Сменён режим', target: 'AI Workspace → DARKMIND', time: '2 дня назад', type: 'mode', emoji: '🔄' },
  ];

  const currentModeInfo = MODES.find((m) => m.id === mode) || MODES[0];
  const currentModeColor = mode === 'workspace' ? 'accent-purple' : 'accent-blue';

  return (
    <div className="min-h-screen bg-darkmind-bg-primary">
      <div className="max-w-7xl mx-auto px-6 space-y-6">
        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-2xl border border-darkmind-border-primary bg-darkmind-bg-secondary">
          <div className="absolute inset-0 -z-10 opacity-40">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-darkmind-accent-purple/20 rounded-full blur-[120px] -translate-y-1/3 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-darkmind-accent-blue/20 rounded-full blur-[120px] translate-y-1/3 -translate-x-1/3" />
          </div>

          <div className="grid lg:grid-cols-2 gap-6 lg:gap-8 p-6 lg:p-8 items-center">
            {/* Text content */}
            <div className="space-y-4">
              <h1 className="text-[48px] font-bold text-darkmind-text-primary tracking-tight leading-[1.1]">
                Добро пожаловать в{' '}
                <span className="text-transparent bg-gradient-to-r from-darkmind-accent-purple via-darkmind-accent-blue to-darkmind-accent-cyan bg-clip-text">
                  DARKMIND
                </span>
              </h1>
              <p className="text-body text-darkmind-text-secondary max-w-lg leading-relaxed">
                Ваш персональный AI-ассистент для обучения, творчества и развлечения.
              </p>
              <Button size="lg" className="w-full lg:w-auto">
                Начать работу →
              </Button>
            </div>

            {/* Character artwork area */}
            <div className="relative flex justify-center items-center">
              <div className="relative w-64 h-80 lg:w-80 lg:h-96 shrink-0">
                <svg className="w-full h-full" viewBox="0 0 256 320" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Background glow */}
                  <circle cx="128" cy="160" r="110" fill="var(--color-bg-tertiary)" stroke="var(--color-border-primary)" strokeWidth="2"/>
                  <defs>
                    <radialGradient id="heroGlow" cx="128" cy="120" r="140">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4"/>
                      <stop offset="60%" stopColor="#3b82f6" stopOpacity="0.15"/>
                      <stop offset="100%" stopColor="#000000" stopOpacity="0"/>
                    </radialGradient>
                  </defs>
                  <circle cx="128" cy="120" r="130" fill="url(#heroGlow)"/>
                  {/* Hair silhouette */}
                  <path d="M70 80 Q100 50 128 60 Q156 50 186 80 Q186 120 170 160 Q170 200 140 210 Q128 220 116 210 Q86 200 86 160 Q86 120 70 80 Z" fill="#1a1a24" stroke="var(--color-border-primary)" strokeWidth="2"/>
                  {/* Face */}
                  <path d="M90 130 Q128 120 166 130 Q166 180 140 200 Q128 210 116 200 Q90 180 90 130 Z" fill="#fce7d3" stroke="var(--color-border-primary)" strokeWidth="2"/>
                  {/* Eyes */}
                  <circle cx="114" cy="144" r="4" fill="#1a1a24"/>
                  <circle cx="142" cy="144" r="4" fill="#1a1a24"/>
                  {/* Eye highlights */}
                  <circle cx="115.5" cy="142.5" r="1.5" fill="#ffffff"/>
                  <circle cx="143.5" cy="142.5" r="1.5" fill="#ffffff"/>
                  {/* Eyebrows */}
                  <path d="M104 130 Q112 126 120 130" stroke="#1a1a24" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M136 130 Q144 126 152 130" stroke="#1a1a24" strokeWidth="2" strokeLinecap="round"/>
                  {/* Nose */}
                  <path d="M124 152 Q128 158 132 152" stroke="#1a1a24" strokeWidth="2" strokeLinecap="round" fill="none"/>
                  {/* Mouth */}
                  <path d="M114 168 Q128 174 142 168" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" fill="none"/>
                  {/* Blush */}
                  <circle cx="98" cy="152" r="8" fill="#f97316" opacity="0.3"/>
                  <circle cx="158" cy="152" r="8" fill="#f97316" opacity="0.3"/>
                </svg>
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1 bg-darkmind-bg-secondary border border-darkmind-border-primary rounded-full text-caption text-darkmind-text-secondary shadow-lg">
                  <span className="w-2 h-2 rounded-full bg-darkmind-accent-green animate-pulse" />
                  <span>Онлайн</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label} variant="elevated" padding="md" className="hover:border-darkmind-border-secondary transition-colors">
              <CardContent className="flex items-center gap-4 p-6">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
                  `bg-[var(--color-${stat.color})-light] text-[var(--color-${stat.color})]`
                )}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-h3 font-bold text-darkmind-text-primary">{stat.value}</p>
                  <p className="text-body-sm text-darkmind-text-secondary mt-0.5">{stat.label}</p>
                  <p className="text-[10px] text-darkmind-text-tertiary mt-1">{stat.delta}</p>
                </div>
                <ArrowRightIcon className="text-darkmind-text-tertiary opacity-40" />
              </CardContent>
            </Card>
          ))}
        </section>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {/* Quick Actions */}
            <Card variant="elevated" padding="none" className="overflow-hidden">
              <CardHeader className="px-6 py-5 border-b border-darkmind-border-primary">
                <CardTitle className="flex items-center gap-2">
                  <ZapIcon className="w-5 h-5 text-darkmind-accent-purple" />
                  Быстрые действия
                </CardTitle>
                <CardDescription className="text-body-sm">Перейдите к работе за секунду</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="grid gap-0 sm:grid-cols-2 lg:grid-cols-4">
                  {quickActions.map((action) => (
                    <a
                      key={action.label}
                      href={action.href}
                      className={cn(
                        "p-5 hover:bg-darkmind-bg-hover transition-colors border-b border-r border-darkmind-border-primary/50",
                        "sm:border-b-0 sm:border-r-0 lg:border-b-0 lg:border-r-0"
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform",
                          `bg-gradient-to-br ${action.gradient}`
                        )}>
                          <action.icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-darkmind-text-primary group-hover:text-darkmind-accent-purple transition-colors">{action.label}</p>
                          <p className="text-caption text-darkmind-text-secondary truncate mt-1">{action.description}</p>
                        </div>
                        <ArrowRightIcon className="text-darkmind-text-tertiary group-hover:text-darkmind-accent-purple transition-colors opacity-0 group-hover:opacity-100" />
                      </div>
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card variant="elevated" padding="none" className="overflow-hidden">
              <CardHeader className="px-6 py-5 border-b border-darkmind-border-primary">
                <CardTitle className="flex items-center gap-2">
                  <DatabaseIcon className="w-5 h-5 text-darkmind-accent-blue" />
                  Недавняя активность
                </CardTitle>
                <CardDescription className="text-body-sm">Последние действия в рабочем пространстве</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-darkmind-border-primary/50">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="px-6 py-4 hover:bg-darkmind-bg-hover/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                          activity.type === 'project' && 'bg-darkmind-accent-blue-light',
                          activity.type === 'chat' && 'bg-darkmind-accent-purple-light',
                          activity.type === 'memory' && 'bg-darkmind-accent-green-light',
                          activity.type === 'mode' && 'bg-darkmind-accent-orange-light'
                        )}>
                          <span className="text-lg">{activity.emoji}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-body-sm font-medium text-darkmind-text-primary">{activity.action}</p>
                          <p className="text-caption text-darkmind-text-secondary truncate mt-0.5">{activity.target}</p>
                        </div>
                        <p className="text-caption text-darkmind-text-tertiary whitespace-nowrap">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                  <div className="px-6 py-4">
                    <Button variant="ghost" size="sm" className="w-full text-darkmind-text-tertiary hover:text-darkmind-text-primary">
                      Показать больше активности
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            {/* Current Mode Card */}
            <Card variant="elevated" padding="none" className="overflow-hidden">
              <div className={cn("p-6 relative overflow-hidden", `bg-gradient-to-br from-[var(--color-${currentModeColor})-light] to-transparent`)} style={{ borderTop: '3px solid var(--color-accent-purple)' }}>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-accent-purple-light),transparent_70%)] opacity-40" />
                <CardHeader className="relative z-10">
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-darkmind-accent-purple/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-xl">{currentModeInfo.icon}</span>
                    </div>
                    Текущий режим
                  </CardTitle>
                  <CardDescription className="text-darkmind-text-secondary">Активная конфигурация</CardDescription>
                </CardHeader>
                <CardContent className="relative z-10 space-y-4 pt-0">
                  <div className="space-y-3 p-4 bg-darkmind-bg-primary/50 rounded-xl border border-darkmind-border-primary/50">
                    <p className="font-semibold text-darkmind-text-primary">{currentModeInfo.name}</p>
                    <p className="text-body-sm text-darkmind-text-secondary">{currentModeInfo.description}</p>
                  </div>
                  <Button variant="secondary" className="w-full" onClick={() => window.location.href = mode === 'workspace' ? '/darkmind' : '/workspace'}>
                    Переключиться на {mode === 'workspace' ? 'DARKMIND' : 'AI Workspace'}
                  </Button>
                </CardContent>
              </div>
            </Card>

            {/* Memory & Knowledge */}
            <Card variant="elevated" padding="none" className="overflow-hidden">
              <CardHeader className="px-6 py-5 border-b border-darkmind-border-primary">
                <CardTitle className="flex items-center gap-2">
                  <DatabaseIcon className="w-5 h-5 text-darkmind-accent-orange" />
                  Память и знания
                </CardTitle>
                <CardDescription className="text-body-sm">Использование хранилища</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                  <div className="flex-1 lg:w-1/2 relative">
                    <div className="w-48 h-48 mx-auto lg:mx-0">
                      <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="42" stroke="var(--color-border-primary)" strokeWidth="8" fill="none" />
                        <circle cx="50" cy="50" r="42" stroke="var(--color-accent-purple)" strokeWidth="8" fill="none" strokeDasharray="264" strokeDashoffset="66" className="transition-all duration-1000" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-h3 font-bold text-darkmind-text-primary">247 ГБ</span>
                        <span className="text-caption text-darkmind-text-secondary">из 1 ТБ</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 lg:w-1/2 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-body-sm text-darkmind-text-secondary">Личная память</span>
                      <span className="text-body-sm font-medium text-darkmind-text-primary">45%</span>
                    </div>
                    <div className="w-full h-1.5 bg-darkmind-bg-tertiary rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue" style={{ width: '45%' }} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-body-sm text-darkmind-text-secondary">Общая база знаний</span>
                      <span className="text-body-sm font-medium text-darkmind-text-primary">35%</span>
                    </div>
                    <div className="w-full h-1.5 bg-darkmind-bg-tertiary rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-darkmind-accent-blue to-darkmind-accent-cyan" style={{ width: '35%' }} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-body-sm text-darkmind-text-secondary">Проекты</span>
                      <span className="text-body-sm font-medium text-darkmind-text-primary">20%</span>
                    </div>
                    <div className="w-full h-1.5 bg-darkmind-bg-tertiary rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-darkmind-accent-green to-darkmind-accent-orange" style={{ width: '20%' }} />
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-darkmind-border-primary/50">
                  <Button variant="outline" className="w-full text-xs" onClick={() => window.location.href = '/knowledge'}>
                    Управление памятью →
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* DARKMIND Capabilities */}
            <Card variant="elevated" padding="none" className="overflow-hidden">
              <CardHeader className="px-6 py-5 border-b border-darkmind-border-primary">
                <CardTitle className="flex items-center gap-2">
                  <ZapIcon className="w-5 h-5 text-darkmind-accent-green" />
                  Возможности DARKMIND
                </CardTitle>
                <CardDescription className="text-body-sm">Что делает автономная система</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-6 space-y-3 divide-y divide-darkmind-border-primary/50">
                  {[
                    'Автономное планирование задач',
                    'Мультиагентное выполнение',
                    'Веб-исследование и сбор данных',
                    'Генерация и выполнение кода',
                    'Работа с файлами и проектами',
                    'Интеграция с памятью DARKMIND',
                    'Саморефлексия и улучшение результатов',
                  ].map((cap, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-darkmind-accent-green-light flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-darkmind-accent-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-body-sm text-darkmind-text-secondary">{cap}</span>
                    </div>
                  ))}
                </div>
                <div className="px-6 pb-5 pt-0">
                  <Button variant="outline" className="w-full" onClick={() => window.location.href = '/darkmind'}>
                    Открыть DARKMIND
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Profile Card */}
            <Card variant="elevated" padding="none" className="overflow-hidden">
              <CardHeader className="px-6 py-5 border-b border-darkmind-border-primary">
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-darkmind-accent-purple" />
                  Ваш профиль
                </CardTitle>
                <CardDescription className="text-body-sm">Статистика аккаунта</CardDescription>
              </CardHeader>
              <CardContent className="p-6 text-center">
                <div className="relative w-24 h-24 mx-auto mb-4">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-darkmind-accent-purple to-darkmind-accent-blue flex items-center justify-center flex-shrink-0 mx-auto">
                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-darkmind-accent-green rounded-full border-2 border-darkmind-bg-secondary" />
                </div>
                <h3 className="font-bold text-darkmind-text-primary">Exostrider</h3>
                <p className="text-body-sm text-darkmind-text-secondary mb-6">Профессионал • Уровень 12</p>
                <div className="w-full h-1.5 bg-darkmind-bg-tertiary rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue rounded-full" style={{ width: '75%' }} />
                </div>
                <div className="flex justify-between text-caption text-darkmind-text-tertiary mb-6">
                  <span>Прогресс</span>
                  <span>75%</span>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-3 bg-darkmind-bg-tertiary/50 rounded-lg">
                    <p className="text-h5 font-bold text-darkmind-text-primary">245</p>
                    <p className="text-xs text-darkmind-text-secondary">Сообщений</p>
                  </div>
                  <div className="p-3 bg-darkmind-bg-tertiary/50 rounded-lg">
                    <p className="text-h5 font-bold text-darkmind-text-primary">32</p>
                    <p className="text-xs text-darkmind-text-secondary">Проекта</p>
                  </div>
                  <div className="p-3 bg-darkmind-bg-tertiary/50 rounded-lg">
                    <p className="text-h5 font-bold text-darkmind-text-primary">87%</p>
                    <p className="text-xs text-darkmind-text-secondary">Прогресс</p>
                  </div>
                </div>
                <Button variant="secondary" className="w-full mt-4" onClick={() => window.location.href = '/profile'}>
                  Открыть профиль →
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}