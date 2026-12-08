import { useState, useEffect, useCallback, useRef } from 'react';
import { DEMO_MODELS } from '@/lib/chat-types';
import { ChatSidebar } from '../ChatSidebar/ChatSidebar';
import { ChatMessage } from '../ChatMessage/ChatMessage';
import { ChatInput, ChatInputRef } from '../ChatInput/ChatInput';
import { getConversations, saveConversations, getActiveConversationId, setActiveConversationId, getSelectedModelId, setSelectedModelId, createConversation, addMessage, updateConversationTitle, generateTitleFromFirstMessage } from '@/lib/chat-storage';
import { generateStreamingDemoResponse } from '@/lib/demo-responses';
import { ChatConversation, ChatMessage as ChatMessageType } from '@/lib/chat-types';

interface ChatWorkspaceProps {
  sidebarWidth: number;
  topBarHeight: number;
}

export function ChatWorkspace({ sidebarWidth, topBarHeight }: ChatWorkspaceProps) {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeConversationId, setActiveConversationIdState] = useState<string | null>(null);
  const [selectedModelId, setSelectedModelIdState] = useState<string>('claude-3.5-sonnet');
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showChatSidebar, setShowChatSidebar] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<ChatInputRef>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = getConversations();
    setConversations(saved);

    const activeId = getActiveConversationId();
    if (activeId && saved.some((c) => c.id === activeId)) {
      setActiveConversationIdState(activeId);
    } else if (saved.length > 0) {
      setActiveConversationIdState(saved[0].id);
      setActiveConversationId(saved[0].id);
    }

    const modelId = getSelectedModelId();
    if (modelId) setSelectedModelIdState(modelId);
  }, []);

  // Persist conversations
  useEffect(() => {
    if (conversations.length > 0) {
      saveConversations(conversations);
    }
  }, [conversations]);

  // Persist active conversation
  useEffect(() => {
    setActiveConversationId(activeConversationId);
  }, [activeConversationId]);

  // Persist selected model
  useEffect(() => {
    setSelectedModelId(selectedModelId);
  }, [selectedModelId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations, activeConversationId]);

  const activeConversation = conversations.find((c) => c.id === activeConversationId);

  const handleNewChat = useCallback(() => {
    const newConv = createConversation(selectedModelId);
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationIdState(newConv.id);
    setInputValue('');
    chatInputRef.current?.focus?.();
  }, [selectedModelId]);

  const handleSelectConversation = useCallback((id: string) => {
    setActiveConversationIdState(id);
    setSearchQuery('');
  }, []);

  const handleDeleteConversation = useCallback((id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeConversationId === id) {
        const newActive = next[0]?.id || null;
        setActiveConversationIdState(newActive);
      }
      return next;
    });
  }, [activeConversationId]);

  const handleRenameConversation = useCallback((id: string, title: string) => {
    setConversations((prev) => updateConversationTitle(prev, id, title));
  }, []);

  const handleModelChange = useCallback((modelId: string) => {
    setSelectedModelIdState(modelId);
    if (activeConversation) {
      setConversations((prev) =>
        prev.map((c) => (c.id === activeConversation.id ? { ...c, modelId } : c))
      );
    }
  }, [activeConversation]);

  const handleSend = useCallback(async () => {
    if (!inputValue.trim() || isGenerating) return;
    if (!activeConversationId) {
      handleNewChat();
      return;
    }

    const userMessage: ChatMessageType = {
      id: crypto.randomUUID(),
      role: 'user',
      content: inputValue.trim(),
      timestamp: Date.now(),
    };

    setConversations((prev) => addMessage(prev, activeConversationId!, userMessage));
    const sentValue = inputValue;
    setInputValue('');
    setIsGenerating(true);

    // Simulate streaming response
    generateStreamingDemoResponse(
      sentValue,
      selectedModelId,
      (chunk) => {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConversationId
              ? {
                  ...c,
                  messages: [
                    ...c.messages.slice(0, -1),
                    {
                      ...c.messages[c.messages.length - 1],
                      content: c.messages[c.messages.length - 1].content + chunk,
                    },
                  ],
                }
              : c
          )
        );
      },
      (assistantMessage) => {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConversationId
              ? { ...c, messages: [...c.messages.slice(0, -1), assistantMessage] }
              : c
          )
        );

        // Auto-generate title from first user message
        if (activeConversation && activeConversation.messages.length === 1 && activeConversation.title === 'New Chat') {
          const newTitle = generateTitleFromFirstMessage(sentValue);
          setConversations((prev) => updateConversationTitle(prev, activeConversationId!, newTitle));
        }

        setIsGenerating(false);
        chatInputRef.current?.focus?.();
      }
    );
  }, [inputValue, isGenerating, activeConversationId, activeConversation, selectedModelId, handleNewChat]);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleToggleChatSidebar = useCallback(() => {
    setShowChatSidebar((prev) => !prev);
  }, []);

  const workspaceWidth = `calc(100% - ${sidebarWidth}px)`;
  const chatSidebarWidth = showChatSidebar ? 288 : 0; // w-72

  return (
    <div
      className="flex h-full"
      style={{
        left: sidebarWidth,
        top: topBarHeight,
        width: workspaceWidth,
        height: `calc(100vh - ${topBarHeight}px)`,
      }}
    >
      {/* Chat Sidebar */}
      <ChatSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={handleDeleteConversation}
        onRenameConversation={handleRenameConversation}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        isCollapsed={!showChatSidebar}
      />

      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-darkmind-bg-primary" style={{ width: `calc(100% - ${chatSidebarWidth}px)` }}>
        {/* Chat Header */}
        <div className="flex items-center justify-between h-12 px-4 border-b border-darkmind-border-primary bg-darkmind-bg-secondary">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={handleToggleChatSidebar}
              className="btn btn-ghost btn-icon p-1.5 lg:hidden"
              aria-label="Toggle chat list"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="min-w-0">
              <h1 className="font-medium text-body truncate">
                {activeConversation?.title || 'Select a conversation'}
              </h1>
              {activeConversation && (
                <p className="text-caption text-darkmind-text-muted truncate">
                  {activeConversation.messages.length} messages · {DEMO_MODELS.find((m) => m.id === activeConversation.modelId)?.name || activeConversation.modelId}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {activeConversation && (
              <span className="px-2 py-0.5 text-caption bg-darkmind-accent-amberLight text-darkmind-accent-amber rounded">
                Demo Mode
              </span>
            )}
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6" role="log" aria-live="polite" aria-label="Chat messages">
          {activeConversation ? (
            <>
              {activeConversation.messages.length === 0 ? (
                <EmptyChatState />
              ) : (
                <>
                  {activeConversation.messages.map((message, index) => (
                    <ChatMessage
                      key={message.id}
                      message={message}
                      isStreaming={isGenerating && index === activeConversation.messages.length - 1 && message.role === 'assistant'}
                    />
                  ))}
                  {isGenerating && (
                    <ChatMessage
                      key="streaming"
                      message={{
                        id: 'streaming',
                        role: 'assistant',
                        content: '',
                        timestamp: Date.now(),
                        model: selectedModelId,
                        isDemo: true,
                      }}
                      isStreaming={true}
                    />
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </>
          ) : (
            <EmptyChatState />
          )}
        </div>

        {/* Input Area */}
        {activeConversation && (
          <ChatInput
            ref={chatInputRef}
            value={inputValue}
            onChange={setInputValue}
            onSend={handleSend}
            disabled={isGenerating}
            placeholder="Message…"
            modelId={selectedModelId}
            onModelChange={handleModelChange}
            availableModels={DEMO_MODELS}
          />
        )}
      </div>
    </div>
  );
}

function EmptyChatState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-6">
      <div className="w-16 h-16 rounded-2xl bg-darkmind-accent-purpleLight flex items-center justify-center mb-6">
        <svg className="w-8 h-8 text-darkmind-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </div>
      <h2 className="text-h3 font-semibold text-darkmind-text-primary mb-2">Start a conversation</h2>
      <p className="text-body text-darkmind-text-secondary mb-6 max-w-md">
        Select a model from the dropdown and send your first message. This is the <strong>DARKMIND AI Workspace</strong> — your conversations are saved locally.
      </p>
      <div className="space-y-3 w-full max-w-md text-left">
        <SuggestionChip label="Explain TypeScript generics simply" />
        <SuggestionChip label="Help me plan a learning path for React" />
        <SuggestionChip label="Write a Python script for file organization" />
        <SuggestionChip label="What are the SOLID principles?" />
      </div>
      <p className="mt-6 text-caption text-darkmind-text-muted">
        <strong>Demo mode:</strong> Responses are simulated. No real API calls are made.
      </p>
    </div>
  );
}

function SuggestionChip({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="w-full btn btn-secondary justify-start gap-2 px-3 py-2 text-body-sm hover:bg-darkmind-bg-hover transition-colors"
      onClick={() => {}}
    >
      <svg className="w-4 h-4 text-darkmind-text-muted flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
      </svg>
      <span>{label}</span>
    </button>
  );
}