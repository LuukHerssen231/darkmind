import { useState } from 'react';
import { Copy, CheckCheck, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ChatMessage } from '@/lib/chat-types';
import { formatMessageTime } from '@/lib/date-utils';
import { MarkdownRenderer } from '@/components/Chat/MarkdownRenderer/MarkdownRenderer';

interface ChatMessageProps {
  message: ChatMessage;
  isStreaming?: boolean;
  onCopy?: () => void;
}

export function ChatMessage({ message, isStreaming, onCopy }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setCopyFailed(false);
      onCopy?.();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyFailed(true);
      setTimeout(() => setCopyFailed(false), 2000);
    }
  };

  const isUser = message.role === 'user';

  return (
    <div
      className={cn(
        'flex gap-3 animate-in',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
      data-message-id={message.id}
    >
      {/* Avatar */}
      <div className={cn(
        'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-body-sm font-medium',
        isUser
          ? 'bg-darkmind-accent-blue text-darkmind-text-inverse'
          : 'bg-darkmind-accent-purpleLight text-darkmind-accent-purple'
      )} aria-hidden="true">
        {isUser ? 'U' : 'AI'}
      </div>

      {/* Message Content */}
      <div className={cn(
        'flex-1 min-w-0 max-w-[calc(100%-3rem)]',
        isUser ? 'text-right' : 'text-left'
      )}>
        {/* Message Header */}
        <div className="flex items-center gap-2 mb-1">
          {!isUser && (
            <span className="text-caption font-medium text-darkmind-text-secondary">
              Assistant
            </span>
          )}
          {message.isDemo && (
            <span className="px-1.5 py-0.5 text-capsule text-caption bg-darkmind-accent-amberLight text-darkmind-accent-amber rounded">
              Demo
            </span>
          )}
          <span className="text-caption text-darkmind-text-muted">
            {formatMessageTime(message.timestamp)}
          </span>
          {message.model && !isUser && (
            <span className="text-caption text-darkmind-text-muted px-1.5 py-0.5 bg-darkmind-bg-tertiary rounded">
              {message.model}
            </span>
          )}
        </div>

        {/* Message Body */}
        <div className={cn(
          'relative group',
          isUser ? 'text-right' : 'text-left'
        )}>
          <div className={cn(
            'inline-block max-w-[85%] px-4 py-2.5 rounded-2xl',
            isUser
              ? 'bg-darkmind-accent-blue text-darkmind-text-inverse rounded-tr-none'
              : 'bg-darkmind-bg-tertiary text-darkmind-text-primary rounded-tl-none'
          )}>
            {isUser ? (
              <p className="text-body whitespace-pre-wrap break-words">{message.content}</p>
            ) : (
              <MarkdownRenderer content={message.content} />
            )}
          </div>

          {/* Copy Button - appears on hover */}
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleCopy}
              className={cn(
                'p-1.5 rounded-lg bg-darkmind-bg-primary/80 backdrop-blur-sm text-darkmind-text-muted hover:text-darkmind-text-primary transition-colors',
                copied && 'text-darkmind-accent-green',
                copyFailed && 'text-darkmind-accent-red'
              )}
              aria-label={copied ? 'Copied!' : copyFailed ? 'Copy failed' : 'Copy message'}
              title={copied ? 'Copied!' : copyFailed ? 'Copy failed - try again' : 'Copy message'}
            >
              {copied ? (
                <CheckCheck className="w-4 h-4" />
              ) : copyFailed ? (
                <AlertCircle className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Streaming indicator */}
        {isStreaming && !isUser && (
          <div className="flex items-center gap-1.5 mt-1 text-caption text-darkmind-text-muted">
            <span className="flex gap-0.5">
              <span className="w-1.5 h-1.5 bg-darkmind-accent-blue rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 bg-darkmind-accent-blue rounded-full animate-bounce" style={{ animationDelay: '100ms' }} />
              <span className="w-1.5 h-1.5 bg-darkmind-accent-blue rounded-full animate-bounce" style={{ animationDelay: '200ms' }} />
            </span>
            <span>Generating…</span>
          </div>
        )}
      </div>
    </div>
  );
}