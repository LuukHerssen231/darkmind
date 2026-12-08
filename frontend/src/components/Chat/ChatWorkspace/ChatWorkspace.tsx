import { useState, useRef, useEffect } from 'react';
import { Mode } from '@/lib/utils';

interface ChatWorkspaceProps {
  sidebarWidth: number;
  topBarHeight: number;
  mode: Mode;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function ChatWorkspace({ sidebarWidth, topBarHeight, mode }: ChatWorkspaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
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

    // Simulate AI response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `This is a simulated response from ${mode} mode. You said: "${currentInput}"`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div
      className="flex flex-col h-full"
      style={{
        left: sidebarWidth,
        top: topBarHeight,
        width: `calc(100% - ${sidebarWidth}px)`,
        height: `calc(100vh - ${topBarHeight}px)`,
      }}
      role="main"
      aria-label="Chat workspace"
    >
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-darkmind-accent-purple text-darkmind-text-inverse rounded-br-md'
                  : 'bg-darkmind-bg-tertiary text-darkmind-text-primary rounded-bl-md'
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
              <p className={`text-xs mt-1 ${message.role === 'user' ? 'text-darkmind-text-inverse/70' : 'text-darkmind-text-secondary'}`}>
                {message.timestamp.toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4 justify-start">
            <div className="max-w-[70%] bg-darkmind-bg-tertiary rounded-2xl rounded-bl-md px-4 py-3">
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

      <form onSubmit={handleSendMessage} className="p-4 border-t border-darkmind-border-primary bg-darkmind-bg-secondary">
        <div className="flex gap-3">
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`Message ${mode}...`}
            className="flex-1 min-h-[48px] max-h-48 px-4 py-3 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-xl text-darkmind-text-primary placeholder-darkmind-text-secondary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent resize-none"
            rows={1}
            aria-label="Message input"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="btn-primary h-12 w-12 flex items-center justify-center rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Send message"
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