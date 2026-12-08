import { useState } from 'react';
import { Card } from '@/components/ui';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

const PlayIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const BookOpenIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2 12h20M7 3l10 10L17 3M12 18l10-10L12 2m-1 16l-10 10L2 8" />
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

interface Course {
  id: string;
  title: string;
  description: string;
  duration: string;
  lessons: number;
  completed: number;
  category: string;
  categoryColor: string;
  progress: number;
  isNew?: boolean;
}

const mockCourses: Course[] = [
  {
    id: '1',
    title: 'Основы работы с DARKMIND',
    description: 'Полное руководство по использованию автономной интеллектуальной системы',
    duration: '4 часа',
    lessons: 12,
    completed: 8,
    category: 'Базовый',
    categoryColor: 'accent-green',
    progress: 67,
  },
  {
    id: '2',
    title: 'Продвинутое промпт-инжиниринг',
    description: 'Техники создания эффективных промптов для сложных задач',
    duration: '6 часов',
    lessons: 18,
    completed: 3,
    category: 'Продвинутый',
    categoryColor: 'accent-blue',
    progress: 17,
    isNew: true,
  },
  {
    id: '3',
    title: 'Мультиагентные системы',
    description: 'Архитектура и координация нескольких ИИ-агентов для решения задач',
    duration: '8 часов',
    lessons: 24,
    completed: 0,
    category: 'Эксперт',
    categoryColor: 'accent-purple',
    progress: 0,
  },
  {
    id: '4',
    title: 'Интеграция с MCP серверами',
    description: 'Подключение внешних инструментов и источников данных через Model Context Protocol',
    duration: '3 часа',
    lessons: 10,
    completed: 10,
    category: 'Интеграция',
    categoryColor: 'accent-orange',
    progress: 100,
  },
  {
    id: '5',
    title: 'Безопасность и приватность',
    description: 'Лучшие практики защиты данных при работе с ИИ-системами',
    duration: '2 часа',
    lessons: 8,
    completed: 5,
    category: 'Безопасность',
    categoryColor: 'accent-red',
    progress: 63,
  },
  {
    id: '6',
    title: 'Разработка плагинов для DARKMIND',
    description: 'Создание пользовательских расширений и интеграций',
    duration: '5 часов',
    lessons: 15,
    completed: 0,
    category: 'Разработка',
    categoryColor: 'accent-blue',
    progress: 0,
    isNew: true,
  },
];

const categoryLabels: Record<string, string> = {
  'Базовый': 'Начинающим',
  'Продвинутый': 'С опытом',
  'Эксперт': 'Эксперты',
  'Интеграция': 'Интеграции',
  'Безопасность': 'SecOps',
  'Разработка': 'Dev',
};

export default function Learning() {
  const [filter, setFilter] = useState<'all' | 'in-progress' | 'completed' | 'not-started'>('all');

  const filteredCourses = mockCourses.filter(course => {
    if (filter === 'all') return true;
    if (filter === 'completed') return course.progress === 100;
    if (filter === 'in-progress') return course.progress > 0 && course.progress < 100;
    if (filter === 'not-started') return course.progress === 0;
    return true;
  });

  const completedCount = mockCourses.filter(c => c.progress === 100).length;
  const inProgressCount = mockCourses.filter(c => c.progress > 0 && c.progress < 100).length;
  const totalHours = mockCourses.reduce((sum, c) => sum + parseInt(c.duration), 0);

  return (
    <div className="min-h-screen bg-darkmind-bg-primary">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-h1 font-bold text-darkmind-text-primary">Обучение</h1>
            <p className="text-darkmind-text-secondary mt-1">
              Курсы, гайды и тренинги для мастерства работы с DARKMIND.
            </p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <Card variant="elevated" padding="md" className="text-center">
            <div className="text-3xl font-bold text-darkmind-text-primary bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue bg-clip-text text-transparent">
              {mockCourses.length}
            </div>
            <div className="text-sm text-darkmind-text-secondary mt-1">Курсов всего</div>
          </Card>
          <Card variant="elevated" padding="md" className="text-center">
            <div className="text-3xl font-bold text-darkmind-accent-green bg-gradient-to-r from-darkmind-accent-green to-darkmind-accent-green/70 bg-clip-text text-transparent">
              {completedCount}
            </div>
            <div className="text-sm text-darkmind-text-secondary mt-1">Завершено</div>
          </Card>
          <Card variant="elevated" padding="md" className="text-center">
            <div className="text-3xl font-bold text-darkmind-accent-blue bg-gradient-to-r from-darkmind-accent-blue to-darkmind-accent-blue/70 bg-clip-text text-transparent">
              {inProgressCount}
            </div>
            <div className="text-sm text-darkmind-text-secondary mt-1">В процессе</div>
          </Card>
          <Card variant="elevated" padding="md" className="text-center">
            <div className="text-3xl font-bold text-darkmind-accent-orange bg-gradient-to-r from-darkmind-accent-orange to-darkmind-accent-orange/70 bg-clip-text text-transparent">
              {totalHours}ч
            </div>
            <div className="text-sm text-darkmind-text-secondary mt-1">Всего часов</div>
          </Card>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {([
            { value: 'all', label: 'Все курсы' },
            { value: 'in-progress', label: 'В процессе' },
            { value: 'not-started', label: 'Не начато' },
            { value: 'completed', label: 'Завершено' },
          ] as const).map(({ value, label }) => (
            <Button
              key={value}
              variant={filter === value ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setFilter(value)}
              className="transition-all"
            >
              {label}
            </Button>
          ))}
        </div>

        {/* Courses Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          {filteredCourses.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <BookOpenIcon className="w-12 h-12 mx-auto text-darkmind-text-tertiary" />
              <p className="text-darkmind-text-secondary mt-4">Курсов не найдено</p>
              <p className="text-darkmind-text-tertiary text-sm mt-1">Попробуйте изменить фильтр</p>
            </div>
          ) : (
            filteredCourses.map((course) => (
              <Card key={course.id} variant="elevated" padding="none" className="overflow-hidden flex flex-col h-full">
                <div className={cn("h-1.5", `bg-[var(--color-${course.categoryColor})]`)} />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn("px-2 py-0.5 text-xs font-medium rounded-full", `bg-[var(--color-${course.categoryColor})/15] text-[var(--color-${course.categoryColor})]`)}>
                          {categoryLabels[course.category] || course.category}
                        </span>
                        {course.isNew && (
                          <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-darkmind-accent-purple/15 text-darkmind-accent-purple">
                            Новое
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-darkmind-text-primary truncate">{course.title}</h3>
                      <p className="text-sm text-darkmind-text-secondary mt-1 line-clamp-2">{course.description}</p>
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-darkmind-text-secondary">Прогресс</span>
                        <span className="font-medium text-darkmind-text-primary">{course.progress}%</span>
                      </div>
                      <div className="w-full h-2 bg-darkmind-bg-tertiary rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r transition-all duration-500"
                          style={{
                            width: `${course.progress}%`,
                            background: `var(--color-${course.categoryColor})`,
                          }}
                        />
                      </div>
                      <div className="flex items-center gap-3 text-sm text-darkmind-text-secondary">
                        <span className="flex items-center gap-1">
                          <PlayIcon className="w-4 h-4" />
                          {course.duration}
                        </span>
                        <span className="flex items-center gap-1">
                          <CheckIcon className="w-4 h-4" />
                          {course.completed}/{course.lessons} уроков
                        </span>
                      </div>
                    </div>
                    <Button
                      variant={course.progress === 0 ? 'primary' : 'secondary'}
                      size="sm"
                      className="w-full"
                    >
                      {course.progress === 0 ? 'Начать' : course.progress === 100 ? 'Повторить' : 'Продолжить'}
                      <ArrowRightIcon className="ml-1.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}

          {/* Add Course Card */}
          <Card variant="outlined" padding="none" className="flex flex-col h-full border-2 border-dashed border-darkmind-border-primary hover:border-darkmind-accent-purple/50 transition-colors">
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="w-full flex flex-col items-center gap-3 p-8 text-center hover:bg-darkmind-bg-hover rounded-xl transition-colors">
                <div className="w-16 h-16 rounded-full bg-darkmind-accent-purple-light flex items-center justify-center">
                  <svg className="w-8 h-8 text-darkmind-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <span className="font-medium text-darkmind-text-primary">Добавить курс</span>
                <span className="text-sm text-darkmind-text-tertiary">Импорт или создание собственного</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}