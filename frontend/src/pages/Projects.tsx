import { useState } from 'react';
import { Card } from '@/components/ui';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

const PlusIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const MoreIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
  </svg>
);

const EditIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);

interface Project {
  id: string;
  name: string;
  description: string;
  progress: number;
  status: 'active' | 'completed' | 'on-hold';
  updatedAt: string;
  color: string;
}

const mockProjects: Project[] = [
  {
    id: '1',
    name: 'DARKMIND',
    description: 'Автономная интеллектуальная система с мультиагентным выполнением задач',
    progress: 75,
    status: 'active',
    updatedAt: '2 часа назад',
    color: 'accent-purple',
  },
  {
    id: '2',
    name: 'Game Dev Learning',
    description: 'Изучение разработки игр на Unreal Engine 5',
    progress: 45,
    status: 'active',
    updatedAt: '1 день назад',
    color: 'accent-blue',
  },
  {
    id: '3',
    name: 'Neural Networks Research',
    description: 'Исследование архитектур трансформеров и механизмов внимания',
    progress: 20,
    status: 'on-hold',
    updatedAt: '3 дня назад',
    color: 'accent-green',
  },
  {
    id: '4',
    name: '3D Modeling Portfolio',
    description: 'Создание портфолио 3D моделей для Blender',
    progress: 90,
    status: 'completed',
    updatedAt: '1 неделю назад',
    color: 'accent-orange',
  },
  {
    id: '5',
    name: 'Health Tracking',
    description: 'Приложение для отслеживания здоровья и тренировок',
    progress: 60,
    status: 'active',
    updatedAt: '5 часов назад',
    color: 'accent-red',
  },
];

const statusLabels: Record<Project['status'], string> = {
  active: 'Активно',
  completed: 'Завершено',
  'on-hold': 'На паузе',
};

const statusColors: Record<Project['status'], string> = {
  active: 'bg-darkmind-accent-green-light text-darkmind-accent-green',
  completed: 'bg-darkmind-accent-blue-light text-darkmind-accent-blue',
  'on-hold': 'bg-darkmind-accent-orange-light text-darkmind-accent-orange',
};

export default function Projects() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');

  const handleCreateProject = () => {
    if (!newProjectName.trim()) return;
    const newProject: Project = {
      id: crypto.randomUUID(),
      name: newProjectName,
      description: newProjectDesc,
      progress: 0,
      status: 'active',
      updatedAt: 'Только что',
      color: 'accent-purple',
    };
    mockProjects.unshift(newProject);
    setShowCreateModal(false);
    setNewProjectName('');
    setNewProjectDesc('');
  };

  return (
    <div className="min-h-screen bg-darkmind-bg-primary">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-h1 font-bold text-darkmind-text-primary">Проекты</h1>
            <p className="text-darkmind-text-secondary mt-1">
              Управляйте проектами, отслеживайте прогресс и организуйте работу в одном месте.
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)}>
            <PlusIcon className="mr-2" />
            Новый проект
          </Button>
        </div>

        {/* Projects Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {mockProjects.map((project) => (
            <Card key={project.id} variant="elevated" padding="none" className="overflow-hidden flex flex-col h-full">
              <div className={cn("h-1.5", `bg-[var(--color-${project.color})]`)} />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-darkmind-text-primary truncate">{project.name}</h3>
                    <p className="text-sm text-darkmind-text-secondary mt-1 line-clamp-2">{project.description}</p>
                  </div>
                  <span className={cn("px-2.5 py-0.5 text-xs font-medium rounded-full flex-shrink-0", statusColors[project.status])}>
                    {statusLabels[project.status]}
                  </span>
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-darkmind-text-secondary">Прогресс</span>
                      <span className="font-medium text-darkmind-text-primary">{project.progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-darkmind-bg-tertiary rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r transition-all duration-500"
                        style={{
                          width: `${project.progress}%`,
                          background: `var(--color-${project.color})`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-darkmind-border-primary">
                    <span className="text-xs text-darkmind-text-tertiary">Обновлено: {project.updatedAt}</span>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" className="p-1.5" aria-label="Редактировать проект">
                        <EditIcon />
                      </Button>
                      <Button variant="ghost" size="sm" className="p-1.5" aria-label="Дополнительные действия">
                        <MoreIcon />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {/* Create Project Card */}
          <Card variant="outlined" padding="none" className="flex flex-col h-full border-2 border-dashed border-darkmind-border-primary hover:border-darkmind-accent-purple/50 transition-colors">
            <div className="flex-1 flex items-center justify-center p-8">
              <button
                onClick={() => setShowCreateModal(true)}
                className="w-full flex flex-col items-center gap-3 p-8 text-center hover:bg-darkmind-bg-hover rounded-xl transition-colors"
              >
                <div className="w-16 h-16 rounded-full bg-darkmind-accent-purple-light flex items-center justify-center">
                  <PlusIcon className="w-8 h-8 text-darkmind-accent-purple" />
                </div>
                <span className="font-medium text-darkmind-text-primary">Создать проект</span>
                <span className="text-sm text-darkmind-text-tertiary">Начните новую работу</span>
              </button>
            </div>
          </Card>
        </div>

        {/* Create Project Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 animate-in fade-in">
            <div className="bg-darkmind-bg-secondary rounded-2xl p-6 w-full max-w-md mx-4 animate-in slide-in-from-bottom">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-h5 font-semibold text-darkmind-text-primary">Создать проект</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-darkmind-text-secondary mb-1">Название проекта</label>
                  <input
                    type="text"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    placeholder="Например: Мой новый проект"
                    className="w-full px-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-darkmind-text-secondary mb-1">Описание (необязательно)</label>
                  <textarea
                    value={newProjectDesc}
                    onChange={(e) => setNewProjectDesc(e.target.value)}
                    placeholder="Краткое описание проекта..."
                    rows={3}
                    className="w-full px-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent resize-none"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 mt-6">
                <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
                  Отмена
                </Button>
                <Button onClick={handleCreateProject} disabled={!newProjectName.trim()}>
                  Создать
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
