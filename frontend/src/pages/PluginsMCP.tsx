import { useState, useContext } from 'react';
import { Card } from '@/components/ui';
import { Button } from '@/components/ui';
import { Input } from '@/components/ui';
import { cn } from '@/lib/utils';
import { ToastContext } from '@/components/ui/Toast';

const tabs = [
  { id: 'mcp', label: 'MCP Серверы', icon: '🔌' },
  { id: 'plugins', label: 'Плагины', icon: '🧩' },
  { id: 'marketplace', label: 'Маркетплейс', icon: '🏪' },
] as const;

type TabId = typeof tabs[number]['id'];

const mockMCPServers = [
  {
    id: '1',
    name: 'Unreal Engine MCP',
    description: 'Полный доступ к Unreal Editor: Blueprint, C++, ассеты, уровни',
    status: 'connected' as const,
    version: 'v2.1.0',
    tools: 47,
    resources: 12,
    lastSync: '2 мин. назад',
    color: 'accent-blue',
  },
  {
    id: '2',
    name: 'Blender MCP',
    description: 'Моделирование, UV, текстуры, рендер, анимация через Python API',
    status: 'connected' as const,
    version: 'v1.5.3',
    tools: 32,
    resources: 8,
    lastSync: '5 мин. назад',
    color: 'accent-orange',
  },
  {
    id: '3',
    name: 'GitHub MCP',
    description: 'Репозитории, Issues, PRs, Actions, код-ревью',
    status: 'disconnected' as const,
    version: 'v1.0.0',
    tools: 28,
    resources: 5,
    lastSync: 'никогда',
    color: 'accent-purple',
  },
  {
    id: '4',
    name: 'Filesystem MCP',
    description: 'Чтение/запись файлов, поиск, отслеживание изменений',
    status: 'connected' as const,
    version: 'v1.2.0',
    tools: 15,
    resources: 3,
    lastSync: 'только что',
    color: 'accent-green',
  },
];

const mockPlugins = [
  {
    id: '1',
    name: 'Code Runner',
    description: 'Выполнение кода в песочнице: Python, JS, TS, Rust, Go',
    status: 'enabled' as const,
    version: 'v3.0.1',
    author: 'DARKMIND Team',
    downloads: '12.4k',
    tags: ['code', 'execution', 'sandbox'],
  },
  {
    id: '2',
    name: 'Web Search',
    description: 'Поиск в интернете, извлечение контента, суммаризация',
    status: 'enabled' as const,
    version: 'v2.1.0',
    author: 'Community',
    downloads: '8.7k',
    tags: ['search', 'web', 'research'],
  },
  {
    id: '3',
    name: 'Database Explorer',
    description: 'Подключение к PostgreSQL, MySQL, SQLite, MongoDB',
    status: 'disabled' as const,
    version: 'v1.4.2',
    author: 'DARKMIND Team',
    downloads: '3.2k',
    tags: ['database', 'sql', 'data'],
  },
  {
    id: '4',
    name: 'Figma Sync',
    description: 'Импорт дизайнов, токенов, компонентов из Figma',
    status: 'enabled' as const,
    version: 'v1.0.0',
    author: 'Design Team',
    downloads: '1.8k',
    tags: ['design', 'figma', 'tokens'],
  },
];

const marketplaceItems = [
  {
    id: '1',
    name: 'Docker MCP',
    description: 'Управление контейнерами, образами, сетями, томами',
    author: 'DevOps Team',
    version: 'v1.1.0',
    downloads: '5.3k',
    rating: 4.8,
    tags: ['docker', 'containers', 'devops'],
    installed: false,
  },
  {
    id: '2',
    name: 'AWS MCP',
    description: 'EC2, S3, Lambda, RDS, CloudFormation, IAM',
    author: 'Cloud Team',
    version: 'v2.0.0',
    downloads: '7.1k',
    rating: 4.6,
    tags: ['aws', 'cloud', 'infrastructure'],
    installed: false,
  },
  {
    id: '3',
    name: 'Postman Collection',
    description: 'Импорт/экспорт коллекций, запуск тестов, генерация кода',
    author: 'API Team',
    version: 'v1.3.0',
    downloads: '4.2k',
    rating: 4.4,
    tags: ['api', 'testing', 'postman'],
    installed: false,
  },
  {
    id: '4',
    name: 'Notion Sync',
    description: 'Двусторонняя синхронизация страниц, баз данных, блоков',
    author: 'Productivity Team',
    version: 'v1.0.0',
    downloads: '2.9k',
    rating: 4.7,
    tags: ['notion', 'notes', 'sync'],
    installed: true,
  },
];

const statusLabels = {
  connected: 'Подключён',
  disconnected: 'Отключён',
  connecting: 'Подключение...',
  error: 'Ошибка',
};

const statusColors = {
  connected: 'bg-darkmind-accent-green-light text-darkmind-accent-green',
  disconnected: 'bg-darkmind-bg-tertiary text-darkmind-text-tertiary',
  connecting: 'bg-darkmind-accent-orange-light text-darkmind-accent-orange',
  error: 'bg-darkmind-accent-red-light text-darkmind-accent-red',
};

const pluginStatusLabels = {
  enabled: 'Включён',
  disabled: 'Выключен',
  error: 'Ошибка',
};

const pluginStatusColors = {
  enabled: 'bg-darkmind-accent-green-light text-darkmind-accent-green',
  disabled: 'bg-darkmind-bg-tertiary text-darkmind-text-tertiary',
  error: 'bg-darkmind-accent-red-light text-darkmind-accent-red',
};

export default function PluginsMCP() {
  const [activeTab, setActiveTab] = useState<TabId>('mcp');
  const [showAddMCPModal, setShowAddMCPModal] = useState(false);
  const [newMCPName, setNewMCPName] = useState('');
  const [newMCPCommand, setNewMCPCommand] = useState('');
  const [newMCPEnv, setNewMCPEnv] = useState('');
  const { showToast } = useContext(ToastContext)!;

  const notify = (title: string) => showToast({ type: 'success', title, duration: 3000 });

  return (
    <div className="min-h-screen bg-darkmind-bg-primary p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-h1 font-bold text-darkmind-text-primary">Плагины и MCP</h1>
            <p className="text-darkmind-text-secondary mt-1">
              Управляйте Model Context Protocol серверами и расширяйте возможности DARKMIND плагинами.
            </p>
          </div>
          {activeTab === 'mcp' && (
            <Button onClick={() => setShowAddMCPModal(true)}>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Добавить MCP сервер
            </Button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 overflow-x-auto pb-2">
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
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* MCP Servers Tab */}
        {activeTab === 'mcp' && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 animate-in fade-in">
            {mockMCPServers.map((server) => (
              <Card key={server.id} variant="elevated" padding="none" className="overflow-hidden flex flex-col h-full">
                <div className={cn("h-1.5", `bg-[var(--color-${server.color})]`)} />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-darkmind-text-primary truncate">{server.name}</h3>
                      <p className="text-sm text-darkmind-text-secondary mt-1 line-clamp-2">{server.description}</p>
                    </div>
                    <span className={cn("px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0", statusColors[server.status])}>
                      {statusLabels[server.status]}
                    </span>
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-darkmind-text-tertiary">Инструменты</p>
                        <p className="font-medium text-darkmind-text-primary">{server.tools}</p>
                      </div>
                      <div>
                        <p className="text-darkmind-text-tertiary">Ресурсы</p>
                        <p className="font-medium text-darkmind-text-primary">{server.resources}</p>
                      </div>
                      <div>
                        <p className="text-darkmind-text-tertiary">Версия</p>
                        <p className="font-medium text-darkmind-text-primary">{server.version}</p>
                      </div>
                      <div>
                        <p className="text-darkmind-text-tertiary">Синхронизация</p>
                        <p className="font-medium text-darkmind-text-primary">{server.lastSync}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-3 border-t border-darkmind-border-primary">
                      <Button variant="ghost" size="sm" className="flex-1" disabled={server.status !== 'connected'}>
                        <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Инструменты
                      </Button>
                      <Button variant="secondary" size="sm" className="flex-1" disabled={server.status !== 'connected'}>
                        Настроить
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            {/* Add MCP Server Card */}
            <Card variant="outlined" padding="none" className="flex flex-col h-full border-2 border-dashed border-darkmind-border-primary hover:border-darkmind-accent-purple/50 transition-colors">
              <div className="flex-1 flex items-center justify-center p-8">
                <button
                  onClick={() => setShowAddMCPModal(true)}
                  className="w-full flex flex-col items-center gap-3 p-8 text-center hover:bg-darkmind-bg-hover rounded-xl transition-colors"
                >
                  <div className="w-16 h-16 rounded-full bg-darkmind-accent-blue-light flex items-center justify-center">
                    <svg className="w-8 h-8 text-darkmind-accent-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <span className="font-medium text-darkmind-text-primary">Добавить MCP сервер</span>
                  <span className="text-sm text-darkmind-text-tertiary">Настройте новое подключение</span>
                </button>
              </div>
            </Card>
          </div>
        )}

        {/* Plugins Tab */}
        {activeTab === 'plugins' && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 animate-in fade-in">
            {mockPlugins.map((plugin) => (
              <Card key={plugin.id} variant="elevated" padding="none" className="overflow-hidden flex flex-col h-full">
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-darkmind-text-primary truncate">{plugin.name}</h3>
                      <p className="text-sm text-darkmind-text-secondary mt-1 line-clamp-2">{plugin.description}</p>
                    </div>
                    <span className={cn("px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0", pluginStatusColors[plugin.status])}>
                      {pluginStatusLabels[plugin.status]}
                    </span>
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      {plugin.tags.map((tag) => (
                        <span key={tag} className="px-2 py-0.5 text-xs bg-darkmind-bg-tertiary text-darkmind-text-tertiary rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-sm pt-3 border-t border-darkmind-border-primary">
                      <div className="flex items-center gap-2 text-darkmind-text-tertiary">
                        <span>v{plugin.version}</span>
                        <span>·</span>
                        <span>{plugin.downloads}</span>
                      </div>
                      <span className="text-darkmind-text-tertiary">{plugin.author}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant={plugin.status === 'enabled' ? 'secondary' : 'outline'} size="sm" className="flex-1">
                        {plugin.status === 'enabled' ? 'Отключить' : 'Включить'}
                      </Button>
                      <Button variant="ghost" size="sm" className="flex-1">
                        Настройки
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            {/* Browse Marketplace Card */}
            <Card variant="outlined" padding="none" className="flex flex-col h-full border-2 border-dashed border-darkmind-border-primary hover:border-darkmind-accent-purple/50 transition-colors">
              <div className="flex-1 flex items-center justify-center p-8">
                <button
                  onClick={() => setActiveTab('marketplace')}
                  className="w-full flex flex-col items-center gap-3 p-8 text-center hover:bg-darkmind-bg-hover rounded-xl transition-colors"
                >
                  <div className="w-16 h-16 rounded-full bg-darkmind-accent-purple-light flex items-center justify-center">
                    <span className="text-2xl">🏪</span>
                  </div>
                  <span className="font-medium text-darkmind-text-primary">Маркетплейс</span>
                  <span className="text-sm text-darkmind-text-tertiary">Найти новые плагины</span>
                </button>
              </div>
            </Card>
          </div>
        )}

        {/* Marketplace Tab */}
        {activeTab === 'marketplace' && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 animate-in fade-in">
            {marketplaceItems.map((item) => (
              <Card key={item.id} variant="elevated" padding="none" className="overflow-hidden flex flex-col h-full">
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-darkmind-text-primary truncate">{item.name}</h3>
                      <p className="text-sm text-darkmind-text-secondary mt-1 line-clamp-2">{item.description}</p>
                    </div>
                    <span className="px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0 bg-darkmind-accent-purple-light text-darkmind-accent-purple">
                      v{item.version}
                    </span>
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      {item.tags.map((tag) => (
                        <span key={tag} className="px-2 py-0.5 text-xs bg-darkmind-bg-tertiary text-darkmind-text-tertiary rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1 text-darkmind-accent-orange">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                        <span>{item.rating}</span>
                      </div>
                      <span className="text-darkmind-text-tertiary">{item.downloads}</span>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-darkmind-border-primary">
                      <span className="text-xs text-darkmind-text-tertiary">Автор: {item.author}</span>
                      <Button
                        variant={item.installed ? 'secondary' : 'primary'}
                        size="sm"
                        className="flex-1"
                        disabled={item.installed}
                        onClick={() => !item.installed && notify(`${item.name} установлен`)}
                      >
                        {item.installed ? 'Установлен' : 'Установить'}
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Add MCP Server Modal */}
        {showAddMCPModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 animate-in fade-in">
            <div className="bg-darkmind-bg-secondary rounded-2xl p-6 w-full max-w-md mx-4 animate-in slide-in-from-bottom max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-h5 font-semibold text-darkmind-text-primary">Добавить MCP сервер</h2>
                <button
                  onClick={() => setShowAddMCPModal(false)}
                  className="p-2 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-darkmind-text-secondary mb-1">Название сервера</label>
                  <Input
                    value={newMCPName}
                    onChange={(e) => setNewMCPName(e.target.value)}
                    placeholder="Например: My Custom MCP"
                    className="w-full"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-darkmind-text-secondary mb-1">Команда запуска</label>
                  <Input
                    value={newMCPCommand}
                    onChange={(e) => setNewMCPCommand(e.target.value)}
                    placeholder="npx -y @modelcontextprotocol/server-example"
                    className="w-full font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-darkmind-text-secondary mb-1">Переменные окружения (JSON)</label>
                  <textarea
                    value={newMCPEnv}
                    onChange={(e) => setNewMCPEnv(e.target.value)}
                    placeholder='{"API_KEY": "your-key", "DEBUG": "true"}'
                    rows={3}
                    className="w-full px-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent resize-none font-mono text-sm"
                  />
                </div>
                <div className="p-3 bg-darkmind-bg-tertiary/50 rounded-lg text-sm text-darkmind-text-tertiary">
                  MCP сервер будет запущен как отдельный процесс и подключён через stdio транспорт.
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 mt-6">
                <Button variant="secondary" onClick={() => setShowAddMCPModal(false)}>
                  Отмена
                </Button>
                <Button onClick={() => { setShowAddMCPModal(false); notify('MCP сервер подключён'); }} disabled={!newMCPName.trim() || !newMCPCommand.trim()}>
                  Добавить
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}