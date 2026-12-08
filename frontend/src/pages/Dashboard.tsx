import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Button } from '@/components/ui';
import { Dropdown } from '@/components/ui/Dropdown';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

const ArrowRightIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
  </svg>
);

const MessageSquareIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const BrainIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const FolderIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
  </svg>
);

const BookOpenIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 19.5A2.5 2.5 0 016.5 17H20" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
  </svg>
);

const CoinsIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" />
    <circle cx="16" cy="16" r="6" stroke="currentColor" strokeWidth="2" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.8 11.8L14 14M10 10L8.2 8.2" />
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

const FolderOpenIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
  </svg>
);

const TrendingUpIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-3 h-3", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
  </svg>
);

const UserIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const CrownIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m10-14v4m-2-2h4m-10 10v4m0-4h4m4-4v4m0 4h-4" />
  </svg>
);

export default function Dashboard() {
  const [dateRange, setDateRange] = useState<{ value: string; label: string }>({ value: '30d', label: '30 дней' });
  const [showCustomRange, setShowCustomRange] = useState(false);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const dateRangeLabel = dateRange.label;

  const [stats, setStats] = useState([
    { label: 'Активные сессии', value: '3', icon: MessageSquareIcon, color: 'accent-purple', delta: '+1 за день', deltaColor: 'accent-green' },
    { label: 'Проекты', value: '12', icon: FolderIcon, color: 'accent-blue', delta: '+2 за неделю', deltaColor: 'accent-green' },
    { label: 'Память', value: '247 ГБ', icon: DatabaseIcon, color: 'accent-green', delta: '+12%', deltaColor: 'accent-green' },
    { label: 'Токены (сегодня)', value: '8.4K', icon: CoinsIcon, color: 'accent-orange', delta: '≈ 342 ₽', deltaColor: 'accent-purple' },
  ]);

  const [analyticsNumbers, setAnalyticsNumbers] = useState({
    requests: '124.5K',
    tokens: '87.3K',
    expenses: '6 248 ₽',
  });

  // Live mode: stats and analytics card numbers fluctuate slightly every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => prev.map(stat => {
        const change = Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        const next = { ...stat };

        const num = Number(String(stat.value).replace(/,/g, '.').replace(/[^\d.-]/g, ''));
        if (!Number.isNaN(num)) {
          const nextNum = Math.max(0, num + change);
          if (stat.label === 'Токены (сегодня)') {
            next.value = `${(nextNum / 1000).toFixed(1)}K`;
          } else if (stat.label === 'Память') {
            next.value = `${Math.round(nextNum)} ГБ`;
          } else {
            next.value = String(Math.round(nextNum));
          }
        }

        if (change !== 0) {
          const sign = change > 0 ? '+' : '-';
          if (stat.label === 'Токены (сегодня)') {
            const rub = Number(String(stat.delta).replace(/\D/g, '')) || 342;
            next.delta = `≈ ${Math.max(0, rub + change * 10)} ₽`;
          } else {
            next.delta = `${sign}${Math.abs(change)} ${stat.delta.split(' ').slice(1).join(' ')}`;
          }
          next.deltaColor = change > 0 ? 'accent-green' : 'accent-red';
        }

        return next;
      }));

      setAnalyticsNumbers(prev => {
        const change = Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        return {
          requests: `${Math.max(0, Number(prev.requests.replace('K', '')) + change).toFixed(1)}K`,
          tokens: `${Math.max(0, Number(prev.tokens.replace('K', '')) + change).toFixed(1)}K`,
          expenses: `${new Intl.NumberFormat('ru-RU').format(Math.max(0, Number(prev.expenses.replace(/\D/g, '')) + change * 100))} ₽`,
        };
      });

      // Simulate user activity appearing in analytics live (new project, chat,
      // memory entry, DARKMIND activation)
      if (Math.random() > 0.6) {
        setRecentActivity((prev) => {
          const nextId = prev.length + 1;
          const events = [
            { action: 'Создан новый проект', type: 'project' as const },
            { action: 'Новый чат с ИИ', type: 'chat' as const },
            { action: 'Запись добавлена в память', type: 'memory' as const },
            { action: 'Режим DARKMIND активирован', type: 'mode' as const },
          ];
          const pick = events[Math.floor(Math.random() * events.length)];
          return [
            { id: nextId, action: pick.action, target: '', time: 'Только что', type: pick.type },
            ...prev.slice(0, 6),
          ];
        });
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const quickActions = [
    { label: 'Новый чат с ИИ', description: 'Начать диалог с ИИ', icon: MessageSquareIcon, href: '/workspace', gradient: 'from-darkmind-accent-purple to-darkmind-accent-blue' },
    { label: 'Поставить задачу DARKMIND', description: 'Запустить автономную задачу', icon: BrainIcon, href: '/darkmind', gradient: 'from-darkmind-accent-blue to-darkmind-accent-purple' },
    { label: 'Создать проект', description: 'Новый проект', icon: FolderIcon, href: '/projects', gradient: 'from-darkmind-accent-green to-darkmind-accent-blue' },
    { label: 'Открыть базу знаний', description: 'Память и контекст', icon: BookOpenIcon, href: '/knowledge', gradient: 'from-darkmind-accent-orange to-darkmind-accent-red' },
  ];

  const [recentActivity, setRecentActivity] = useState([
    { id: 1, action: 'Завершена задача: Анализ данных', target: '', time: '2 мин назад', type: 'chat' },
    { id: 2, action: 'Создан проект: DarkFantasy', target: '', time: '15 мин назад', type: 'project' },
    { id: 3, action: 'Добавлена запись в память', target: '', time: '1 час назад', type: 'memory' },
  ]);

  return (
    <div className="min-h-screen bg-darkmind-bg-primary">
      <div className="max-w-7xl mx-auto px-6 space-y-6">
        {/* Hero Section - Full background image with anime character */}
        <section className="relative overflow-hidden rounded-2xl border border-darkmind-border-primary bg-darkmind-bg-secondary">
          {/* Background image with anime character */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-[linear-gradient(135deg,#0a0a12_0%,#1a0a2e_50%,#0f0a1a_100%)]" />
            <div className="absolute right-0 top-0 bottom-0 w-[60%] lg:w-[50%] bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80')] bg-cover bg-right-top opacity-60" />
            <div className="absolute inset-0 bg-gradient-to-r from-darkmind-bg-primary/80 via-transparent to-transparent" />
          </div>

          <div className="p-6 lg:p-8 min-h-[320px] flex items-center justify-between">
            <div className="max-w-2xl">
              <h1 className="text-[36px] lg:text-[48px] font-bold text-white tracking-tight leading-[1.1] mb-4">
                Добро пожаловать в{' '}
                <span className="text-transparent bg-gradient-to-r from-darkmind-accent-purple via-darkmind-accent-blue to-darkmind-accent-cyan bg-clip-text">
                  DARKMIND!
                </span>
              </h1>
              <p className="text-lg text-darkmind-text-secondary max-w-xl leading-relaxed mb-6">
                Ваша персональная AI-система для обучения, творчества и развития
              </p>
              <Button size="lg" className="bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue hover:from-darkmind-accent-purple/90 hover:to-darkmind-accent-blue/90">
                Начать работу →
              </Button>
            </div>
            {/* Profile Card in Hero - right side */}
            <div className="hidden lg:block flex-shrink-0 ml-8">
              <Card variant="elevated" padding="none" className="overflow-hidden w-80">
                <CardContent className="p-6 text-center">
                  <div className="relative w-20 h-20 mx-auto mb-4">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-darkmind-accent-purple to-darkmind-accent-blue flex items-center justify-center flex-shrink-0 mx-auto">
                      <UserIcon className="w-10 h-10 text-white" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-darkmind-accent-green rounded-full border-2 border-darkmind-bg-secondary" />
                  </div>
                  <h3 className="text-h3 font-bold text-white tracking-tight mb-1">Exostrider</h3>
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <CrownIcon className="w-4 h-4 text-darkmind-accent-purple" />
                    <span className="text-body-sm text-darkmind-text-secondary">Профессиональный уровень</span>
                  </div>
                  <p className="text-caption text-darkmind-text-tertiary mb-4">Подписка Pro • Ур. 12</p>
                  <div className="w-full h-1.5 bg-darkmind-bg-tertiary rounded-full overflow-hidden mb-1">
                    <div className="h-full bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue rounded-full" style={{ width: '75%' }} />
                  </div>
                  <div className="flex justify-between text-caption text-darkmind-text-tertiary mb-4">
                    <span>Прогресс</span>
                    <span>75%</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="p-2 bg-darkmind-bg-tertiary/50 rounded-lg">
                      <p className="text-h6 font-bold text-white">245</p>
                      <p className="text-[10px] text-darkmind-text-secondary">Сообщений</p>
                    </div>
                    <div className="p-2 bg-darkmind-bg-tertiary/50 rounded-lg">
                      <p className="text-h6 font-bold text-white">32</p>
                      <p className="text-[10px] text-darkmind-text-secondary">Проекта</p>
                    </div>
                    <div className="p-2 bg-darkmind-bg-tertiary/50 rounded-lg">
                      <p className="text-h6 font-bold text-white">87%</p>
                      <p className="text-[10px] text-darkmind-text-secondary">Прогресс</p>
                    </div>
                  </div>
                  <Button variant="secondary" className="w-full text-xs" onClick={() => window.location.href = '/profile'}>
                    Открыть профиль →
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Stats Grid - icons on right with trend arrows */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label} variant="elevated" padding="none" className="hover:border-darkmind-border-secondary transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-h4 font-bold text-darkmind-text-primary">{stat.value}</p>
                    <p className="text-body-sm text-darkmind-text-secondary mt-0.5">{stat.label}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <TrendingUpIcon className={cn("flex-shrink-0", `text-[var(--color-${stat.deltaColor})]`)} />
                      <span className={cn("text-[11px] font-medium", `text-[var(--color-${stat.deltaColor})]`)}>{stat.delta}</span>
                    </div>
                  </div>
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
                    `bg-[var(--color-${stat.color})-light] text-[var(--color-${stat.color})]`
                  )}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Left column - Quick Actions + Recent Activity + Recent Projects */}
          <div className="lg:col-span-7 space-y-3">
            {/* Quick Actions */}
            <Card variant="elevated" padding="none" className="overflow-hidden">
              <CardHeader className="px-5 py-4 border-b border-darkmind-border-primary">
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
                        "p-4 hover:bg-darkmind-bg-hover transition-colors border-b border-r border-darkmind-border-primary/50",
                        "sm:border-b-0 sm:border-r-0 lg:border-b-0 lg:border-r-0"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform",
                          `bg-gradient-to-br ${action.gradient}`
                        )}>
                          <action.icon className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-darkmind-text-primary group-hover:text-darkmind-accent-purple transition-colors">{action.label}</p>
                          <p className="text-caption text-darkmind-text-secondary truncate mt-0.5">{action.description}</p>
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
              <CardHeader className="px-5 py-4 border-b border-darkmind-border-primary flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <DatabaseIcon className="w-5 h-5 text-darkmind-accent-blue" />
                    Последняя активность
                  </CardTitle>
                  <CardDescription className="text-body-sm">Последние действия в рабочем пространстве</CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="text-darkmind-text-tertiary hover:text-darkmind-text-primary">
                  Показать все
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-darkmind-border-primary/50">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="px-5 py-3 hover:bg-darkmind-bg-hover/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-2 h-2 rounded-full flex-shrink-0",
                            activity.type === 'project' && 'bg-darkmind-accent-purple',
                            activity.type === 'chat' && 'bg-darkmind-accent-green',
                            activity.type === 'memory' && 'bg-darkmind-accent-blue',
                            activity.type === 'mode' && 'bg-darkmind-accent-orange'
                          )} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-body-sm font-medium text-darkmind-text-primary">{activity.action}</p>
                          <p className="text-caption text-darkmind-text-secondary truncate mt-0.5">{activity.target}</p>
                        </div>
                        <p className="text-caption text-darkmind-text-tertiary whitespace-nowrap">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Projects */}
            <Card variant="elevated" padding="none" className="overflow-hidden">
              <CardHeader className="px-5 py-4 border-b border-darkmind-border-primary flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FolderOpenIcon className="w-5 h-5 text-darkmind-accent-green" />
                    Последние проекты
                  </CardTitle>
                  <CardDescription className="text-body-sm">Ваши активные проекты</CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="text-darkmind-text-tertiary hover:text-darkmind-text-primary">
                  Все проекты
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-darkmind-border-primary/50">
                  {[
                    { name: 'Разработка RPG игры', progress: 75, status: 'Активен', statusColor: 'accent-green' },
                    { name: 'Анализ ранка ИИ', progress: 42, status: 'В работе', statusColor: 'accent-orange' },
                    { name: 'Обучение модели', progress: 100, status: 'Завершен', statusColor: 'accent-blue' },
                  ].map((proj, idx) => (
                    <div key={idx} className="px-5 py-4 hover:bg-darkmind-bg-hover/50 transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-darkmind-text-primary">{proj.name}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <div className="flex-1 h-1.5 bg-darkmind-bg-tertiary rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue rounded-full" style={{ width: `${proj.progress}%` }} />
                            </div>
                            <span className="text-body-sm font-medium text-darkmind-text-secondary w-10 text-right">{proj.progress}%</span>
                          </div>
                        </div>
                        <span className={cn(
                          "px-3 py-1 text-xs font-medium rounded-full whitespace-nowrap flex-shrink-0",
                          `bg-[var(--color-${proj.statusColor})-light] text-[var(--color-${proj.statusColor})]`
                        )}>{proj.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column - Memory, Analytics, Profile */}
          <div className="lg:col-span-5 space-y-3">
            {/* Memory & Knowledge */}
            <Card variant="elevated" padding="none" className="overflow-hidden">
              <CardHeader className="px-5 py-4 border-b border-darkmind-border-primary">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <DatabaseIcon className="w-5 h-5 text-darkmind-accent-orange" />
                    Память и знания
                  </CardTitle>
                  <div className="flex items-center gap-1 bg-darkmind-bg-tertiary/50 rounded-lg p-1">
                    <button className="px-3 py-1 text-xs rounded-md bg-darkmind-bg-primary text-darkmind-text-primary">Линия</button>
                    <button className="px-3 py-1 text-xs rounded-md text-darkmind-text-secondary hover:text-darkmind-text-primary">Общая</button>
                    <button className="px-3 py-1 text-xs rounded-md text-darkmind-text-secondary hover:text-darkmind-text-primary">Проекты</button>
                  </div>
                </div>
                <CardDescription className="text-body-sm">Использование хранилища</CardDescription>
              </CardHeader>
              <CardContent className="p-5">
                <div className="flex flex-col lg:flex-row lg:items-center gap-5">
                  <div className="flex-1 lg:w-1/2 relative">
                    <div className="w-44 h-44 mx-auto lg:mx-0">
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
                {/* Hard drives illustration */}
                <div className="mt-5 flex justify-center lg:justify-end">
                  <svg className="w-32 h-20" viewBox="0 0 160 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Drive 1 (back) */}
                    <rect x="10" y="25" width="40" height="45" rx="4" fill="#0a0a1a" stroke="#8b5cf6" strokeWidth="1.5" opacity="0.4"/>
                    <rect x="10" y="25" width="40" height="8" rx="4" fill="#8b5cf6" opacity="0.3"/>
                    <rect x="14" y="35" width="32" height="3" rx="1.5" fill="#3b82f6" opacity="0.5"/>
                    <rect x="14" y="42" width="32" height="3" rx="1.5" fill="#3b82f6" opacity="0.3"/>
                    {/* Drive 2 (middle) */}
                    <rect x="45" y="15" width="45" height="50" rx="5" fill="#0d0d1f" stroke="#8b5cf6" strokeWidth="2"/>
                    <rect x="45" y="15" width="45" height="10" rx="5" fill="url(#driveGrad)" />
                    <defs>
                      <linearGradient id="driveGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.5"/>
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.2"/>
                      </linearGradient>
                    </defs>
                    <rect x="50" y="30" width="35" height="4" rx="2" fill="#8b5cf6" opacity="0.6" className="animate-pulse"/>
                    <rect x="50" y="38" width="35" height="4" rx="2" fill="#3b82f6" opacity="0.4"/>
                    <rect x="50" y="46" width="35" height="4" rx="2" fill="#06b6d4" opacity="0.3"/>
                    {/* Drive 3 (front) */}
                    <rect x="95" y="25" width="40" height="45" rx="4" fill="#0a0a1a" stroke="#3b82f6" strokeWidth="1.5" opacity="0.5"/>
                    <rect x="95" y="25" width="40" height="8" rx="4" fill="#3b82f6" opacity="0.3"/>
                    <rect x="99" y="35" width="32" height="3" rx="1.5" fill="#8b5cf6" opacity="0.4"/>
                    <rect x="99" y="42" width="32" height="3" rx="1.5" fill="#8b5cf6" opacity="0.2"/>
                  </svg>
                </div>
                <div className="mt-4 pt-4 border-t border-darkmind-border-primary/50">
                  <Button variant="outline" className="w-full text-xs" onClick={() => window.location.href = '/knowledge'}>
                    Управление памятью →
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Usage Analytics */}
            <Card variant="elevated" padding="none" className="overflow-hidden">
              <CardHeader className="px-5 py-4 border-b border-darkmind-border-primary flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <ZapIcon className="w-5 h-5 text-darkmind-accent-cyan" />
                    Аналитика использования
                  </CardTitle>
                  <CardDescription className="text-body-sm">Статистика за {dateRangeLabel}</CardDescription>
                </div>
                <Dropdown
                  trigger={
                    <button
                      className="bg-darkmind-bg-tertiary border border-darkmind-border-primary hover:border-darkmind-accent-purple/50 rounded-lg px-3 py-1.5 text-sm text-darkmind-text-primary focus:outline-none focus:ring-1 focus:ring-darkmind-accent-purple flex items-center gap-2 min-w-[140px]"
                      type="button"
                    >
                      <span>{dateRangeLabel}</span>
                      <svg className="w-4 h-4 text-darkmind-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  }
                  items={[
                    { label: '7 дней', value: '7d' },
                    { label: '14 дней', value: '14d' },
                    { label: '30 дней', value: '30d' },
                    { label: '90 дней', value: '90d' },
                    { label: '---', value: 'divider', divider: true },
                    { label: 'Произвольный период…', value: 'custom' },
                  ]}
                  onSelect={(value) => {
                    if (value === 'custom') {
                      setShowCustomRange(true);
                    } else {
                      const labels: Record<string, string> = { '7d': '7 дней', '14d': '14 дней', '30d': '30 дней', '90d': '90 дней' };
                      setDateRange({ value, label: labels[value] || value });
                    }
                  }}
                  placement="bottom"
                  align="end"
                />
              </CardHeader>
              <CardContent className="p-5">
                {/* Area chart */}
                <div className="h-48 relative mb-4">
                  <svg className="w-full h-full" viewBox="0 0 400 180" fill="none">
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3"/>
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0"/>
                      </linearGradient>
                      <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#8b5cf6"/>
                        <stop offset="100%" stopColor="#3b82f6"/>
                      </linearGradient>
                    </defs>
                    {/* Grid */}
                    <g stroke="var(--color-border-primary)" strokeWidth="0.5" opacity="0.3">
                      <line x1="40" y1="20" x2="40" y2="160" />
                      <line x1="100" y1="20" x2="100" y2="160" />
                      <line x1="160" y1="20" x2="160" y2="160" />
                      <line x1="220" y1="20" x2="220" y2="160" />
                      <line x1="280" y1="20" x2="280" y2="160" />
                      <line x1="340" y1="20" x2="340" y2="160" />
                      <line x1="40" y1="40" x2="360" y2="40" />
                      <line x1="40" y1="80" x2="360" y2="80" />
                      <line x1="40" y1="120" x2="360" y2="120" />
                      <line x1="40" y1="160" x2="360" y2="160" />
                    </g>
                    {/* Area */}
                    <path d="M40,160 L40,120 L60,100 L80,110 L100,90 L120,75 L140,85 L160,70 L180,65 L200,75 L220,68 L240,60 L260,55 L280,65 L300,62 L320,58 L340,55 L360,55 L360,160 Z" fill="url(#areaGrad)" />
                    {/* Line */}
                    <path d="M40,120 L60,100 L80,110 L100,90 L120,75 L140,85 L160,70 L180,65 L200,75 L220,68 L240,60 L260,55 L280,65 L300,62 L320,58 L340,55 L360,55" stroke="url(#lineGrad)" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    {/* Tooltip indicator */}
                    <circle cx="200" cy="75" r="6" fill="#8b5cf6" stroke="#0a0a1a" strokeWidth="2"/>
                    <circle cx="200" cy="75" r="10" fill="none" stroke="#8b5cf6" strokeWidth="1" opacity="0.5"/>
                  </svg>
                  {/* Tooltip */}
                  <div className="absolute left-1/2 top-8 -translate-x-1/2 -translate-y-full bg-darkmind-bg-secondary border border-darkmind-accent-purple rounded-lg px-3 py-2 text-xs pointer-events-none">
                    <p className="text-white font-bold">5 дней назад</p>
                    <p className="text-darkmind-accent-purple font-bold">2.4K запросов</p>
                  </div>
                </div>
                {/* Bottom stats (live) */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-darkmind-border-primary/50">
                  <div className="text-center">
                    <p className="text-h4 font-bold text-darkmind-text-primary">{analyticsNumbers.requests}</p>
                    <p className="text-xs text-darkmind-text-tertiary">Запросы</p>
                  </div>
                  <div className="text-center border-x border-darkmind-border-primary/50">
                    <p className="text-h4 font-bold text-darkmind-text-primary">{analyticsNumbers.tokens}</p>
                    <p className="text-xs text-darkmind-text-tertiary">Токенов</p>
                  </div>
                  <div className="text-center">
                    <p className="text-h4 font-bold text-darkmind-text-primary">{analyticsNumbers.expenses}</p>
                    <p className="text-xs text-darkmind-text-tertiary">Расходы</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

    <Modal
      isOpen={showCustomRange}
      onClose={() => setShowCustomRange(false)}
      title="Выбрать период"
      size="md"
    >
      <div className="space-y-4">
        <div>
          <label className="block text-body-sm text-darkmind-text-secondary mb-2">От</label>
          <input
            type="date"
            value={customStart}
            onChange={(e) => setCustomStart(e.target.value)}
            className="w-full bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg px-4 py-2.5 text-white placeholder-darkmind-text-tertiary focus:outline-none focus:ring-1 focus:ring-darkmind-accent-purple"
            max={customEnd || undefined}
          />
        </div>
        <div>
          <label className="block text-body-sm text-darkmind-text-secondary mb-2">До</label>
          <input
            type="date"
            value={customEnd}
            onChange={(e) => setCustomEnd(e.target.value)}
            className="w-full bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg px-4 py-2.5 text-white placeholder-darkmind-text-tertiary focus:outline-none focus:ring-1 focus:ring-darkmind-accent-purple"
            min={customStart || undefined}
          />
        </div>
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" className="flex-1" onClick={() => setShowCustomRange(false)}>
            Отмена
          </Button>
          <Button
            className="flex-1"
            onClick={() => {
              if (customStart && customEnd) {
                const start = new Date(customStart);
                const end = new Date(customEnd);
                if (start <= end) {
                  setDateRange({ value: 'custom', label: `${customStart} — ${customEnd}` });
                  setShowCustomRange(false);
                }
              }
            }}
            disabled={!customStart || !customEnd}
          >
            Применить
          </Button>
        </div>
      </div>
    </Modal>
  </div>
  );
}