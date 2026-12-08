import { Card, CardContent } from '@/components/ui';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

const SearchIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const ArrowRightIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
  </svg>
);

const KeyboardIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16.938V7c0-2.421 2.18-3.682 4-2.27V7M22 13V7a1.5 1.5 0 00-1.5-1.5H5.25a2.25 2.25 0 00-2.25 2.25v6" />
  </svg>
);

const BookOpenIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const MessageCircleIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h4m4 0h4m-4 0a2 2 0 100 4 2 2 0 000-4zm0-4a2 2 0 110 4 2 2 0 010-4zm-6 8a2 2 0 100-4 2 2 0 000 4zm4-4a2 2 0 110-4 2 2 0 010-4z" />
  </svg>
);

const BugIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
);

interface HelpSection {
  title: string;
  icon: React.ReactNode;
  items: { title: string; description: string }[];
}

const helpSections: HelpSection[] = [
  {
    title: 'Начало работы',
    icon: <BookOpenIcon />,
    items: [
      { title: 'Добро пожаловать в DARKMIND', description: 'Обзор возможностей и быстрый тур по интерфейсу' },
      { title: 'Руководство по быстрому старту', description: 'Первые шаги: создание проекта, чат, режимы работы' },
      { title: 'Две архитектуры работы', description: 'AI Workspace для чатов и DARKMIND для автономных задач' },
      { title: 'Основы AI Workspace', description: 'Чат-интерфейс, контекст, память, настройки модели' },
    ],
  },
  {
    title: 'Режимы работы',
    icon: <MessageCircleIcon />,
    items: [
      { title: 'AI Workspace', description: 'Конвенциональный чат с ИИ, сохранение истории, контекст проектов' },
      { title: 'DARKMIND (Автономный)', description: 'Мультиагентное выполнение сложных задач без постоянного контроля' },
      { title: 'Переключение режимов', description: 'Как выбирать правильный режим для вашей задачи' },
      { title: 'Настройка поведения', description: 'Системные промпты, температура, лимиты токенов' },
    ],
  },
  {
    title: 'Ключевые функции',
    icon: <KeyboardIcon />,
    items: [
      { title: 'Проекты и База знаний', description: 'Организация работы, прогресс, персональная память ИИ' },
      { title: 'Плагины и MCP серверы', description: 'Расширение возможностей: Unreal, Blender, GitHub, Filesystem' },
      { title: 'Настройки и персонализация', description: 'Темы, компактный режим, анимации, API ключи, безопасность' },
      { title: 'Профиль и активность', description: 'Статистика, сессии, XP, достижения, настройки уведомлений' },
    ],
  },
  {
    title: 'Поддержка и ресурсы',
    icon: <BugIcon />,
    items: [
      { title: 'Частые вопросы (FAQ)', description: 'Ответы на популярные вопросы по использованию' },
      { title: 'Полная документация', description: 'Подробные гайды, API референс, лучшие практики' },
      { title: 'Сообщить о проблеме', description: 'Баг-репорт, предложения функций, обратная связь' },
      { title: 'Сообщество и обновления', description: 'Discord, changelog, анонсы новых версий' },
    ],
  },
];

const shortcuts = [
  { key: 'Ctrl + K', description: 'Быстрый поиск / Командная палитра' },
  { key: 'Ctrl + N', description: 'Новый чат / Новый проект' },
  { key: 'Ctrl + Shift + P', description: 'Открыть настройки' },
  { key: 'Ctrl + /', description: 'Показать/скрыть справку по горячим клавишам' },
  { key: 'Escape', description: 'Закрыть модальное окно / Очистить поиск' },
  { key: '↑ / ↓', description: 'Навигация по истории сообщений' },
];

export default function Help() {
  return (
    <div className="min-h-screen bg-darkmind-bg-primary p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-h1 font-bold text-darkmind-text-primary">Справка и документация</h1>
            <p className="text-darkmind-text-secondary mt-2 max-w-2xl">
              Найдите ответы, изучите возможности и настройте DARKMIND под себя.
            </p>
          </div>
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-darkmind-bg-tertiary rounded-lg text-xs text-darkmind-text-tertiary">
            <KeyboardIcon className="w-4 h-4" />
            <span>Нажмите <kbd className="px-1.5 py-0.5 bg-darkmind-bg-secondary rounded text-darkmind-text-primary">Ctrl + /</kbd> для горячих клавиш</span>
          </div>
        </div>

        {/* Search */}
        <div className="mb-10">
          <div className="relative max-w-2xl">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-darkmind-text-tertiary" />
            <input
              type="search"
              placeholder="Поиск по справке, документации, FAQ..."
              className="w-full pl-12 pr-4 py-3.5 bg-darkmind-bg-secondary border border-darkmind-border-primary rounded-xl text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent text-base"
            />
          </div>
        </div>

        {/* Help Sections */}
        <div className="space-y-8">
          {helpSections.map((section) => (
            <section key={section.title} className="animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-lg bg-darkmind-accent-purple-light flex items-center justify-center text-darkmind-accent-purple">
                  {section.icon}
                </div>
                <h2 className="text-h4 font-semibold text-darkmind-text-primary">{section.title}</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {section.items.map((item) => (
                  <Card key={item.title} variant="elevated" className="overflow-hidden hover:border-darkmind-accent-purple/30 transition-colors">
                    <CardContent className="p-5">
                      <h3 className="font-medium text-darkmind-text-primary mb-2">{item.title}</h3>
                      <p className="text-sm text-darkmind-text-secondary">{item.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          ))}

          {/* Keyboard Shortcuts */}
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-300" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg bg-darkmind-accent-orange-light flex items-center justify-center text-darkmind-accent-orange">
                <KeyboardIcon />
              </div>
              <h2 className="text-h4 font-semibold text-darkmind-text-primary">Горячие клавиши</h2>
            </div>
            <Card variant="elevated" className="overflow-hidden">
              <CardContent className="p-2">
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                  {shortcuts.map((shortcut) => (
                    <div
                      key={shortcut.key}
                      className="flex items-center gap-3 p-3 bg-darkmind-bg-secondary/50 rounded-lg hover:bg-darkmind-bg-secondary transition-colors"
                    >
                      <kbd className="px-2.5 py-1 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded text-xs font-mono text-darkmind-text-primary whitespace-nowrap flex-shrink-0">
                        {shortcut.key}
                      </kbd>
                      <span className="text-sm text-darkmind-text-secondary truncate">{shortcut.description}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Contact / Feedback */}
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-300" style={{ animationDelay: '300ms' }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg bg-darkmind-accent-green-light flex items-center justify-center text-darkmind-accent-green">
                <MessageCircleIcon />
              </div>
              <h2 className="text-h4 font-semibold text-darkmind-text-primary">Нужна помощь?</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card variant="elevated" className="p-6 text-center hover:border-darkmind-accent-green/30 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-darkmind-accent-green-light flex items-center justify-center mx-auto mb-4 text-darkmind-accent-green">
                  <MessageCircleIcon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-darkmind-text-primary mb-2">Написать в поддержку</h3>
                <p className="text-sm text-darkmind-text-secondary mb-4">Получите помощь от команды DARKMIND</p>
                <Button variant="outline" size="sm">Открыть чат</Button>
              </Card>
              <Card variant="elevated" className="p-6 text-center hover:border-darkmind-accent-blue/30 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-darkmind-accent-blue-light flex items-center justify-center mx-auto mb-4 text-darkmind-accent-blue">
                  <BookOpenIcon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-darkmind-text-primary mb-2">Документация</h3>
                <p className="text-sm text-darkmind-text-secondary mb-4">Полные гайды и API референс</p>
                <Button variant="outline" size="sm">Читать</Button>
              </Card>
              <Card variant="elevated" className="p-6 text-center hover:border-darkmind-accent-orange/30 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-darkmind-accent-orange-light flex items-center justify-center mx-auto mb-4 text-darkmind-accent-orange">
                  <BugIcon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-darkmind-text-primary mb-2">Сообщить о баге</h3>
                <p className="text-sm text-darkmind-text-secondary mb-4">Помогите улучшить DARKMIND</p>
                <Button variant="outline" size="sm">Создать issue</Button>
              </Card>
              <Card variant="elevated" className="p-6 text-center hover:border-darkmind-accent-purple/30 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-darkmind-accent-purple-light flex items-center justify-center mx-auto mb-4 text-darkmind-accent-purple">
                  <ArrowRightIcon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-darkmind-text-primary mb-2">Сообщество</h3>
                <p className="text-sm text-darkmind-text-secondary mb-4">Discord, обновления, анонсы</p>
                <Button variant="outline" size="sm">Присоединиться</Button>
              </Card>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}