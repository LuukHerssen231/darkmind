import { useState, useCallback, useContext } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useSettings } from '@/lib/usePersistence';
import { ToastContext, ToastType } from '@/components/ui/Toast';

const tabs = [
  { id: 'general', label: 'Общие', icon: '⚙️' },
  { id: 'appearance', label: 'Внешний вид', icon: '🎨' },
  { id: 'integrations', label: 'Интеграции', icon: '🔌' },
  { id: 'security', label: 'Безопасность', icon: '🔒' },
  { id: 'advanced', label: 'Дополнительно', icon: '🔧' },
] as const;

type TabId = typeof tabs[number]['id'];

export default function Settings() {
  const [activeTab, setActiveTab] = useState<TabId>('general');
  const { settings, updateSetting } = useSettings();
  const { showToast } = useContext(ToastContext)!;

  const notify = useCallback((title: string, type: ToastType = 'success') => {
    showToast({ type, title, duration: 3000 });
  }, [showToast]);

  return (
    <div className="min-h-screen bg-darkmind-bg-primary">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-h1 font-bold text-darkmind-text-primary">Настройки</h1>
          <p className="text-darkmind-text-secondary mt-1">
            Настройте DARKMIND под свои потребности.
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
          <h2 className="text-h3 font-semibold text-darkmind-text-primary mb-2">
            {tabs.find((t) => t.id === activeTab)?.label} Настройки
          </h2>
          <p className="text-darkmind-text-secondary">
            Настройте DARKMIND под свои потребности.
          </p>

          {activeTab === 'general' && (
            <div className="space-y-6 animate-in fade-in">
              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Модель ИИ</CardTitle>
                  <CardDescription>Выберите модель и настройте параметры генерации</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-darkmind-text-secondary mb-2">Модель</label>
                    <select
                      value={settings.model}
                      onChange={(e) => updateSetting('model', e.target.value)}
                      className="w-full px-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent appearance-none"
                    >
                      <option value="gpt-4o">GPT-4o (OpenAI)</option>
                      <option value="gpt-4o-mini">GPT-4o Mini (OpenAI)</option>
                      <option value="claude-3-5-sonnet">Claude 3.5 Sonnet (Anthropic)</option>
                      <option value="claude-3-5-haiku">Claude 3.5 Haiku (Anthropic)</option>
                      <option value="gemini-1.5-pro">Gemini 1.5 Pro (Google)</option>
                      <option value="llama-3.1-70b">Llama 3.1 70B (Meta)</option>
                    </select>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-darkmind-text-secondary mb-2">
                        Температура: {settings.temperature}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="2"
                        step="0.1"
                        value={settings.temperature}
                        onChange={(e) => updateSetting('temperature', parseFloat(e.target.value))}
                        className="w-full h-2 bg-darkmind-bg-tertiary rounded-lg appearance-none accent-darkmind-accent-purple"
                      />
                      <p className="text-xs text-darkmind-text-tertiary mt-1">Контролирует случайность ответов. 0 = детерминированно, 2 = очень креативно</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-darkmind-text-secondary mb-2">
                        Макс. токенов: {settings.maxTokens.toLocaleString()}
                      </label>
                      <input
                        type="range"
                        min="256"
                        max="8192"
                        step="256"
                        value={settings.maxTokens}
                        onChange={(e) => updateSetting('maxTokens', parseInt(e.target.value))}
                        className="w-full h-2 bg-darkmind-bg-tertiary rounded-lg appearance-none accent-darkmind-accent-purple"
                      />
                      <p className="text-xs text-darkmind-text-tertiary mt-1">Максимальная длина генерируемого ответа</p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-darkmind-text-secondary mb-2">Системный промпт</label>
                    <textarea
                      value={settings.systemPrompt}
                      onChange={(e) => updateSetting('systemPrompt', e.target.value)}
                      placeholder="Инструкции для модели (например: 'Ты — эксперт по TypeScript и React...')"
                      rows={4}
                      className="w-full px-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent resize-none"
                    />
                    <p className="text-xs text-darkmind-text-tertiary mt-1">Этот промпт будет добавлен к каждому диалогу</p>
                  </div>
                </CardContent>
              </Card>

              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Поведение чата</CardTitle>
                  <CardDescription>Настройте автоматизацию и уведомления</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.autoSave}
                      onChange={(e) => updateSetting('autoSave', e.target.checked)}
                      className="w-4 h-4 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple"
                    />
                    <span className="text-darkmind-text-primary">Автосохранение чатов</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.notificationsEnabled}
                      onChange={(e) => updateSetting('notificationsEnabled', e.target.checked)}
                      className="w-4 h-4 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple"
                    />
                    <span className="text-darkmind-text-primary">Уведомления о завершении задач</span>
                  </label>
                </CardContent>
              </Card>

              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Язык и регион</CardTitle>
                  <CardDescription>Язык интерфейса и часовой пояс</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-darkmind-text-secondary mb-2">Язык интерфейса</label>
                    <select className="w-full px-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent appearance-none">
                      <option value="ru">Русский</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-darkmind-text-secondary mb-2">Часовой пояс</label>
                    <select className="w-full px-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent appearance-none">
                      <option value="auto">Автоопределение (UTC+3)</option>
                      <option value="UTC">UTC</option>
                      <option value="UTC+3">Москва (UTC+3)</option>
                    </select>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6 animate-in fade-in">
              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Тема</CardTitle>
                  <CardDescription>Выберите цветовую схему интерфейса</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-3">
                    {[
                      { id: 'dark', label: 'Тёмная', desc: 'Рекомендуется для работы в темное время', icon: '🌙' },
                      { id: 'light', label: 'Светлая', desc: 'Классический светлый интерфейс', icon: '☀️' },
                      { id: 'system', label: 'Авто', desc: 'Следует за системной настройкой', icon: '💻' },
                    ].map((theme) => (
                      <button
                        key={theme.id}
                        className={cn(
                          'p-4 rounded-xl border-2 text-left transition-all',
                          'bg-darkmind-bg-tertiary border-darkmind-border-primary hover:border-darkmind-accent-purple/50'
                        )}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-2xl">{theme.icon}</span>
                          <span className="font-medium text-darkmind-text-primary">{theme.label}</span>
                        </div>
                        <p className="text-sm text-darkmind-text-secondary">{theme.desc}</p>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Отображение</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <p className="font-medium text-darkmind-text-primary">Компактный режим</p>
                      <p className="text-sm text-darkmind-text-secondary">Уменьшить отступы и размеры элементов</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.compactMode}
                      onChange={(e) => updateSetting('compactMode', e.target.checked)}
                      className="w-5 h-5 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <p className="font-medium text-darkmind-text-primary">Анимации</p>
                      <p className="text-sm text-darkmind-text-secondary">Включить плавные переходы и анимации</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.animationsEnabled}
                      onChange={(e) => updateSetting('animationsEnabled', e.target.checked)}
                      className="w-5 h-5 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <p className="font-medium text-darkmind-text-primary">Уменьшенное движение</p>
                      <p className="text-sm text-darkmind-text-secondary">Отключить анимации для доступности</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.reducedMotion}
                      onChange={(e) => updateSetting('reducedMotion', e.target.checked)}
                      className="w-5 h-5 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple"
                    />
                  </label>
                </CardContent>
              </Card>

              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Акцентный цвет</CardTitle>
                  <CardDescription>Основной цвет акцентов интерфейса</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-3 flex-wrap">
                    {[
                      { name: 'Фиолетовый', value: 'purple', color: '#a855f7' },
                      { name: 'Синий', value: 'blue', color: '#3b82f6' },
                      { name: 'Зелёный', value: 'green', color: '#22c55e' },
                      { name: 'Оранжевый', value: 'orange', color: '#f97316' },
                      { name: 'Красный', value: 'red', color: '#ef4444' },
                      { name: 'Розовый', value: 'pink', color: '#ec4899' },
                    ].map((accent) => (
                      <button
                        key={accent.value}
                        className={cn(
                          'w-12 h-12 rounded-xl border-3 transition-all',
                          `bg-[${accent.color}]`
                        )}
                        style={{ boxShadow: `0 0 0 2px ${accent.color}40` }}
                        title={accent.name}
                        onClick={() => notify(`Акцентный цвет: ${accent.name}`)}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="space-y-6 animate-in fade-in">
              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>MCP Серверы</CardTitle>
                  <CardDescription>Настройте Model Context Protocol серверы для расширения возможностей</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-darkmind-text-secondary">Подключённых серверов: 0</p>
                    <Button variant="secondary" className="w-full sm:w-auto" onClick={() => notify('Добавление MCP сервера будет доступно в следующей версии')}>
                      Добавить MCP сервер
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Плагины</CardTitle>
                  <CardDescription>Управляйте установленными плагинами</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-darkmind-text-secondary mb-4">Установлено плагинов: 0</p>
                  <Button variant="secondary" onClick={() => notify('Каталог плагинов скоро будет доступен')}>
                    Обзор плагинов
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6 animate-in fade-in">
              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Аутентификация</CardTitle>
                  <CardDescription>Настройте защиту вашего аккаунта</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-darkmind-text-primary">Двухфакторная аутентификация</p>
                      <p className="text-sm text-darkmind-text-secondary">Дополнительный уровень безопасности</p>
                    </div>
                    <Button variant="secondary" onClick={() => notify('Настройка 2FA скоро будет доступна')}>
                      Включить
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-darkmind-text-primary">Сессии</p>
                      <p className="text-sm text-darkmind-text-secondary">Управление активными входами</p>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => notify('Переход к управлению сессиями')}>
                      Просмотр
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Приватность данных</CardTitle>
                  <CardDescription>Контроль над использованием ваших данных</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <p className="font-medium text-darkmind-text-primary">Анонимная телеметрия</p>
                      <p className="text-sm text-darkmind-text-secondary">Отправлять анонимные данные об использовании</p>
                    </div>
                    <input type="checkbox" className="w-5 h-5 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple" onChange={() => notify('Настройка телеметрии обновлена')} />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <p className="font-medium text-darkmind-text-primary">Обучение моделей</p>
                      <p className="text-sm text-darkmind-text-secondary">Разрешить использование данных для обучения</p>
                    </div>
                    <input type="checkbox" className="w-5 h-5 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple" onChange={() => notify('Настройка обучения обновлена')} />
                  </label>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'advanced' && (
            <div className="space-y-6 animate-in fade-in">
              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>Данные и кэш</CardTitle>
                  <CardDescription>Управление кэшем и данными приложения</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-darkmind-text-primary">Размер кэша</p>
                      <p className="text-sm text-darkmind-text-secondary">~2.4 GB</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-darkmind-accent-orange" onClick={() => notify('Кэш очищен')}>
                      Очистить
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-darkmind-text-primary">История чатов</p>
                      <p className="text-sm text-darkmind-text-secondary">45 сессий</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-darkmind-accent-orange" onClick={() => notify('Открыть управление историей')}>
                      Управление
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-darkmind-text-primary">Память DARKMIND</p>
                      <p className="text-sm text-darkmind-text-secondary">Элементов в локальном хранилище</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-darkmind-accent-orange" onClick={() => notify('Переход в память DARKMIND')}>
                      Просмотр
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card variant="elevated" padding="lg" className="border-darkmind-accent-red/30">
                <CardHeader>
                  <CardTitle className="text-darkmind-accent-red">Опасная зона</CardTitle>
                  <CardDescription>Необратимые действия</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-darkmind-accent-red-light/20 border border-darkmind-accent-red/30 rounded-lg">
                    <div>
                      <p className="font-medium text-darkmind-accent-red">Сбросить все настройки</p>
                      <p className="text-sm text-darkmind-text-secondary">Вернуть настройки к значениям по умолчанию</p>
                    </div>
                    <Button variant="ghost" className="text-darkmind-accent-red" onClick={() => notify('Все настройки сброшены')} >
                      Сбросить
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-darkmind-accent-red-light/20 border border-darkmind-accent-red/30 rounded-lg">
                    <div>
                      <p className="font-medium text-darkmind-accent-red">Удалить аккаунт</p>
                      <p className="text-sm text-darkmind-text-secondary">Полностью удалить все данные и аккаунт</p>
                    </div>
                    <Button variant="ghost" className="text-darkmind-accent-red" onClick={() => notify('Удаление аккаунта требует подтверждения на почту')} >
                      Удалить
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <CardTitle>О приложении</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-darkmind-text-secondary">Версия</span>
                    <span className="font-medium text-darkmind-text-primary">1.0.0-beta</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-darkmind-text-secondary">Сборка</span>
                    <span className="font-medium text-darkmind-text-primary">2026.12.07</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-darkmind-text-secondary">Режим</span>
                    <span className="font-medium text-darkmind-text-primary">Разработка</span>
                  </div>
                  <Button variant="ghost" size="sm" className="mt-4" onClick={() => notify('Обновлений не найдено')}>
                    Проверить обновления
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Save Button */}
          <div className="pt-6 border-t border-darkmind-border-primary">
            <Button className="w-full sm:w-auto" onClick={() => notify('Изменения сохранены')}>
              Сохранить изменения
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
