import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui';
import { Button } from '@/components/ui';
import { Input } from '@/components/ui';
import { cn } from '@/lib/utils';

const tabs = [
  { id: 'overview', label: 'Обзор', icon: '👤' },
  { id: 'activity', label: 'Активность', icon: '📊' },
  { id: 'preferences', label: 'Предпочтения', icon: '⚙️' },
  { id: 'security', label: 'Безопасность', icon: '🔒' },
] as const;

type TabId = typeof tabs[number]['id'];

const mockActivity = [
  { id: '1', action: 'Создал проект "DARKMIND"', time: '2 часа назад', type: 'project' },
  { id: '2', action: 'Запустил задачу в DARKMIND', time: '5 часов назад', type: 'darkmind' },
  { id: '3', action: 'Сохранил запись в память', time: '1 день назад', type: 'memory' },
  { id: '4', action: 'Сменил режим на AI Workspace', time: '2 дня назад', type: 'mode' },
  { id: '5', action: 'Обновил настройки модели', time: '3 дня назад', type: 'settings' },
  { id: '6', action: 'Добавил MCP сервер', time: '1 неделю назад', type: 'integration' },
];

const activityIcons: Record<string, string> = {
  project: '📁',
  darkmind: '🎯',
  memory: '🧠',
  mode: '🔄',
  settings: '⚙️',
  integration: '🔌',
};

const activityColors: Record<string, string> = {
  project: 'accent-blue',
  darkmind: 'accent-purple',
  memory: 'accent-green',
  mode: 'accent-orange',
  settings: 'accent-purple',
  integration: 'accent-cyan',
};

export default function Profile() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [avatar] = useState<string>('EC');
  const [name, setName] = useState('Exostrider');
  const [email, setEmail] = useState('exostrider@darkmind.example');
  const [bio, setBio] = useState('Разработчик и исследователь ИИ систем. Строю DARKMIND.');

  return (
    <div className="min-h-screen bg-darkmind-bg-primary">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-h1 font-bold text-darkmind-text-primary">Профиль</h1>
          <p className="text-darkmind-text-secondary mt-1">
            Управляйте своим аккаунтом, активностью и настройками профиля.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 flex-shrink-0',
                activeTab === tab.id
                  ? 'bg-darkmind-accent-purple-light text-darkmind-accent-purple'
                  : 'text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'
              )}
            >
              <span className="text-lg">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="max-w-3xl space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Profile Header Card */}
              <Card variant="elevated" padding="lg" className="text-center">
                <div className="relative inline-block mb-6">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-darkmind-accent-purple to-darkmind-accent-blue flex items-center justify-center mx-auto relative overflow-hidden">
                    <span className="text-4xl font-bold text-white">{avatar}</span>
                    <span className="absolute bottom-0 right-0 w-6 h-6 bg-darkmind-accent-green rounded-full border-4 border-darkmind-bg-secondary" />
                  </div>
                  <Button variant="secondary" size="sm" className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
                    Изменить фото
                  </Button>
                </div>
                <div className="space-y-2">
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="text-center text-h4 font-bold bg-transparent border-none focus:ring-0 max-w-xs mx-auto"
                  />
                  <Input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="text-center text-darkmind-text-secondary bg-transparent border-none focus:ring-0 max-w-md mx-auto"
                    disabled
                  />
                </div>
                <div className="mt-6 flex items-center justify-center gap-4 text-sm">
                  <span className="px-3 py-1 bg-darkmind-accent-purple-light text-darkmind-accent-purple rounded-full font-medium">
                    Профессионал
                  </span>
                  <span className="px-3 py-1 bg-darkmind-accent-blue-light text-darkmind-accent-blue rounded-full font-medium">
                    Уровень 12
                  </span>
                </div>
              </Card>

              {/* Bio */}
              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>О себе</CardTitle>
                </CardHeader>
                <CardContent>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent resize-none"
                    placeholder="Расскажите о себе..."
                  />
                </CardContent>
              </Card>

              {/* Stats Grid */}
              <div className="grid gap-4 sm:grid-cols-3">
                <Card variant="elevated" padding="lg" className="text-center">
                  <p className="text-h2 font-bold text-darkmind-accent-purple mb-1">245</p>
                  <p className="text-sm text-darkmind-text-secondary">Сообщений</p>
                </Card>
                <Card variant="elevated" padding="lg" className="text-center">
                  <p className="text-h2 font-bold text-darkmind-accent-blue mb-1">32</p>
                  <p className="text-sm text-darkmind-text-secondary">Проектов</p>
                </Card>
                <Card variant="elevated" padding="lg" className="text-center">
                  <p className="text-h2 font-bold text-darkmind-accent-green mb-1">1 247</p>
                  <p className="text-sm text-darkmind-text-secondary">Элементов памяти</p>
                </Card>
              </div>

              {/* Progress */}
              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Прогресс уровня</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-darkmind-text-secondary">Уровень 12</span>
                    <span className="font-medium text-darkmind-text-primary">3 420 / 5 000 XP</span>
                  </div>
                  <div className="w-full h-3 bg-darkmind-bg-tertiary rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue rounded-full" style={{ width: '68%' }} />
                  </div>
                </CardContent>
              </Card>

              {/* Account Info */}
              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Информация об аккаунте</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <dt className="text-darkmind-text-secondary text-sm">Имя пользователя</dt>
                      <dd className="font-medium text-darkmind-text-primary mt-1">Exostrider</dd>
                    </div>
                    <div>
                      <dt className="text-darkmind-text-secondary text-sm">Email</dt>
                      <dd className="font-medium text-darkmind-text-primary mt-1">exostrider@darkmind.example</dd>
                    </div>
                    <div>
                      <dt className="text-darkmind-text-secondary text-sm">Дата регистрации</dt>
                      <dd className="font-medium text-darkmind-text-primary mt-1">Январь 2024</dd>
                    </div>
                    <div>
                      <dt className="text-darkmind-text-secondary text-sm">Тариф</dt>
                      <dd className="font-medium text-darkmind-text-primary mt-1">Профессионал</dd>
                    </div>
                    <div>
                      <dt className="text-darkmind-text-secondary text-sm">Последняя активность</dt>
                      <dd className="font-medium text-darkmind-text-primary mt-1">2 часа назад</dd>
                    </div>
                    <div>
                      <dt className="text-darkmind-text-secondary text-sm">Часовой пояс</dt>
                      <dd className="font-medium text-darkmind-text-primary mt-1">UTC+3 (Москва)</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-6 animate-in fade-in">
              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>История активности</CardTitle>
                  <CardDescription>Ваши недавние действия в DARKMIND</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {mockActivity.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 p-4 bg-darkmind-bg-tertiary/50 rounded-xl">
                        <div className={cn(
                          'w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0',
                          `bg-[var(--color-${activityColors[item.type]})-light]`
                        )}>
                          {activityIcons[item.type]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-darkmind-text-primary">{item.action}</p>
                          <p className="text-sm text-darkmind-text-secondary">{item.time}</p>
                        </div>
                        <span className={cn(
                          'px-2 py-1 text-xs font-medium rounded-full',
                          `bg-[var(--color-${activityColors[item.type]})-light] text-[var(--color-${activityColors[item.type]})]`
                        )}>
                          {item.type}
                        </span>
                      </div>
                    ))}
                  </div>
                  <Button variant="ghost" className="w-full mt-4">
                    Загрузить больше
                  </Button>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card variant="elevated" padding="md" className="text-center">
                  <p className="text-h3 font-bold text-darkmind-accent-purple mb-1">1 204</p>
                  <p className="text-sm text-darkmind-text-secondary">Всего действий</p>
                </Card>
                <Card variant="elevated" padding="md" className="text-center">
                  <p className="text-h3 font-bold text-darkmind-accent-blue mb-1">18.5 ч</p>
                  <p className="text-sm text-darkmind-text-secondary">Время работы за неделю</p>
                </Card>
                <Card variant="elevated" padding="md" className="text-center">
                  <p className="text-h3 font-bold text-darkmind-accent-green mb-1">48</p>
                  <p className="text-sm text-darkmind-text-secondary">Завершённых задач</p>
                </Card>
                <Card variant="elevated" padding="md" className="text-center">
                  <p className="text-h3 font-bold text-darkmind-accent-orange mb-1">87%</p>
                  <p className="text-sm text-darkmind-text-secondary">Успешность</p>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-6 animate-in fade-in">
              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Уведомления</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { label: 'Завершение задач DARKMIND', desc: 'Уведомлять когда задача готова' },
                    { label: 'Новые сообщения в чате', desc: 'Когда ИИ отвечает в фоне' },
                    { label: 'Обновления проектов', desc: 'Изменения в совместных проектах' },
                    { label: 'Синхронизация памяти', desc: 'Когда память обновляется' },
                    { label: 'Недельный отчёт', desc: 'Сводка активности за неделю' },
                  ].map((item, idx) => (
                    <label key={idx} className="flex items-center justify-between cursor-pointer p-3 rounded-lg hover:bg-darkmind-bg-hover">
                      <div>
                        <p className="font-medium text-darkmind-text-primary">{item.label}</p>
                        <p className="text-sm text-darkmind-text-secondary">{item.desc}</p>
                      </div>
                      <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple" />
                    </label>
                  ))}
                </CardContent>
              </Card>

              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Рабочая область</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-darkmind-text-secondary mb-2">Проект по умолчанию</label>
                    <select className="w-full px-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent appearance-none">
                      <option value="">Не выбран</option>
                      <option value="darkmind">DARKMIND</option>
                      <option value="game-dev">Game Dev Learning</option>
                      <option value="neural">Neural Networks Research</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-darkmind-text-secondary mb-2">Режим по умолчанию</label>
                    <select className="w-full px-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent appearance-none">
                      <option value="workspace">AI Workspace</option>
                      <option value="darkmind">DARKMIND</option>
                    </select>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6 animate-in fade-in">
              <Card variant="elevated" padding="lg" className="border-darkmind-accent-green/30">
                <CardHeader>
                  <CardTitle className="text-darkmind-accent-green flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    Безопасность аккаунта
                  </CardTitle>
                  <CardDescription>Ваш аккаунт защищён. 2FA не включена.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-darkmind-bg-tertiary/50 rounded-xl">
                    <div>
                      <p className="font-medium text-darkmind-text-primary">Двухфакторная аутентификация (2FA)</p>
                      <p className="text-sm text-darkmind-text-secondary">Дополнительный уровень защиты при входе</p>
                    </div>
                    <Button variant="secondary">Включить 2FA</Button>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-darkmind-bg-tertiary/50 rounded-xl">
                    <div>
                      <p className="font-medium text-darkmind-text-primary">Ключи доступа (Passkeys)</p>
                      <p className="text-sm text-darkmind-text-secondary">Безопасный вход без пароля</p>
                    </div>
                    <Button variant="ghost" size="sm">Настроить</Button>
                  </div>
                </CardContent>
              </Card>

              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Активные сессии</CardTitle>
                  <CardDescription>Управляйте входами в ваш аккаунт</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { device: 'Windows 11 / Chrome', location: 'Москва, Россия', current: true, lastActive: 'Сейчас' },
                      { device: 'iPhone / Safari', location: 'Москва, Россия', current: false, lastActive: '2 дня назад' },
                      { device: 'Linux / Firefox', location: 'Сервер', current: false, lastActive: '1 неделю назад' },
                    ].map((session, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-darkmind-bg-tertiary/50 rounded-xl">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-darkmind-bg-secondary flex items-center justify-center">
                            <svg className="w-5 h-5 text-darkmind-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 002 2v10a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <div>
                            <p className="font-medium text-darkmind-text-primary">{session.device}</p>
                            <p className="text-sm text-darkmind-text-secondary">{session.location} · {session.lastActive}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {session.current && (
                            <span className="px-2 py-1 bg-darkmind-accent-green-light text-darkmind-accent-green rounded-full text-xs font-medium">
                              Текущая
                            </span>
                          )}
                          {!session.current && (
                            <Button variant="ghost" size="sm" className="text-darkmind-accent-red">
                              Выйти
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card variant="elevated" padding="lg" className="border-darkmind-accent-red/30">
                <CardHeader>
                  <CardTitle className="text-darkmind-accent-red">Опасные действия</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-darkmind-accent-red-light/20 border border-darkmind-accent-red/30 rounded-xl">
                    <div>
                      <p className="font-medium text-darkmind-accent-red">Сменить пароль</p>
                      <p className="text-sm text-darkmind-text-secondary">Обновить пароль доступа</p>
                    </div>
                    <Button variant="ghost" className="text-darkmind-accent-red">Сменить</Button>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-darkmind-accent-red-light/20 border border-darkmind-accent-red/30 rounded-xl">
                    <div>
                      <p className="font-medium text-darkmind-accent-red">Удалить аккаунт</p>
                      <p className="text-sm text-darkmind-text-secondary">Необратимо удалить все данные</p>
                    </div>
                    <Button variant="ghost" className="text-darkmind-accent-red">Удалить</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
