import { useState } from 'react';
import { Card } from '@/components/ui';
import { Button } from '@/components/ui';
import { Input } from '@/components/ui';
import { cn } from '@/lib/utils';

const BrainIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const PlusIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const SearchIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

interface MemoryItem {
  id: string;
  title: string;
  content: string;
  category: 'personal' | 'shared' | 'projects' | 'skills';
  tags: string[];
  updatedAt: string;
  size: string;
}

const categories = [
  { id: 'personal', label: 'Личная', icon: '👤', color: 'accent-purple' },
  { id: 'shared', label: 'Общая', icon: '🌐', color: 'accent-blue' },
  { id: 'projects', label: 'Проекты', icon: '📁', color: 'accent-green' },
  { id: 'skills', label: 'Навыки', icon: '⚡', color: 'accent-orange' },
] as const;

const mockMemoryItems: MemoryItem[] = [
  {
    id: '1',
    title: 'Личные заметки',
    content: 'Планы на будущее, идеи проектов, мысли о развитии...',
    category: 'personal',
    tags: ['планы', 'идеи', 'развитие'],
    updatedAt: '2 дня назад',
    size: '156 KB',
  },
  {
    id: '2',
    title: 'Общие знания',
    content: 'База данных, справочники, полезные ссылки и ресурсы...',
    category: 'shared',
    tags: ['база знаний', 'справочники', 'ресурсы'],
    updatedAt: '1 неделя назад',
    size: '2.4 MB',
  },
  {
    id: '3',
    title: 'Заметки DARKMIND',
    content: 'Техническая документация, архитектурные решения, API...',
    category: 'projects',
    tags: ['DARKMIND', 'архитектура', 'API'],
    updatedAt: '3 часа назад',
    size: '890 KB',
  },
  {
    id: '4',
    title: 'Исследование Game Dev',
    content: 'Unreal Engine 5, Blueprints, C++, репликация, Niagara...',
    category: 'projects',
    tags: ['UE5', 'Blueprints', 'C++', 'Niagara'],
    updatedAt: '1 день назад',
    size: '5.2 MB',
  },
  {
    id: '5',
    title: 'TypeScript & React Patterns',
    content: 'Паттерны, хуки, производительность, лучшие практики...',
    category: 'skills',
    tags: ['TypeScript', 'React', 'паттерны', 'хуки'],
    updatedAt: '5 дней назад',
    size: '1.1 MB',
  },
  {
    id: '6',
    title: 'Blender & 3D Modeling',
    content: 'Моделирование, UV, текстуры, рендер, анимация...',
    category: 'skills',
    tags: ['Blender', 'моделирование', 'рендер', 'анимация'],
    updatedAt: '2 недели назад',
    size: '3.7 MB',
  },
];

const categoryColors: Record<MemoryItem['category'], string> = {
  personal: 'accent-purple',
  shared: 'accent-blue',
  projects: 'accent-green',
  skills: 'accent-orange',
};

export default function KnowledgeBase() {
  const [activeCategory, setActiveCategory] = useState<MemoryItem['category']>('personal');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemContent, setNewItemContent] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<MemoryItem['category']>('personal');

  const filteredItems = mockMemoryItems.filter((item) => {
    const matchesCategory = item.category === activeCategory;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const categoryItemCount = (cat: MemoryItem['category']) =>
    mockMemoryItems.filter(item => item.category === cat).length;

  const totalSizeKB = mockMemoryItems.reduce((acc, item) => {
    const num = parseFloat(item.size);
    return acc + (item.size.includes('MB') ? num * 1024 : num);
  }, 0);

  const formatTotalSize = () => {
    if (totalSizeKB >= 1024) return `${(totalSizeKB / 1024).toFixed(1)} МБ`;
    return `${Math.round(totalSizeKB)} КБ`;
  };

  const handleAddItem = () => {
    if (!newItemTitle.trim()) return;
    const newItem: MemoryItem = {
      id: crypto.randomUUID(),
      title: newItemTitle,
      content: newItemContent,
      category: newItemCategory,
      tags: [],
      updatedAt: 'Только что',
      size: '0 КБ',
    };
    mockMemoryItems.unshift(newItem);
    setShowAddModal(false);
    setNewItemTitle('');
    setNewItemContent('');
  };

  return (
    <div className="min-h-screen bg-darkmind-bg-primary">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-h1 font-bold text-darkmind-text-primary">Память</h1>
            <p className="text-darkmind-text-secondary mt-1">
              Ваша персональная база знаний. Сохраняйте, организуйте и извлекайте информацию.
            </p>
          </div>
          <Button onClick={() => setShowAddModal(true)}>
            <PlusIcon className="mr-2" />
            Добавить запись
          </Button>
        </div>

        {/* Memory Stats */}
        <div className="grid gap-4 sm:grid-cols-3 mb-6">
          <Card variant="elevated" padding="md" className="text-center">
            <p className="text-h2 font-bold text-darkmind-accent-purple mb-1">
              {mockMemoryItems.length}
            </p>
            <p className="text-sm text-darkmind-text-secondary">Записей в памяти</p>
          </Card>
          <Card variant="elevated" padding="md" className="text-center">
            <p className="text-h2 font-bold text-darkmind-accent-blue mb-1">
              {formatTotalSize()}
            </p>
            <p className="text-sm text-darkmind-text-secondary">Занято памяти</p>
          </Card>
          <Card variant="elevated" padding="md" className="text-center">
            <p className="text-h2 font-bold text-darkmind-accent-green mb-1">
              {categories.length}
            </p>
            <p className="text-sm text-darkmind-text-secondary">Категорий</p>
          </Card>
        </div>

        {/* Category Tabs & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex gap-1 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2',
                  activeCategory === cat.id
                    ? `bg-[var(--color-${cat.color})-light] text-[var(--color-${cat.color})]`
                    : 'text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'
                )}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
                <span className={cn(
                  'px-2 py-0.5 text-xs rounded-full',
                  activeCategory === cat.id
                    ? 'bg-darkmind-bg-secondary text-darkmind-text-primary'
                    : 'bg-darkmind-bg-tertiary text-darkmind-text-tertiary'
                )}>
                  {categoryItemCount(cat.id)}
                </span>
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-darkmind-text-tertiary" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск в памяти..."
              className="pl-10 pr-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent w-full"
            />
          </div>
        </div>

        {/* Memory Items Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center p-8 text-center rounded-2xl bg-darkmind-bg-secondary border border-darkmind-border-primary">
              <BrainIcon className="w-14 h-14 mx-auto text-darkmind-text-secondary mb-3" />
              <h2 className="text-h4 font-semibold text-darkmind-text-primary mb-2">
                {searchQuery ? 'Ничего не найдено' : 'Записей нет'}
              </h2>
              <p className="text-darkmind-text-secondary mb-6 max-w-xs">
                {searchQuery
                  ? 'Попробуйте изменить запрос или выбрать другую категорию'
                  : 'Создайте первую запись в этой категории'}
              </p>
              <Button onClick={() => setShowAddModal(true)}>
                <PlusIcon className="mr-2" />
                {searchQuery ? 'Сбросить поиск' : 'Создать запись'}
              </Button>
            </div>
          ) : (
            filteredItems.map((item) => (
              <Card key={item.id} variant="elevated" padding="none" className="overflow-hidden flex flex-col h-full">
                <div className={cn("h-1.5", `bg-[var(--color-${categoryColors[item.category]})]`)} />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h3 className="font-semibold text-darkmind-text-primary truncate flex-1">{item.title}</h3>
                    <span className={cn("px-2.5 py-0.5 text-xs font-medium rounded-full flex-shrink-0", `bg-[var(--color-${categoryColors[item.category]})-light] text-[var(--color-${categoryColors[item.category]})]`)}>
                      {categories.find(c => c.id === item.category)?.icon}
                    </span>
                  </div>
                  <p className="text-sm text-darkmind-text-secondary line-clamp-3 flex-1">{item.content}</p>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {item.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="px-2 py-0.5 text-xs bg-darkmind-bg-tertiary text-darkmind-text-tertiary rounded">
                        {tag}
                      </span>
                    ))}
                    {item.tags.length > 3 && (
                      <span className="px-2 py-0.5 text-xs bg-darkmind-bg-tertiary text-darkmind-text-tertiary rounded">
                        +{item.tags.length - 3}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-darkmind-border-primary">
                    <span className="text-xs text-darkmind-text-tertiary">{item.updatedAt}</span>
                    <span className="text-xs text-darkmind-text-tertiary">{item.size}</span>
                  </div>
                </div>
              </Card>
            ))
          )}

          {/* Add Item Card */}
          <Card variant="outlined" padding="none" className="flex flex-col h-full border-2 border-dashed border-darkmind-border-primary hover:border-darkmind-accent-purple/50 transition-colors">
            <div className="flex-1 flex items-center justify-center p-8">
              <button
                onClick={() => setShowAddModal(true)}
                className="w-full flex flex-col items-center gap-3 p-8 text-center hover:bg-darkmind-bg-hover rounded-xl transition-colors"
              >
                <div className="w-16 h-16 rounded-full bg-darkmind-accent-purple-light flex items-center justify-center">
                  <PlusIcon className="w-8 h-8 text-darkmind-accent-purple" />
                </div>
                <span className="font-medium text-darkmind-text-primary">Добавить запись</span>
                <span className="text-sm text-darkmind-text-tertiary">Сохраните знания в памяти</span>
              </button>
            </div>
          </Card>
        </div>

        {/* Add Memory Item Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 animate-in fade-in">
            <div className="bg-darkmind-bg-secondary rounded-2xl p-6 w-full max-w-md mx-4 animate-in slide-in-from-bottom max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-h5 font-semibold text-darkmind-text-primary">Новая запись в памяти</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-darkmind-text-secondary mb-1">Категория</label>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setNewItemCategory(cat.id)}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 flex-shrink-0',
                          newItemCategory === cat.id
                            ? `bg-[var(--color-${cat.color})-light] text-[var(--color-${cat.color})]`
                            : 'text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'
                        )}
                      >
                        <span>{cat.icon}</span>
                        <span>{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-darkmind-text-secondary mb-1">Заголовок</label>
                  <Input
                    value={newItemTitle}
                    onChange={(e) => setNewItemTitle(e.target.value)}
                    placeholder="Например: Заметки по трансформерам"
                    className="w-full"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-darkmind-text-secondary mb-1">Содержимое</label>
                  <textarea
                    value={newItemContent}
                    onChange={(e) => setNewItemContent(e.target.value)}
                    placeholder="Детальное описание, заметки, код, ссылки..."
                    rows={5}
                    className="w-full px-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent resize-none"
                  />
                </div>
                <div className="flex items-center gap-2 text-sm text-darkmind-text-tertiary">
                  <BrainIcon className="w-4 h-4" />
                  <span>Эта запись будет доступна ИИ для контекста в чатах и задачах DARKMIND</span>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 mt-6">
                <Button variant="secondary" onClick={() => setShowAddModal(false)}>
                  Отмена
                </Button>
                <Button onClick={handleAddItem} disabled={!newItemTitle.trim()}>
                  Сохранить
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
