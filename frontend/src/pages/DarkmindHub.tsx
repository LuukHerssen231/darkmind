import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

const BrainIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-6 h-6", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const ZapIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-6 h-6", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const ArrowRightIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
  </svg>
);

const CheckIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const SparklesIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-6 h-6", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M5 21v-4M3 19h4M21 3v4M19 5h4M21 21v-4M19 19h4" />
  </svg>
);

const MessageCircleIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h4m4 0h4m-4 0a2 2 0 100 4 2 2 0 000-4zm0-4a2 2 0 110 4 2 2 0 010-4zm-6 8a2 2 0 100-4 2 2 0 000 4zm4-4a2 2 0 110-4 2 2 0 010-4z" />
  </svg>
);

const FolderIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
  </svg>
);

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface ModeConfig {
  id: 'workspace' | 'darkmind';
  label: string;
  description: string;
  icon: React.ReactNode;
  accentColor: string;
  accentLight: string;
  features: Feature[];
  ctaText: string;
  route: string;
}

const modes: ModeConfig[] = [
  {
    id: 'workspace',
    label: 'AI Workspace',
    description: 'Конвенциональный чат с ИИ для общения, анализа, кодинга и обучения. Полная история, контекст проектов, настройка параметров модели.',
    icon: <BrainIcon />,
    accentColor: 'accent-purple',
    accentLight: 'accent-purple-light',
    ctaText: 'Открыть Workspace',
    route: '/workspace',
    features: [
      { icon: <MessageCircleIcon />, title: 'Умный чат', description: 'Контекстные диалоги с сохранением истории' },
      { icon: <SparklesIcon />, title: 'Настройка модели', description: 'Температура, токены, системный промпт' },
      { icon: <FolderIcon />, title: 'Контекст проектов', description: 'Привязка проектов и базы знаний к чату' },
      { icon: <ZapIcon />, title: 'Быстрые действия', description: 'Шаблоны, сниппеты, горячие клавиши' },
    ],
  },
  {
    id: 'darkmind',
    label: 'DARKMIND (Автономный)',
    description: 'Мультиагентная система для автономного выполнения сложных задач. Планирование, исполнение, верификация без постоянного контроля.',
    icon: <ZapIcon />,
    accentColor: 'accent-orange',
    accentLight: 'accent-orange-light',
    ctaText: 'Запустить DARKMIND',
    route: '/darkmind',
    features: [
      { icon: <ZapIcon />, title: 'Автономные задачи', description: 'Ставьте цели — система сама планирует и выполняет' },
      { icon: <CheckIcon />, title: 'Мультиагентность', description: 'Планировщик, Исполнитель, Верификатор, Критик' },
      { icon: <BrainIcon />, title: 'Самокоррекция', description: 'Автоматическое обнаружение и исправление ошибок' },
      { icon: <SparklesIcon />, title: 'Инструменты и MCP', description: 'Unreal, Blender, GitHub, Filesystem, Web Search' },
    ],
  },
];

export default function DarkmindHub() {
  const navigate = useNavigate();

  const handleNavigate = (route: string) => {
    navigate(route);
  };

  return (
    <div className="min-h-screen bg-darkmind-bg-primary p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-darkmind-accent-purple-light text-darkmind-accent-purple text-sm font-medium mb-6">
            <SparklesIcon className="w-4 h-4" />
            <span>DARKMIND Hub — выберите режим работы</span>
          </div>
          <h1 className="text-h1 font-bold text-darkmind-text-primary mb-4">
            Два режима,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-orange">
              одна мощь
            </span>
          </h1>
          <p className="text-h5 text-darkmind-text-secondary max-w-3xl mx-auto leading-relaxed">
            AI Workspace — для диалогов, анализа и творчества. DARKMIND — для автономного решения сложных задач.
            Переключайтесь мгновенно, не теряя контекст.
          </p>
        </header>

        {/* Mode Cards */}
        <div className="grid gap-8 lg:grid-cols-2 max-w-5xl mx-auto">
          {modes.map((mode) => (
            <Card
              key={mode.id}
              variant="elevated"
              className="relative overflow-hidden p-0 h-full animate-in fade-in slide-in-from-bottom-4 duration-500"
              style={{ animationDelay: mode.id === 'workspace' ? '100ms' : '200ms' }}
            >
              {/* Accent Bar */}
              <div className={cn("h-1.5", `bg-[var(--color-${mode.accentColor})]`)} />

              <div className="p-8 flex flex-col h-full">
                {/* Header */}
                <div className="flex items-start gap-4 mb-6">
                  <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0", `bg-[var(--color-${mode.accentLight})] text-[var(--color-${mode.accentColor})]`)}>
                    {mode.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-h3 font-bold text-darkmind-text-primary">{mode.label}</h2>
                    <p className="text-darkmind-text-secondary mt-2">{mode.description}</p>
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-3 mb-8 flex-1">
                  {mode.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-darkmind-bg-hover transition-colors">
                      <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0", `bg-[var(--color-${mode.accentLight})] text-[var(--color-${mode.accentColor})]`)}>
                        {feature.icon}
                      </div>
                      <div>
                        <h4 className="font-medium text-darkmind-text-primary">{feature.title}</h4>
                        <p className="text-sm text-darkmind-text-secondary mt-0.5">{feature.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <div className="flex items-center gap-3">
                  <Button
                    onClick={() => handleNavigate(mode.route)}
                    className="flex-1"
                    style={{
                      backgroundColor: `var(--color-${mode.accentColor})`,
                      borderColor: `var(--color-${mode.accentColor})`,
                    }}
                  >
                    <span className="flex items-center justify-center gap-2">
                      {mode.ctaText}
                      <ArrowRightIcon />
                    </span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleNavigate(mode.route)}
                    className="text-sm"
                  >
                    Подробнее
                  </Button>
                </div>
              </div>

              {/* Decorative glow */}
              <div
                className="absolute bottom-0 right-0 w-48 h-48 rounded-full opacity-10 blur-3xl pointer-events-none"
                style={{ backgroundColor: `var(--color-${mode.accentColor})` }}
              />
            </Card>
          ))}
        </div>

        {/* Comparison Table */}
        <section className="mt-16 animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: '300ms' }}>
          <h2 className="text-h3 font-bold text-darkmind-text-primary text-center mb-8">
            Сравнение режимов
          </h2>
          <Card variant="elevated" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-darkmind-border-primary bg-darkmind-bg-secondary/50">
                    <th className="p-4 text-left font-semibold text-darkmind-text-primary">Характеристика</th>
                    <th className="p-4 text-center font-semibold text-darkmind-text-primary">
                      <BrainIcon className="w-5 h-5 mx-auto text-darkmind-accent-purple" />
                      <span className="sr-only">AI Workspace</span>
                    </th>
                    <th className="p-4 text-center font-semibold text-darkmind-text-primary">
                      <ZapIcon className="w-5 h-5 mx-auto text-darkmind-accent-orange" />
                      <span className="sr-only">DARKMIND</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-darkmind-border-primary/50">
                  {[
                    { feature: 'Тип взаимодействия', workspace: 'Диалог (человек ↔ ИИ)', darkmind: 'Автономный (цель → результат)' },
                    { feature: 'Контроль', workspace: 'Полный ручной контроль', darkmind: 'Делегирование с верификацией' },
                    { feature: 'Сложность задач', workspace: 'Простые и средние', darkmind: 'Сложные, многошаговые' },
                    { feature: 'Время выполнения', workspace: 'Мгновенно', darkmind: 'Минуты / часы' },
                    { feature: 'Инструменты', workspace: 'Базовые (поиск, код)', darkmind: 'Полный MCP стек + плагины' },
                    { feature: 'Память', workspace: 'Контекст чата + проекты', darkmind: 'Долгосрочная + рабочая память' },
                    { feature: 'Подходит для', workspace: 'Обучение, анализ, кодинг, идеи', darkmind: 'Рефакторинг, генерация, исследование, билд' },
                  ].map((row, index) => (
                    <tr key={index} className={index % 2 === 0 ? 'bg-darkmind-bg-secondary/30' : ''}>
                      <td className="p-4 font-medium text-darkmind-text-primary">{row.feature}</td>
                      <td className="p-4 text-center text-darkmind-text-secondary">{row.workspace}</td>
                      <td className="p-4 text-center text-darkmind-text-secondary">{row.darkmind}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>

        {/* Quick Tips */}
        <section className="mt-12 animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: '400ms' }}>
          <h2 className="text-h3 font-bold text-darkmind-text-primary text-center mb-6">
            Советы по выбору
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: BrainIcon, title: 'Начинаете с нуля?', desc: 'AI Workspace — лучше для изучения и экспериментов', route: '/workspace' },
              { icon: ZapIcon, title: 'Есть чёткая цель?', desc: 'DARKMIND — для «сделай это за меня» задач', route: '/darkmind' },
              { icon: FolderIcon, title: 'Работаете в проекте?', desc: 'Оба режима имеют доступ к проектам и памяти', route: '/workspace' },
              { icon: SparklesIcon, title: 'Нужен код/файлы?', desc: 'DARKMIND пишет и редактирует файлы автономно', route: '/darkmind' },
            ].map((tip, index) => (
              <Card key={index} variant="outlined" className="p-5 text-center hover:border-darkmind-accent-purple/30 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-darkmind-accent-purple-light flex items-center justify-center mx-auto mb-3 text-darkmind-accent-purple">
                  <tip.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-darkmind-text-primary mb-1">{tip.title}</h3>
                <p className="text-sm text-darkmind-text-secondary mb-4">{tip.desc}</p>
                <Button variant="ghost" size="sm" onClick={() => handleNavigate(tip.route)}>
                  Попробовать
                </Button>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}