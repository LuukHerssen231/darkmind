import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Paperclip, Send, Mic, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
  placeholder?: string;
  modelId?: string;
  onModelChange?: (id: string) => void;
  availableModels?: { id: string; name: string; provider: string }[];
}

export interface ChatInputRef {
  focus: () => void;
}

export const ChatInput = forwardRef<ChatInputRef, ChatInputProps>(
  (
    {
      value,
      onChange,
      onSend,
      disabled = false,
      placeholder = 'Message…',
      modelId,
      onModelChange,
      availableModels = [],
    },
    ref
  ) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [showModelSelector, setShowModelSelector] = React.useState(false);
    const modelSelectRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
      focus: () => textareaRef.current?.focus(),
    }));

    useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
        if (modelSelectRef.current && !modelSelectRef.current.contains(event.target as Node)) {
          setShowModelSelector(false);
        }
      }
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (value.trim() && !disabled) {
          onSend();
        }
      }
    };

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value);
    };

    const handleHeight = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const textarea = e.target;
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    };

    return (
      <div className="bg-darkmind-bg-secondary border-t border-darkmind-border-primary p-4">
        {/* Model Selector */}
        <div className="relative mb-3" ref={modelSelectRef}>
          <button
            type="button"
            onClick={() => setShowModelSelector(!showModelSelector)}
            className={cn(
              'btn btn-ghost btn-sm gap-2 px-3 py-1.5 w-full justify-start',
              showModelSelector && 'bg-darkmind-bg-hover'
            )}
            aria-haspopup="listbox"
            aria-expanded={showModelSelector}
            aria-label="Select AI model"
            disabled={disabled}
          >
            <span className="w-2 h-2 rounded-full bg-darkmind-accent-purple" aria-hidden="true" />
            <span className="text-body-sm truncate flex-1">
              {availableModels.find((m) => m.id === modelId)?.name || 'Select model'}
            </span>
            <span className="text-darkmind-text-muted">→</span>
          </button>

          {showModelSelector && (
            <div className="absolute bottom-full left-0 right-0 mb-2 card-elevated max-h-60 overflow-y-auto z-dropdown animate-in">
              {availableModels.map((model) => (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => {
                    onModelChange?.(model.id);
                    setShowModelSelector(false);
                  }}
                  className={cn(
                    'w-full px-3 py-2 text-left text-body-sm transition-colors',
                    modelId === model.id
                      ? 'bg-darkmind-bg-hover text-darkmind-text-primary'
                      : 'text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'
                  )}
                  role="option"
                  aria-selected={modelId === model.id}
                >
                  <div className="font-medium">{model.name}</div>
                  <div className="text-caption text-darkmind-text-muted">{model.provider}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="flex items-end gap-2">
          <div className="relative flex-1">
            <textarea
              ref={textareaRef}
              value={value}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              onInput={handleHeight}
              placeholder={placeholder}
              disabled={disabled}
              rows={1}
              className={cn(
                'input resize-none pr-12 bg-darkmind-bg-primary',
                'focus:ring-2 focus:ring-darkmind-accent-blue/20',
                disabled && 'opacity-50 cursor-not-allowed'
              )}
              style={{ minHeight: '44px', maxHeight: '200px' }}
              aria-label="Chat message input"
            />
            <div className="absolute bottom-2 right-2 flex items-center gap-1">
              <button
                type="button"
                className="btn btn-ghost btn-icon p-1.5 text-darkmind-text-muted hover:text-darkmind-text-primary"
                aria-label="Attach file (not implemented)"
                disabled={disabled}
              >
                <Paperclip className="w-5 h-5" />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-icon p-1.5 text-darkmind-text-muted hover:text-darkmind-text-primary"
                aria-label="Voice input (not implemented)"
                disabled={disabled}
              >
                <Mic className="w-5 h-5" />
              </button>
              {value && (
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="btn btn-ghost btn-icon p-1.5 text-darkmind-text-muted hover:text-darkmind-accent-red"
                  aria-label="Clear input"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onSend}
            disabled={disabled || !value.trim()}
            className="btn btn-primary btn-icon p-2.5 flex-shrink-0 transition-all duration-fast"
            aria-label="Send message"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-2 text-caption text-darkmind-text-muted text-center">
          Press <kbd className="px-1.5 py-0.5 text-capsule bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded">Enter</kbd> to send, <kbd className="px-1.5 py-0.5 text-capsule bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded">Shift+Enter</kbd> for new line
        </p>
      </div>
    );
  }
);

ChatInput.displayName = 'ChatInput';