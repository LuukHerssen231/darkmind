import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface Message {
  id: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  attachments?: string[];
  checklist?: { text: string; done: boolean }[];
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'system',
      content: 'Помочь создать красивую сцену в Unreal Engine 5 с использованием Blender для моделирования ассетов. Нужны советы по освещению, композиции и оптимизации.',
      timestamp: '14:30'
    },
    {
      id: 2,
      role: 'user',
      content: 'Отлично! Давайте создадим атмосферную сцену в UE5. Начнем с планирования композиции и выбора цветовой палитры. Для начала определимся с темой: что вы хотите передать через сцену?',
      timestamp: '14:31',
      checklist: [
        { text: 'Определить тему и настроение сцены', done: true },
        { text: 'Подобрать референсы для вдохновения', done: false },
        { text: 'Создать блок-аут композиции', done: false },
        { text: 'Настроить базовое освещение (Lumen)', done: false },
      ]
    },
    {
      id: 3,
      role: 'assistant',
      content: '',
      timestamp: '14:32',
      attachments: ['https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800']
    }
  ]);

  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: Date.now(),
      role: 'user',
      content: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = '44px';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex flex-col h-full bg-darkmind-bg-secondary rounded-2xl border border-darkmind-border-primary overflow-hidden">
      {/* Chat Header */}
      <div className="p-4 border-b border-darkmind-border-primary flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h2 className="text-h5 font-semibold text-darkmind-text-primary truncate">Изучение UE5 и Blender</h2>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="px-2 py-0.5 bg-darkmind-accent-purple-light text-darkmind-accent-purple rounded text-xs">Программирование</span>
            <span className="px-2 py-0.5 bg-darkmind-accent-blue-light text-darkmind-accent-blue rounded text-xs">3D-графика</span>
            <span className="px-2 py-0.5 bg-darkmind-accent-green-light text-darkmind-accent-green rounded text-xs">Игры</span>
          </div>
        </div>
        <button className="p-2 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors flex-shrink-0" aria-label="Редактировать чат">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" role="log" aria-live="polite">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-darkmind-border-primary">
        <div className="flex items-end gap-2">
          <div className="flex items-center gap-1 p-1 bg-darkmind-bg-tertiary rounded-lg">
            <button type="button" className="p-2 rounded text-darkmind-text-secondary hover:text-darkmind-text-primary hover:bg-darkmind-bg-hover transition-colors" aria-label="Прикрепить файл">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a1.239 1.239 0 001.752 1.752l6.586-6.586a1.239 1.239 0 00-1.752-1.752zM18 12a6 6 0 01-6 6H6a6 6 0 01-6-6V6a6 6 0 016-6h12a6 6 0 016 6v6z" />
              </svg>
            </button>
            <button type="button" className="p-2 rounded text-darkmind-text-secondary hover:text-darkmind-text-primary hover:bg-darkmind-bg-hover transition-colors" aria-label="Добавить изображение">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
            <button type="button" className="p-2 rounded text-darkmind-text-secondary hover:text-darkmind-text-primary hover:bg-darkmind-bg-hover transition-colors" aria-label="Добавить блок кода">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </button>
          </div>

          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Написать сообщение... (Shift+Enter для новой строки)"
            className="flex-1 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-xl px-4 py-3 text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent resize-none transition-all"
            rows={1}
            style={{ minHeight: '44px', maxHeight: '150px' }}
          />

          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="w-10 h-10 rounded-xl bg-darkmind-accent-purple text-darkmind-text-inverse flex items-center justify-center hover:bg-darkmind-accent-purple/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0"
            aria-label="Отправить сообщение"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  if (isSystem) {
    return (
      <div className="flex justify-center">
        <div className="px-4 py-2 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-full text-sm text-darkmind-text-secondary max-w-[80%] text-center">
          {message.content}
        </div>
      </div>
    );
  }

  if (message.attachments && message.attachments.length > 0) {
    return (
      <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
        <div className={cn('max-w-[70%]', isUser ? 'order-2' : 'order-1')}>
          {message.attachments.map((url, idx) => (
            <div key={idx} className="rounded-xl overflow-hidden border border-darkmind-border-primary mb-2">
              <img src={url} alt="Attachment" className="w-full h-auto block" />
            </div>
          ))}
        </div>
        <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1', isUser ? 'order-1 ml-2' : 'order-2 mr-2')}>
          <div className={cn('w-6 h-6 rounded-full', isUser ? 'bg-darkmind-accent-purple' : 'bg-darkmind-bg-tertiary')}>
            {isUser ? (
              <svg className="w-4 h-4 text-darkmind-text-inverse mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-darkmind-accent-purple mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex gap-2', isUser ? 'justify-end' : 'justify-start')}>
      <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1', isUser ? 'order-2 ml-2' : 'order-1 mr-2')}>
        <div className={cn('w-6 h-6 rounded-full', isUser ? 'bg-darkmind-accent-purple' : 'bg-darkmind-bg-tertiary')}>
          {isUser ? (
            <svg className="w-4 h-4 text-darkmind-text-inverse mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          ) : (
            <svg className="w-4 h-4 text-darkmind-accent-purple mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          )}
        </div>
      </div>
      <div className={cn('max-w-[70%]', isUser ? 'order-1' : 'order-2')}>
        <div className={cn(
          'rounded-2xl px-4 py-3',
          isUser
            ? 'bg-darkmind-accent-purple text-darkmind-text-inverse rounded-tr-none'
            : 'bg-darkmind-bg-tertiary border border-darkmind-border-primary text-darkmind-text-primary rounded-tl-none'
        )}>
          {message.checklist ? (
            <div className="space-y-2">
              {message.checklist.map((item, idx) => (
                <label key={idx} className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    defaultChecked={item.done}
                    className="w-4 h-4 mt-0.5 rounded border-darkmind-border-primary text-darkmind-accent-purple focus:ring-darkmind-accent-purple"
                    readOnly
                  />
                  <span className={cn('text-sm', item.done ? 'line-through text-darkmind-text-tertiary' : 'text-darkmind-text-secondary')}>
                    {item.text}
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <p className="whitespace-pre-wrap">{message.content}</p>
          )}
          <p className={cn('text-xs mt-2', isUser ? 'text-darkmind-text-inverse/60' : 'text-darkmind-text-tertiary')}>
            {message.timestamp}
          </p>
        </div>
      </div>
    </div>
  );
}