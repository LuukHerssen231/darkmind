import { useState } from 'react';
import { ModeInfo } from '@/lib/utils';
import { ModeCard } from '@/components/modes/ModeCard';
import { ModeSelector } from '@/components/modes/ModeSelector';
import { ToolPalette } from '@/components/modes/ToolPalette';

const modes: ModeInfo[] = [
  { id: 'teacher', name: 'Учитель', icon: '🎓', description: 'Структурированное обучение и преподавание', keyFeatures: ['Конструктор учебных планов', 'Планировщик уроков', 'Генератор тестов', 'Трекер прогресса'] },
  { id: 'tutor', name: 'Репетитор', icon: '👨‍🏫', description: 'Персонализированное 1:1 обучение', keyFeatures: ['Персональный путь обучения', 'Интервальные повторения', 'Панель прогресса', 'Система обратной связи'] },
  { id: 'curator', name: 'Куратор', icon: '🎯', description: 'Постановка целей и отслеживание прогресса', keyFeatures: ['Постановка целей', 'Трекер вех', 'Аналитика прогресса', 'Библиотека ресурсов'] },
  { id: 'developer', name: 'Разработчик', icon: '💻', description: 'Программирование и техническая работа', keyFeatures: ['Редактор кода', 'Интеграция с Git', 'Инструменты тестирования', 'Отладка', 'Менеджер развёртывания'] },
  { id: 'researcher', name: 'Исследователь', icon: '🔬', description: 'Глубокое исследование и анализ', keyFeatures: ['Анализ источников', 'Менеджер цитирования', 'Проверка гипотез', 'Обзор литературы', 'Синтез данных'] },
  { id: 'creator', name: 'Творец', icon: '✨', description: 'Генерация креативного контента', keyFeatures: ['Генератор контента', 'Создатель изображений', 'Набор инструментов дизайна', 'Перенос стиля', 'Создатель презентаций'] },
  { id: 'analyst', name: 'Аналитик', icon: '📈', description: 'Анализ данных и отчётность', keyFeatures: ['Визуализация данных', 'Статистический анализ', 'Генератор отчётов', 'Распознавание паттернов', 'Прогнозирование'] },
  { id: 'workspace', name: 'AI Workspace', icon: '💬', description: 'Универсальный ИИ-ассистент', keyFeatures: ['Чат-интерфейс', 'Менеджер файлов', 'Выполнение кода', 'Поиск', 'Настройки'] },
];

export default function ModesGallery() {
  const [selectedMode, setSelectedMode] = useState<ModeInfo>(modes[0]);

  const handleModeSelect = (modeId: string) => {
    const mode = modes.find((m) => m.id === modeId);
    if (mode) setSelectedMode(mode);
  };

  return (
    <div className="min-h-screen bg-darkmind-bg-primary flex">
      <div className="w-64 bg-darkmind-bg-secondary border-r border-darkmind-border-primary transition-all duration-normal">
        <div className="flex items-center justify-between h-14 px-3 border-b border-darkmind-border-primary">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-darkmind-accent-purple-light">
            <span className="text-darkmind-accent-purple font-bold text-h6">DARKMIND</span>
          </div>
          <button
            onClick={() => handleModeSelect('workspace')}
            className="p-1.5 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover transition-colors"
          >
            <span className="text-darkmind-text-secondary">DARKMIND</span>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            <ModeSelector
              modes={modes}
              selectedMode={selectedMode}
              onSelectMode={handleModeSelect}
            />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {modes.map((mode) => (
                <ModeCard
                  key={mode.id}
                  mode={mode}
                  isSelected={mode.id === selectedMode.id}
                  onSelectMode={handleModeSelect}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto p-6">
          <ToolPalette mode={selectedMode} />
        </div>
      </div>
    </div>
  );
}