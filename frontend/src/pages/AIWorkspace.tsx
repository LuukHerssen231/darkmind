/**
 * AI Workspace - Real integration with Model Gateway API.
 * Supports streaming responses via SSE.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { api, ModelInfo, ChatMessage, VisionAnalyzeRequest, VisionAnalyzeResponse } from '@/lib/api';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  model?: string;
  provider?: string;
  latencyMs?: number;
  imageInfo?: {
    name: string;
    mimeType: string;
    size: number;
  };
  visionInfo?: {
    fallbackAttempts: number;
    providersTried: string[];
    ocrOnly: boolean;
    correlationId: string;
  };
}

interface Conversation {
  id: string;
  title: string;
  time: string;
  preview: string;
  updatedAt: number;
}

interface ConversationListProps {
  conversations: Conversation[];
  activeId: string;
  onSelect: (id: string) => void;
  onNew: (conv: Conversation) => void;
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

const SparklesIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m10-14v4m-2-2h4m-10 10v4m0-4h4m4-4v4m0 4h-4" />
  </svg>
);

const GlobeIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
  </svg>
);

const CpuIcon = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
  </svg>
);


function ConversationList({ conversations, activeId, onSelect, onNew }: ConversationListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleNewChat = () => {
    const newId = crypto.randomUUID();
    const newConv: Conversation = {
      id: newId,
      title: 'New Chat',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      preview: '',
      updatedAt: Date.now(),
    };
    onNew(newConv);
    onSelect(newId);
  };

  return (
    <div className="flex flex-col h-full border-r border-darkmind-border-primary bg-darkmind-bg-secondary">
      <div className="p-4 border-b border-darkmind-border-primary">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-darkmind-accent-primary to-darkmind-accent-secondary flex items-center justify-center flex-shrink-0">
            <SparklesIcon className="w-4 h-4 text-darkmind-accent-primary" />
          </div>
          <h3 className="font-semibold text-darkmind-text-primary text-body-sm">История диалогов</h3>
        </div>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-darkmind-text-tertiary" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск в диалогах..."
            className="w-full pl-9 pr-3 py-2 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-xl text-darkmind-text-primary placeholder-darkmind-text-tertiary text-caption focus:outline-none focus:ring-2 focus:ring-darkmind-accent-primary focus:border-transparent"
          />
        </div>
        <Button variant="outline" className="w-full mt-3 size-sm" onClick={handleNewChat}>
          <PlusIcon className="w-3.5 h-3.5 mr-1.5" />
          Новый чат
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filtered.map((conv) => (
          <div
            key={conv.id}
            onClick={() => onSelect(conv.id)}
            className={cn(
              "flex items-center gap-3 p-3 rounded-xl transition-colors cursor-pointer text-left group",
              activeId === conv.id
                ? 'bg-gradient-to-r from-darkmind-accent-primary to-darkmind-accent-secondary text-darkmind-text-inverse rounded-xl'
                : 'hover:bg-darkmind-bg-hover border border-transparent hover:text-darkmind-text-primary'
            )}
          >
            <div className="w-10 h-10 rounded-lg bg-darkmind-accent-primary/20 flex items-center justify-center flex-shrink-0">
              <SparklesIcon className="w-4 h-4 text-darkmind-accent-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-body-sm font-medium text-darkmind-text-primary truncate">{conv.title}</p>
              <p className="text-[10px] text-darkmind-text-tertiary truncate">{conv.preview}</p>
            </div>
            <span className="text-[10px] text-darkmind-text-tertiary whitespace-nowrap">{conv.time}</span>
          </div>
        ))}
        {filtered.length === 0 && !searchQuery && (
          <div className="p-4 text-center text-darkmind-text-tertiary text-[11px]">
            Нет диалогов. Начните новый чат.
          </div>
        )}
        {filtered.length === 0 && searchQuery && (
          <div className="p-4 text-center text-darkmind-text-tertiary text-[11px]">
            Диалогов не найдено
          </div>
        )}
      </div>
    </div>
  );
}

interface ChatAreaProps {
  onTitleUpdate: (title: string) => void;
  onNewChat: () => void;
  conversationId: string;
}

function ChatArea({ onTitleUpdate, onNewChat, conversationId }: ChatAreaProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [modelsLoading, setModelsLoading] = useState(true);
  const [attachedImage, setAttachedImage] = useState<{
    base64: string;
    mimeType: string;
    name: string;
    size: number;
  } | null>(null);
  const [visionModels, setVisionModels] = useState<ModelInfo[]>([]);
  const [visionModelsLoading, setVisionModelsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const { showToast } = useToast();

  // Reset messages when conversation changes
  useEffect(() => {
    setMessages([]);
    setInputValue('');
    abortControllerRef.current?.abort();
    setIsStreaming(false);
  }, [conversationId]);

  console.log('[ChatArea] Render', { messagesLength: messages.length, inputValue, isStreaming, selectedModel, conversationId });

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Load models on mount
  useEffect(() => {
    const loadModels = async () => {
      try {
        const data = await api.listModels();
        setModels(data.models || []);
        if (data.models?.length && !selectedModel) {
          setSelectedModel(data.models[0].model_id);
        }
      } catch (error) {
        console.error('Failed to load models:', error);
        showToast({ type: 'error', title: 'Failed to load models', message: 'Could not retrieve model list' });
      } finally {
        setModelsLoading(false);
      }
    };

    const loadVisionModels = async () => {
      try {
        const data = await api.listVisionModels();
        setVisionModels(data || []);
      } catch (error) {
        console.error('Failed to load vision models:', error);
      } finally {
        setVisionModelsLoading(false);
      }
    };

    loadModels();
    loadVisionModels();
  }, [selectedModel, showToast]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isStreaming || !selectedModel) {
      return;
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    const currentInput = inputValue;

    // Flush user message synchronously so it appears immediately
    flushSync(() => {
      setMessages((prev) => [...prev, userMessage]);
      setInputValue('');
      setIsStreaming(true);
    });

    // Yield to microtask queue to ensure DOM is painted
    await Promise.resolve();

    // Update conversation title if first message
    if (messages.length === 0) {
      const title = currentInput.slice(0, 50) + (currentInput.length > 50 ? '...' : '');
      onTitleUpdate(title);
    }

    // Build conversation history for API
    const conversationHistory: ChatMessage[] = messages.map(m => ({
      role: m.role,
      content: m.content,
    }));
    conversationHistory.push({ role: 'user', content: currentInput });

    abortControllerRef.current = new AbortController();

    try {
      // Streaming response
      const stream = await api.chatCompletionStream({
        model: selectedModel,
        messages: conversationHistory,
        stream: true,
        temperature: 0.7,
        max_tokens: 2048,
      });

      // Create assistant message placeholder
      const assistantMessageId = crypto.randomUUID();
      let assistantContent = '';
      let modelInfo: { model?: string; provider?: string; latencyMs?: number } = {};

      setMessages((prev) => [
        ...prev,
        {
          id: assistantMessageId,
          role: 'assistant',
          content: '',
          timestamp: new Date(),
        },
      ]);

      // Read SSE stream
      const reader = stream.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              if (parsed.choices?.[0]?.delta?.content) {
                assistantContent += parsed.choices[0].delta.content;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMessageId ? { ...m, content: assistantContent } : m
                  )
                );
              }
              if (parsed.usage) {
                modelInfo = {
                  model: parsed.model,
                  provider: parsed.provider,
                  latencyMs: parsed.latency_ms,
                };
              }
            } catch {
              // Ignore parse errors
            }
          }
        }
      }

      // Finalize assistant message
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMessageId
            ? { ...m, content: assistantContent, ...modelInfo }
            : m
        )
      );

    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        // User cancelled - keep partial response
      } else {
        console.error('Chat error:', error);
        showToast({ type: 'error', title: 'Failed to get response. Please try again.' });
        // Remove the incomplete assistant message
        setMessages((prev) => prev.filter((m) => m.role !== 'assistant' || m.content !== ''));
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopGeneration = () => {
    abortControllerRef.current?.abort();
    setIsStreaming(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  // ============================================================
  // Image Attachment Handlers
  // ============================================================

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showToast({
        type: 'error',
        title: 'Invalid file type',
        message: 'Please upload a PNG, JPEG, or WebP image.',
      });
      return;
    }

    // Validate file size (20 MB max)
    const maxSize = 20 * 1024 * 1024;
    if (file.size > maxSize) {
      showToast({
        type: 'error',
        title: 'File too large',
        message: 'Image must be smaller than 20 MB.',
      });
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setAttachedImage({
        base64,
        mimeType: file.type,
        name: file.name,
        size: file.size,
      });
      e.target.value = ''; // Reset input
    } catch (error) {
      console.error('Failed to read image:', error);
      showToast({ type: 'error', title: 'Failed to read image' });
    }
  };

  const removeAttachedImage = () => {
    setAttachedImage(null);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix (e.g. "data:image/png;base64,")
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // ============================================================
  // Vision Analysis
  // ============================================================

  const handleAnalyzeImage = async () => {
    if (!attachedImage || !selectedModel) return;

    // Check if selected model supports vision
    const visionModel = visionModels.find((m) => m.model_id === selectedModel);
    if (!visionModel || !visionModel.capabilities.includes('vision')) {
      showToast({
        type: 'error',
        title: 'Model does not support vision',
        message: `The model "${selectedModel}" cannot analyze images. Please select a vision-capable model.`,
      });
      return;
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: `[Image: ${attachedImage.name}]`,
      timestamp: new Date(),
      imageInfo: {
        name: attachedImage.name,
        mimeType: attachedImage.mimeType,
        size: attachedImage.size,
      },
    };

    flushSync(() => {
      setMessages((prev) => [...prev, userMessage]);
      setIsStreaming(true);
    });

    await Promise.resolve();

    if (messages.length === 0) {
      const title = attachedImage.name;
      onTitleUpdate(title);
    }

    const visionRequest: VisionAnalyzeRequest = {
      model: selectedModel,
      image_base64: attachedImage.base64,
      image_mime_type: attachedImage.mimeType,
      prompt: inputValue || 'Analyze this image. Describe what you see in detail.',
      max_tokens: 2048,
      temperature: 0.7,
    };

    try {
      const result: VisionAnalyzeResponse = await api.analyzeImage(visionRequest);

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: result.content,
        timestamp: new Date(),
        model: result.model,
        provider: result.provider,
        latencyMs: result.latency_ms,
        visionInfo: {
          fallbackAttempts: result.fallback_attempts,
          providersTried: result.providers_tried,
          ocrOnly: result.ocr_only,
          correlationId: result.correlation_id,
        },
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (result.ocr_only) {
        showToast({
          type: 'warning',
          title: 'OCR-only result',
          message: 'All vision providers were unavailable. Result is from OCR text extraction only.',
        });
      }

      if (result.fallback_attempts > 0) {
        showToast({
          type: 'info',
          title: 'Provider fallback used',
          message: `Tried ${result.providers_tried.join(', ')} before getting a result.`,
        });
      }
    } catch (error) {
      console.error('Vision analysis error:', error);
      showToast({
        type: 'error',
        title: 'Vision analysis failed',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
    } finally {
      setIsStreaming(false);
      setAttachedImage(null);
      setInputValue('');
    }
  };

  const handleNewChat = () => {
    onNewChat();
  };

  // Global Escape key handler for model selector modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showModelSelector) {
        setShowModelSelector(false);
      }
    };
    if (showModelSelector) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showModelSelector]);

  return (
    <main
      className="flex-1 flex flex-col h-full min-w-0 bg-darkmind-bg-primary"
      aria-label="Chat workspace"
    >
      {/* Chat Header */}
      <div className="h-16 px-6 border-b border-darkmind-border-primary bg-darkmind-bg-secondary/80 backdrop-blur-sm flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-darkmind-accent-primary to-darkmind-accent-secondary flex items-center justify-center">
            <SparklesIcon className="w-5 h-5 text-darkmind-accent-primary" />
          </div>
          <div>
            <h2 className="font-semibold text-darkmind-text-primary">AI Workspace</h2>
            <p className="text-xs text-darkmind-text-tertiary">Model Gateway Integration</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowModelSelector(true)}
            disabled={modelsLoading}
          >
            <ModelIcon className="w-4 h-4 mr-1" />
            <span className="hidden sm:inline">
              Модель: {modelsLoading ? 'Loading...' : models.find((m) => m.model_id === selectedModel)?.display_name || selectedModel || 'Select'}
            </span>
          </Button>
          <Button variant="secondary" size="sm" onClick={handleNewChat}>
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
                "max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-3.5",
                message.role === 'user'
                  ? 'bg-gradient-to-br from-darkmind-accent-primary to-darkmind-accent-secondary text-darkmind-text-inverse rounded-br-md shadow-lg'
                  : 'bg-darkmind-bg-tertiary text-darkmind-text-primary rounded-bl-md border border-darkmind-border-primary'
              )}
            >
              {message.imageInfo && (
                <div className="mb-3">
                  <div className="flex items-center gap-2 text-xs text-darkmind-text-tertiary mb-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 112.828 2.828L4 20" />
                    </svg>
                    <span>{message.imageInfo.name}</span>
                    <span>({(message.imageInfo.size / 1024).toFixed(1)} KB)</span>
                  </div>
                </div>
              )}
              <p className="whitespace-pre-wrap break-words text-body">{message.content}</p>
              {message.visionInfo && (
                <div className="mt-2 flex items-center gap-1 text-[10px] text-darkmind-text-tertiary">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>Vision via {message.provider}</span>
                  {message.visionInfo.ocrOnly && <span> • OCR-only</span>}
                  {message.visionInfo.fallbackAttempts > 0 && (
                    <span> • {message.visionInfo.fallbackAttempts} fallback(s)</span>
                  )}
                  <span> • {message.latencyMs}ms</span>
                </div>
              )}
              <div className="flex items-center gap-2 mt-2">
                <p className={cn("text-caption", message.role === 'user' ? 'text-darkmind-text-inverse/70' : 'text-darkmind-text-tertiary')}>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                {message.role === 'assistant' && message.provider && (
                  <span className="text-[10px] px-2 py-0.5 bg-darkmind-accent-primary/20 text-darkmind-accent-primary rounded-full">
                    {message.provider}
                  </span>
                )}
                {message.role === 'assistant' && message.latencyMs && (
                  <span className="text-[10px] text-darkmind-text-tertiary">
                    {message.latencyMs}ms
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
        {isStreaming && (
          <div className="flex gap-4 justify-start animate-in">
            <div className="max-w-[85%] sm:max-w-[75%] bg-darkmind-bg-tertiary rounded-2xl rounded-bl-md px-5 py-3.5 border border-darkmind-border-primary">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-darkmind-accent-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-darkmind-accent-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-darkmind-accent-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </div>
        )}
        {messages.length === 0 && !isStreaming && (
          <div className="flex flex-col items-center justify-center h-full text-darkmind-text-tertiary">
            <SparklesIcon className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-body text-center max-w-md">
              Start a conversation by sending a message. AI Workspace uses the Model Gateway
              to route requests to configured providers with automatic failover.
            </p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-darkmind-border-primary bg-darkmind-bg-secondary/80 backdrop-blur-sm">
        {attachedImage && (
          <div className="mb-3 flex items-start gap-2 p-3 rounded-xl bg-darkmind-bg-tertiary border border-darkmind-border-primary">
            <img
              src={`data:${attachedImage.mimeType};base64,${attachedImage.base64}`}
              alt="Attached image"
              className="w-24 h-24 rounded-lg object-cover border border-darkmind-border-primary"
            />
            <div className="flex-1 min-w-0">
              <p className="text-body-sm font-medium text-darkmind-text-primary truncate">
                {attachedImage.name}
              </p>
              <p className="text-[10px] text-darkmind-text-tertiary">
                {(attachedImage.size / 1024).toFixed(1)} KB • {attachedImage.mimeType}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={removeAttachedImage}
              aria-label="Remove image"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Button>
          </div>
        )}
        <div className="flex items-end gap-3">
          <div className="relative flex-1">
            <label className="block w-full">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                className="sr-only"
                disabled={isStreaming || !selectedModel || modelsLoading}
              />
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isStreaming ? 'Generating...' : attachedImage ? 'Add a caption (optional), then analyze...' : 'Message... (Enter — send, Shift+Enter — new line)'}
                className="w-full min-h-[48px] max-h-56 px-4 py-3.5 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-2xl text-darkmind-text-primary placeholder-darkmind-text-tertiary focus:outline-none focus:ring-2 focus:ring-darkmind-accent-primary focus:border-transparent resize-none transition-all"
                rows={1}
                aria-label="Message input"
                disabled={isStreaming || (!selectedModel && !attachedImage) || modelsLoading}
                style={{ lineHeight: '1.5' }}
              />
            </label>
          </div>
          <div className="flex items-center gap-1.5">
            <Button type="button" variant="ghost" size="icon" className="h-11 w-11 rounded-xl" aria-label="Attach file" disabled={isStreaming}>
              <AttachIcon />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-11 w-11 rounded-xl" aria-label="Voice input" disabled={isStreaming}>
              <MicIcon />
            </Button>
            {isStreaming ? (
              <Button
                type="button"
                onClick={handleStopGeneration}
                size="icon"
                className="h-11 w-11 rounded-xl bg-red-500 hover:bg-red-600 text-white"
                aria-label="Stop generation"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </Button>
            ) : attachedImage ? (
              <Button
                type="button"
                onClick={handleAnalyzeImage}
                disabled={!selectedModel || modelsLoading || visionModelsLoading}
                size="icon"
                className="h-11 w-11 rounded-xl bg-darkmind-accent-primary hover:bg-darkmind-accent-primary-strong text-white disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Analyze image"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={!inputValue.trim() || !selectedModel || modelsLoading}
                size="icon"
                className="h-11 w-11 rounded-xl bg-darkmind-accent-primary hover:bg-darkmind-accent-primary-strong text-white disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Send message"
              >
                <SendIcon />
              </Button>
            )}
          </div>
        </div>
        <p className="text-caption text-darkmind-text-tertiary mt-2 text-center">
          {attachedImage
            ? 'Select a vision-capable model and click Analyze to process the image'
            : 'Powered by Model Gateway — automatic provider failover, streaming, usage tracking.'}
        </p>
      </form>

      {/* Model Selector Modal */}
      {showModelSelector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in" onClick={() => setShowModelSelector(false)}>
          <div className="bg-darkmind-bg-secondary rounded-2xl p-6 w-full max-w-md mx-4 animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-h5 font-semibold text-darkmind-text-primary">Выбор модели</h3>
              <button onClick={() => setShowModelSelector(false)} className="p-2 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            {modelsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-darkmind-accent-purple border-t-transparent" />
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {models.map((model) => (
                  <button
                    key={model.model_id}
                    onClick={() => { setSelectedModel(model.model_id); setShowModelSelector(false); }}
                    disabled={!model.enabled}
                    className={cn(
                      "w-full p-4 rounded-xl text-left transition-colors",
                      selectedModel === model.model_id
                        ? 'bg-gradient-to-r from-darkmind-accent-primary to-darkmind-accent-secondary text-darkmind-text-inverse rounded-xl border border-darkmind-accent-primary/30'
                        : 'bg-darkmind-bg-tertiary/50 hover:bg-darkmind-bg-hover border border-darkmind-border-primary',
                      !model.enabled && 'opacity-50 cursor-not-allowed'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className={cn("font-medium", selectedModel === model.model_id ? 'text-darkmind-accent-primary' : 'text-darkmind-text-primary')}>
                          {model.display_name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs px-2 py-0.5 bg-darkmind-bg-tertiary rounded">
                            {model.provider}
                          </span>
                          <span className="text-xs px-2 py-0.5 bg-darkmind-bg-tertiary rounded">
                            {model.context_window.toLocaleString()} ctx
                          </span>
                          {model.capabilities.includes('streaming') && (
                            <GlobeIcon className="w-3 h-3 text-darkmind-text-tertiary" />
                          )}
                          {model.capabilities.includes('tools') && (
                            <CpuIcon className="w-3 h-3 text-darkmind-text-tertiary" />
                          )}
                        </div>
                      </div>
                      {selectedModel === model.model_id && (
                        <svg className="w-5 h-5 text-darkmind-accent-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <p className="text-xs text-darkmind-text-tertiary mt-2">
                      ${model.input_cost_per_1k}/1k in · ${model.output_cost_per_1k}/1k out
                    </p>
                  </button>
                ))}
                {models.length === 0 && (
                  <div className="text-center text-darkmind-text-tertiary py-8">
                    No models configured. Add provider credentials in Settings.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default function AIWorkspace() {
  const [activeConversationId, setActiveConversationId] = useState<string>(() => {
    // Initialize with a real conversation ID to avoid remount on first message
    return crypto.randomUUID();
  });
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const stored = localStorage.getItem('darkmind_conversations');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        // Ignore parse errors
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('darkmind_conversations', JSON.stringify(conversations));
  }, [conversations]);

  const handleConversationSelect = (id: string) => {
    setActiveConversationId(id);
    // In a real app, load conversation messages from backend
  };

  const handleNewConversation = (conv?: Conversation) => {
    if (conv) {
      setConversations([conv, ...conversations]);
    } else {
      // Called from ChatArea's "New Chat" button - create fresh conversation
      const id = crypto.randomUUID();
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newConv: Conversation = { id, title: 'New Chat', time: now, preview: '', updatedAt: Date.now() };
      setConversations([newConv, ...conversations]);
      setActiveConversationId(id);
    }
  };

  const handleTitleUpdate = useCallback((title: string) => {
    setConversations(prev => {
      const exists = prev.some(c => c.id === activeConversationId);
      if (exists) {
        return prev.map(c =>
          c.id === activeConversationId ? { ...c, title, preview: title, updatedAt: Date.now() } : c
        );
      } else {
        // First message in a new conversation - add it to the list
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const newConv: Conversation = { id: activeConversationId, title, time: now, preview: title, updatedAt: Date.now() };
        return [newConv, ...prev];
      }
    });
  }, [activeConversationId]);

  return (
    <div className="flex flex-col h-full bg-darkmind-bg-primary">
      <div className="flex-1 flex min-w-0">
        <ConversationList
          conversations={conversations}
          activeId={activeConversationId}
          onSelect={handleConversationSelect}
          onNew={handleNewConversation}
        />
        <ChatArea conversationId={activeConversationId} onTitleUpdate={handleTitleUpdate} onNewChat={handleNewConversation} />
      </div>
    </div>
  );
}