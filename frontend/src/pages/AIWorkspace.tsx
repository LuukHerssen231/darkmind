import { useState, useRef, useEffect } from 'react';
import { cn, Mode } from '@/lib/utils';
import { Button } from '@/components/ui';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const SearchIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const SendIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>
);

const ModelIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const PlusIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const MicIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
  </svg>
);

const AttachIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 18" />
  </svg>
);

interface Conversation {
  id: string;
  title: string;
  time: string;
  preview: string;
  mode: 'workspace' | 'darkmind';
  updatedAt: number;
}

const mockConversations: Conversation[] = [
  { id: '1', title: 'Изучение UE5 и Blender', time: '14:32', preview: 'Помоги создать реалистичную сцену в Unreal Engine 5', mode: 'workspace', updatedAt: Date.now() },
  { id: '2', title: 'План развития DARKMIND', time: '12:17', preview: 'Готовый план на 6 месяцев', mode: 'darkmind', updatedAt: Date.now() - 3600000 },
  { id: '3', title: 'Медицина: осмотры', time: '10:45', preview: 'Конечно, раскопаю подробности', mode: 'workspace', updatedAt: Date.now() - 7200000 },
  { id: '4', title: 'Python для QA', time: 'Вчера', preview: 'Ваш первый код для тестов...', mode: 'workspace', updatedAt: Date.now() - 86400000 },
  { id: '5', title: 'Геймдизайн: механики', time: 'Вчера', preview: 'Рассмотрим основные механики...', mode: 'darkmind', updatedAt: Date.now() - 172800000 },
];

function ConversationList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeId, setActiveId] = useState<string>('1');

  const filtered = mockConversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full border-r border-darkmind-border-primary bg-darkmind-bg-secondary">
      <div className="p-4 border-b border-darkmind-border-primary">
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-5 h-5 text-darkmind-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <h3 className="font-semibold text-darkmind-text-primary text-body-sm">История диалогов</h3>
        </div>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-darkmind-text-tertiary" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск в диалогах..."
            className="w-full pl-9 pr-3 py-2 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg text-darkmind-text-primary placeholder-darkmind-text-tertiary text-caption focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent"
          />
        </div>
        <Button variant="outline" className="w-full mt-3 size-sm" onClick={() => setActiveId('new')}>
          <PlusIcon className="w-3.5 h-3.5 mr-1.5" />
          Новый чат
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filtered.map((conv) => (
          <div
            key={conv.id}
            onClick={() => setActiveId(conv.id)}
            className={cn(
              "flex items-center gap-3 p-3 rounded-xl transition-colors cursor-pointer text-left group",
              activeId === conv.id
                ? 'bg-darkmind-accent-purple/10 border border-darkmind-accent-purple/30'
                : 'hover:bg-darkmind-bg-hover border border-transparent'
            )}
          >
            <div className={cn(
              "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0",
              conv.mode === 'darkmind' ? 'bg-darkmind-accent-purple-light text-darkmind-accent-purple' : 'bg-darkmind-accent-blue-light text-darkmind-accent-blue'
            )}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-body-sm font-medium text-darkmind-text-primary truncate">{conv.title}</p>
              <p className="text-[10px] text-darkmind-text-secondary truncate">{conv.preview}</p>
            </div>
            <span className="text-[10px] text-darkmind-text-tertiary whitespace-nowrap">{conv.time}</span>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="p-4 text-center text-darkmind-text-tertiary text-[11px]">
            Диалогов не найдено
          </div>
        )}
      </div>
    </div>
  );
}

interface ChatWorkspaceProps {
  mode: Mode;
}

function ChatArea({ mode }: ChatWorkspaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Привет! Я готов помочь в AI Workspace. Чем могу быть полезен?',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [selectedModel, setSelectedModel] = useState('claude-3-5-sonnet');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = inputValue;
    setInputValue('');
    setIsLoading(true);

    setTimeout(() => {
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `Получен ваш запрос: "${currentInput}". Это ответ в режиме ${mode === 'workspace' ? 'AI Workspace' : 'DARKMIND'}.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const models = [
    { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
    { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'Google' },
    { id: 'llama-3.1-70b', name: 'Llama 3.1 70B', provider: 'Meta' },
  ];

  return (
    <div
      className="flex-1 flex flex-col h-full min-w-0 bg-darkmind-bg-primary"
      role="main"
      aria-label="Chat workspace"
    >
      {/* Chat Header */}
      <div className="h-16 px-6 border-b border-darkmind-border-primary bg-darkmind-bg-secondary/80 backdrop-blur-sm flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-darkmind-accent-purple-light flex items-center justify-center">
            <SparklesIcon className="w-5 h-5 text-darkmind-accent-purple" />
          </div>
          <div>
            <h2 className="font-semibold text-darkmind-text-primary">AI Workspace</h2>
            <p className="text-xs text-darkmind-text-tertiary">Мультимодальный ИИ-клиент</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setShowModelSelector(true)}>
            <ModelIcon className="w-4 h-4 mr-1" />
            <span className="hidden sm:inline">Модель: {models.find((m) => m.id === selectedModel)?.name}</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setMessages([])}>
            <PlusIcon className="w-4 h-4 mr-1" />
            <span className="hidden sm:inline">Новый чат</span>
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn("flex gap-4 animate-in", message.role === 'user' ? 'justify-end' : 'justify-start')}
          >
            <div
              className={cn(
                "max-w-[75%] rounded-2xl px-5 py-3.5",
                message.role === 'user'
                  ? 'bg-darkmind-accent-purple text-darkmind-text-inverse rounded-br-md shadow-lg'
                  : 'bg-darkmind-bg-tertiary text-darkmind-text-primary rounded-bl-md border border-darkmind-border-primary'
              )}
            >
              <p className="whitespace-pre-wrap text-body">{message.content}</p>
              <p className={cn("text-caption mt-2", message.role === 'user' ? 'text-darkmind-text-inverse/70' : 'text-darkmind-text-tertiary')}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4 justify-start animate-in">
            <div className="max-w-[75%] bg-darkmind-bg-tertiary rounded-2xl rounded-bl-md px-5 py-3.5 border border-darkmind-border-primary">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-darkmind-accent-purple rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-darkmind-accent-purple rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-darkmind-accent-purple rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-darkmind-border-primary bg-darkmind-bg-secondary/80 backdrop-blur-sm">
        <div className="flex items-end gap-3">
          <div className="relative flex-1">
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Сообщение... (Enter — отправить, Shift+Enter — новая строка)"
              className="w-full min-h-[48px] max-h-56 px-4 py-3.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-2xl text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent resize-none transition-all"
              rows={1}
              aria-label="Message input"
              disabled={isLoading}
              style={{ lineHeight: '1.5' }}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Button type="button" variant="ghost" size="icon" className="h-11 w-11 rounded-xl" aria-label="Прикрепить файл">
              <AttachIcon />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-11 w-11 rounded-xl" aria-label="Голосовой ввод">
              <MicIcon />
            </Button>
            <Button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              size="icon"
              className="h-11 w-11 rounded-xl bg-darkmind-accent-purple hover:bg-darkmind-accent-purple-strong text-white disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-darkmind-accent-purple"
              aria-label="Отправить сообщение"
            >
              <SendIcon />
            </Button>
          </div>
        </div>
        <p className="text-caption text-darkmind-text-tertiary mt-2 text-center">
          AI Workspace использует серверный агрегатор моделей. API-ключи не требуются.
        </p>
      </form>

      {/* Model Selector Dropdown */}
      {showModelSelector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in" onClick={() => setShowModelSelector(false)}>
          <div className="bg-darkmind-bg-secondary rounded-2xl p-6 w-full max-w-md mx-4 animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-h5 font-semibold text-darkmind-text-primary">Выбор модели</h3>
              <button onClick={() => setShowModelSelector(false)} className="p-2 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {models.map((model) => (
                <button
                  key={model.id}
                  onClick={() => { setSelectedModel(model.id); setShowModelSelector(false); }}
                  className={cn(
                    "w-full p-4 rounded-xl text-left transition-colors",
                    selectedModel === model.id
                      ? 'bg-darkmind-accent-purple/10 border border-darkmind-accent-purple/30'
                      : 'bg-darkmind-bg-tertiary/50 hover:bg-darkmind-bg-hover border border-darkmind-border-primary'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={cn("font-medium", selectedModel === model.id ? 'text-darkmind-accent-purple' : 'text-darkmind-text-primary')}>
                        {model.name}
                      </p>
                      <p className="text-xs text-darkmind-text-tertiary">{model.provider}</p>
                    </div>
                    {selectedModel === model.id && (
                      <svg className="w-5 h-5 text-darkmind-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const SparklesIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m10-14v4m-2-2h4m-10 10v4m0-4h4m4-4v4m0 4h-4" />
  </svg>
);

export default function AIWorkspace() {
  return (
    <div className="flex flex-col h-full bg-darkmind-bg-primary">
      <div className="flex-1 flex min-w-0">
        <ConversationList />
        <ChatArea mode="workspace" />
      </div>
    </div>
  );
}