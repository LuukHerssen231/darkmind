import { useState } from 'react';
import { Card } from '@/components/ui';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

const FileIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707L15.414 6H13a1 1 0 01-1-1H7a1 1 0 00-1 1v14a2 2 0 012 2z" />
  </svg>
);

const FolderIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
  </svg>
);

const ImageIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const CodeIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
  </svg>
);

const TextIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const DataIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 00-2 2z" />
  </svg>
);

const UploadIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

const SearchIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const GridIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);

const ListIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
  </svg>
);

const DownloadIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
);

const ShareIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
  </svg>
);

const DeleteIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

type FileType = 'folder' | 'image' | 'code' | 'text' | 'data' | 'pdf';

interface FileItem {
  id: string;
  name: string;
  type: FileType;
  size: string;
  modified: string;
  project?: string;
  projectColor?: string;
}

const getFileIcon = (type: FileType) => {
  switch (type) {
    case 'folder': return FolderIcon;
    case 'image': return ImageIcon;
    case 'code': return CodeIcon;
    case 'text': return TextIcon;
    case 'data': return DataIcon;
    case 'pdf': return FileIcon;
    default: return FileIcon;
  }
};

const getFileTypeLabel = (type: FileType) => {
  switch (type) {
    case 'folder': return 'Папка';
    case 'image': return 'Изображение';
    case 'code': return 'Код';
    case 'text': return 'Документ';
    case 'data': return 'Данные';
    case 'pdf': return 'PDF';
    default: return 'Файл';
  }
};

const mockFiles: FileItem[] = [
  { id: '1', name: 'DARKMIND Project', type: 'folder', size: '—', modified: '2 часа назад', project: 'DARKMIND', projectColor: 'accent-purple' },
  { id: '2', name: 'assets', type: 'folder', size: '—', modified: '1 день назад', project: 'DARKMIND', projectColor: 'accent-purple' },
  { id: '3', name: 'architecture.png', type: 'image', size: '2.4 MB', modified: '3 дня назад', project: 'DARKMIND', projectColor: 'accent-purple' },
  { id: '4', name: 'main.ts', type: 'code', size: '45 KB', modified: '5 часов назад', project: 'DARKMIND', projectColor: 'accent-purple' },
  { id: '5', name: 'config.json', type: 'data', size: '12 KB', modified: '1 неделя назад', project: 'DARKMIND', projectColor: 'accent-purple' },
  { id: '6', name: 'Game Dev Learning', type: 'folder', size: '—', modified: '2 недели назад', project: 'Game Dev', projectColor: 'accent-blue' },
  { id: '7', name: 'ue5-blueprints.pdf', type: 'pdf', size: '8.7 MB', modified: '1 месяц назад', project: 'Game Dev', projectColor: 'accent-blue' },
  { id: '8', name: 'shaders.hlsl', type: 'code', size: '23 KB', modified: '3 дня назад', project: 'Game Dev', projectColor: 'accent-blue' },
  { id: '9', name: 'Neural Networks Research', type: 'folder', size: '—', modified: '1 месяц назад', project: 'Research', projectColor: 'accent-green' },
  { id: '10', name: 'transformers.md', type: 'text', size: '156 KB', modified: '2 недели назад', project: 'Research', projectColor: 'accent-green' },
  { id: '11', name: 'attention_viz.png', type: 'image', size: '3.1 MB', modified: '5 дней назад', project: 'Research', projectColor: 'accent-green' },
  { id: '12', name: 'dataset.csv', type: 'data', size: '247 MB', modified: '1 месяц назад', project: 'Research', projectColor: 'accent-green' },
];

export default function Files() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());

  const filteredFiles = mockFiles.filter(file =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    file.project?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleSelect = (id: string) => {
    const next = new Set(selectedFiles);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedFiles(next);
  };

  const selectAll = () => {
    if (selectedFiles.size === filteredFiles.length) {
      setSelectedFiles(new Set());
    } else {
      setSelectedFiles(new Set(filteredFiles.map(f => f.id)));
    }
  };

  return (
    <div className="min-h-screen bg-darkmind-bg-primary">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-h1 font-bold text-darkmind-text-primary">Файлы</h1>
            <p className="text-darkmind-text-secondary mt-1">
              Управляйте файлами проектов, загружайте ресурсы и организуйте данные.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm">
              <DownloadIcon className="mr-2" />
              Скачать
            </Button>
            <Button variant="primary">
              <UploadIcon className="mr-2" />
              Загрузить
            </Button>
          </div>
        </div>

        {/* Search & Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-darkmind-text-tertiary" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск файлов, папок, проектов..."
              className="w-full pl-10 pr-4 py-2.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-xl text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-darkmind-bg-tertiary rounded-lg p-1">
              <Button
                variant={viewMode === 'grid' ? 'primary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('grid')}
                aria-label="Сетка"
              >
                <GridIcon />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'primary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('list')}
                aria-label="Список"
              >
                <ListIcon />
              </Button>
            </div>
            <span className="text-sm text-darkmind-text-tertiary hidden sm:block">
              {filteredFiles.length} объектов
            </span>
          </div>
        </div>

        {/* Files Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {filteredFiles.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <FileIcon className="w-12 h-12 mx-auto text-darkmind-text-tertiary" />
                <p className="text-darkmind-text-secondary mt-4">Файлы не найдены</p>
                <p className="text-darkmind-text-tertiary text-sm mt-1">Попробуйте изменить поиск или загрузите файлы</p>
              </div>
            ) : (
              filteredFiles.map((file) => {
                const Icon = getFileIcon(file.type);
                const isSelected = selectedFiles.has(file.id);
                return (
                  <Card
                    key={file.id}
                    variant={isSelected ? 'elevated' : 'outlined'}
                    padding="none"
                    className={cn(
                      "overflow-hidden flex flex-col h-full transition-all",
                      isSelected && "border-2 border-darkmind-accent-purple bg-darkmind-accent-purple/5"
                    )}
                  >
                    <div className={cn("aspect-square flex items-center justify-center p-6 relative", file.type === 'folder' ? 'bg-darkmind-bg-tertiary' : '')}>
                      {file.type === 'folder' ? (
                        <Icon className="w-16 h-16 text-darkmind-accent-orange" />
                      ) : (
                        <Icon className="w-16 h-16" />
                      )}
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-darkmind-accent-purple flex items-center justify-center">
                          <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex-1 flex flex-col min-w-0">
                      <div className="flex items-center gap-1.5 mb-2">
                        {file.project && (
                          <span className={cn("px-2 py-0.5 text-xs font-medium rounded-full", `bg-[var(--color-${file.projectColor})/15] text-[var(--color-${file.projectColor})]`)}>
                            {file.project}
                          </span>
                        )}
                        <span className="px-2 py-0.5 text-xs text-darkmind-text-tertiary bg-darkmind-bg-tertiary rounded">
                          {getFileTypeLabel(file.type)}
                        </span>
                      </div>
                      <h3 className="font-medium text-darkmind-text-primary truncate mb-1" title={file.name}>{file.name}</h3>
                      <div className="flex items-center justify-between text-xs text-darkmind-text-tertiary mt-auto">
                        <span>{file.size}</span>
                        <span>{file.modified}</span>
                      </div>
                    </div>
                  </Card>
                );
              })
            )}

            {/* Upload Drop Zone */}
            <Card variant="outlined" padding="none" className="flex flex-col h-full border-2 border-dashed border-darkmind-border-primary hover:border-darkmind-accent-purple/50 transition-colors">
              <div className="flex-1 flex items-center justify-center p-8">
                <label className="w-full flex flex-col items-center gap-3 p-8 text-center cursor-pointer hover:bg-darkmind-bg-hover rounded-xl transition-colors">
                  <input type="file" multiple className="hidden" onChange={() => {}} />
                  <div className="w-16 h-16 rounded-full bg-darkmind-accent-purple-light flex items-center justify-center">
                    <UploadIcon className="w-8 h-8 text-darkmind-accent-purple" />
                  </div>
                  <span className="font-medium text-darkmind-text-primary">Загрузить файлы</span>
                  <span className="text-sm text-darkmind-text-tertiary">Перетащите или нажмите для выбора</span>
                </label>
              </div>
            </Card>
          </div>
        ) : (
          <Card variant="elevated" padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-darkmind-border-primary bg-darkmind-bg-tertiary/50">
                    <th className="px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedFiles.size === filteredFiles.length && filteredFiles.length > 0}
                        onChange={selectAll}
                        className="w-4 h-4 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple"
                      />
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-darkmind-text-secondary uppercase tracking-wider text-xs">Имя</th>
                    <th className="px-4 py-3 text-left font-medium text-darkmind-text-secondary uppercase tracking-wider text-xs hidden md:table-cell">Тип</th>
                    <th className="px-4 py-3 text-left font-medium text-darkmind-text-secondary uppercase tracking-wider text-xs hidden lg:table-cell">Проект</th>
                    <th className="px-4 py-3 text-left font-medium text-darkmind-text-secondary uppercase tracking-wider text-xs hidden md:table-cell">Размер</th>
                    <th className="px-4 py-3 text-left font-medium text-darkmind-text-secondary uppercase tracking-wider text-xs hidden lg:table-cell">Изменено</th>
                    <th className="px-4 py-3 text-right font-medium text-darkmind-text-secondary uppercase tracking-wider text-xs">Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFiles.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center text-darkmind-text-tertiary">Файлы не найдены</td>
                    </tr>
                  ) : (
                    filteredFiles.map((file) => {
                      const Icon = getFileIcon(file.type);
                      const isSelected = selectedFiles.has(file.id);
                      return (
                        <tr key={file.id} className={cn("border-b border-darkmind-border-primary/50 hover:bg-darkmind-bg-hover/50 transition-colors", isSelected && "bg-darkmind-accent-purple/5")}>
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelect(file.id)}
                              className="w-4 h-4 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <Icon className={cn("w-5 h-5 flex-shrink-0", file.type === 'folder' ? 'text-darkmind-accent-orange' : 'text-darkmind-text-secondary')} />
                              <span className={cn("font-medium truncate", isSelected ? 'text-darkmind-accent-purple' : 'text-darkmind-text-primary')}>
                                {file.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 hidden md:table-cell">
                            <span className="px-2 py-0.5 text-xs text-darkmind-text-tertiary bg-darkmind-bg-tertiary rounded">
                              {getFileTypeLabel(file.type)}
                            </span>
                          </td>
                          <td className="px-4 py-3 hidden lg:table-cell">
                            {file.project && (
                              <span className={cn("px-2 py-0.5 text-xs font-medium rounded-full", `bg-[var(--color-${file.projectColor})/15] text-[var(--color-${file.projectColor})]`)}>
                                {file.project}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 hidden md:table-cell text-darkmind-text-secondary text-sm">{file.size}</td>
                          <td className="px-4 py-3 hidden lg:table-cell text-darkmind-text-tertiary text-sm">{file.modified}</td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" aria-label="Скачать">
                                <DownloadIcon />
                              </Button>
                              <Button variant="ghost" size="icon" aria-label="Поделиться">
                                <ShareIcon />
                              </Button>
                              <Button variant="ghost" size="icon" aria-label="Удалить" className="text-darkmind-text-tertiary hover:text-darkmind-accent-red hover:bg-darkmind-accent-red/10">
                                <DeleteIcon />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}