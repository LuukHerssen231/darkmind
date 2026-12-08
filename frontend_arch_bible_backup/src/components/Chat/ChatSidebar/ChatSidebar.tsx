import { useState, useRef, useEffect } from 'react';
import { Plus, Search, Trash2, Edit2, X, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ChatConversation } from '@/lib/chat-types';
import { formatRelativeTime } from '@/lib/date-utils';

interface ChatSidebarProps {
  conversations: ChatConversation[];
  activeConversationId: string | null;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isCollapsed?: boolean;
}

export function ChatSidebar({
  conversations,
  activeConversationId,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
  onRenameConversation,
  searchQuery,
  onSearchChange,
  isCollapsed = false,
}: ChatSidebarProps) {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const renameInputRef = useRef<HTMLInputElement>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    if (renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [renamingId]);

  const handleRenameStart = (conversation: ChatConversation) => {
    setRenamingId(conversation.id);
    setRenameValue(conversation.title);
  };

  const handleRenameConfirm = (id: string) => {
    if (renameValue.trim()) {
      onRenameConversation(id, renameValue.trim());
    }
    setRenamingId(null);
    setRenameValue('');
  };

  const handleRenameCancel = () => {
    setRenamingId(null);
    setRenameValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter') handleRenameConfirm(id);
    if (e.key === 'Escape') handleRenameCancel();
  };

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedConversations = groupByTime(filteredConversations);

  return (
    <aside
      className={cn(
        'flex flex-col bg-darkmind-bg-secondary border-r border-darkmind-border-primary transition-all duration-normal overflow-hidden',
        isCollapsed ? 'w-16' : 'w-72'
      )}
      style={{ height: '100%' }}
      aria-label="Chat history"
    >
      {/* Header */}
      <div className="flex items-center justify-between h-12 px-3 border-b border-darkmind-border-primary">
        {!isCollapsed && (
          <h2 className="font-semibold text-body truncate">Chats</h2>
        )}
        <button
          onClick={onNewChat}
          className={cn(
            'p-1.5 rounded-lg text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary transition-colors duration-fast flex-shrink-0',
            isCollapsed && 'mx-auto'
          )}
          aria-label="New chat"
          title={isCollapsed ? 'New chat' : undefined}
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Search */}
      {!isCollapsed && (
        <div className="px-3 py-2 border-b border-darkmind-border-primary">
          <label htmlFor="chat-search" className="sr-only">Search conversations</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-darkmind-text-muted" aria-hidden="true" />
            <input
              id="chat-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search chats…"
              className="input pl-9 py-1.5 text-body-sm"
              autoComplete="off"
            />
          </div>
        </div>
      )}

      {/* Conversation List */}
      <nav className="flex-1 overflow-y-auto px-2 py-2" aria-label="Conversation history">
        {groupedConversations.length === 0 ? (
          <div className="px-3 py-6 text-center text-darkmind-text-muted text-body-sm">
            {searchQuery ? 'No matching conversations' : 'No conversations yet'}
          </div>
        ) : (
          <>
            {groupedConversations.map((group) => (
              <div key={group.label} className="space-y-1">
                <div className="px-3 py-1.5 text-caption text-darkmind-text-muted uppercase tracking-wide">
                  {group.label}
                </div>
                {group.conversations.map((conversation) => (
                  <ConversationItem
                    key={conversation.id}
                    conversation={conversation}
                    isActive={activeConversationId === conversation.id}
                    isCollapsed={isCollapsed}
                    isRenaming={renamingId === conversation.id}
                    renameValue={renameValue}
                    onRenameValueChange={setRenameValue}
                    onClick={() => onSelectConversation(conversation.id)}
                    onRenameStart={() => handleRenameStart(conversation)}
                    onRenameConfirm={() => handleRenameConfirm(conversation.id)}
                    onRenameCancel={handleRenameCancel}
                    onKeyDown={(e) => handleKeyDown(e, conversation.id)}
                    onDeleteClick={() => setShowDeleteConfirm(conversation.id)}
                    renameInputRef={renameInputRef}
                  />
                ))}
              </div>
            ))}
          </>
        )}
      </nav>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && !isCollapsed && (
        <DeleteConfirmDialog
          conversationTitle={conversations.find((c) => c.id === showDeleteConfirm)?.title || 'this chat'}
          onConfirm={() => {
            onDeleteConversation(showDeleteConfirm);
            setShowDeleteConfirm(null);
          }}
          onCancel={() => setShowDeleteConfirm(null)}
        />
      )}

      {/* New Chat Hint when collapsed */}
      {isCollapsed && (
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-48 p-2 bg-darkmind-bg-tertiary border border-darkmind-border-primary rounded-lg shadow-lg text-center text-caption text-darkmind-text-muted">
          Click + for new chat
        </div>
      )}
    </aside>
  );
}

function ConversationItem({
  conversation,
  isActive,
  isCollapsed,
  isRenaming,
  renameValue,
  onRenameValueChange,
  onClick,
  onRenameStart,
  onRenameConfirm,
  onRenameCancel,
  onKeyDown,
  onDeleteClick,
  renameInputRef,
}: {
  conversation: ChatConversation;
  isActive: boolean;
  isCollapsed: boolean;
  isRenaming: boolean;
  renameValue: string;
  onRenameValueChange: (value: string) => void;
  onClick: () => void;
  onRenameStart: () => void;
  onRenameConfirm: () => void;
  onRenameCancel: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onDeleteClick: () => void;
  renameInputRef: React.RefObject<HTMLInputElement>;
}) {
  if (isCollapsed) {
    return (
      <button
        onClick={onClick}
        className={cn(
          'relative p-2 rounded-lg transition-colors duration-fast mx-auto',
          isActive ? 'bg-darkmind-bg-hover' : 'hover:bg-darkmind-bg-hover'
        )}
        aria-current={isActive ? 'page' : undefined}
        aria-label={conversation.title}
        title={conversation.title}
      >
        {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-darkmind-accent-blue rounded-r-full" />}
      </button>
    );
  }

  if (isRenaming) {
    return (
      <div className="flex items-center gap-1 px-2 py-1.5">
        <input
          ref={renameInputRef}
          type="text"
          value={renameValue}
          onChange={(e) => onRenameValueChange(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={onRenameConfirm}
          className="flex-1 input py-1 text-body-sm"
          autoFocus
        />
        <button onClick={onRenameConfirm} className="p-1 text-darkmind-text-muted hover:text-darkmind-accent-green transition-colors" aria-label="Confirm">
          <ChevronRight className="w-4 h-4" />
        </button>
        <button onClick={onRenameCancel} className="p-1 text-darkmind-text-muted hover:text-darkmind-accent-red transition-colors" aria-label="Cancel">
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={onClick}
        className={cn(
          'w-full text-left p-2 rounded-lg transition-colors duration-fast flex items-center gap-2',
          isActive
            ? 'bg-darkmind-bg-hover text-darkmind-text-primary'
            : 'text-darkmind-text-secondary hover:bg-darkmind-bg-hover hover:text-darkmind-text-primary'
        )}
        aria-current={isActive ? 'page' : undefined}
      >
        {isActive && <div className="w-1 h-6 bg-darkmind-accent-blue rounded-full flex-shrink-0" />}
        <div className="flex-1 min-w-0 flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-body-sm font-medium truncate">{conversation.title}</p>
            <p className="text-caption text-darkmind-text-muted truncate">
              {formatRelativeTime(conversation.updatedAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onRenameStart(); }}
            className="p-1 rounded hover:bg-darkmind-bg-hover text-darkmind-text-muted hover:text-darkmind-text-primary transition-colors"
            aria-label="Rename"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDeleteClick(); }}
            className="p-1 rounded hover:bg-darkmind-bg-hover text-darkmind-text-muted hover:text-darkmind-accent-red transition-colors"
            aria-label="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </button>
    </div>
  );
}

function DeleteConfirmDialog({
  conversationTitle,
  onConfirm,
  onCancel,
}: {
  conversationTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onCancel}>
      <div className="card-elevated w-full max-w-sm animate-in" onClick={(e) => e.stopPropagation()}>
        <div className="p-4">
          <h3 className="text-h5 font-medium mb-2">Delete conversation?</h3>
          <p className="text-body-sm text-darkmind-text-secondary mb-4">
            Are you sure you want to delete <strong>"{conversationTitle}"</strong>? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <button onClick={onCancel} className="btn btn-ghost btn-sm">Cancel</button>
            <button onClick={onConfirm} className="btn btn-destructive btn-sm">Delete</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function groupByTime(conversations: ChatConversation[]): { label: string; conversations: ChatConversation[] }[] {
  const now = Date.now();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const groups: Record<string, ChatConversation[]> = { Today: [], Yesterday: [], 'Last 7 days': [], Older: [] };

  for (const conv of conversations) {
    const date = new Date(conv.updatedAt);
    if (date >= today) groups.Today.push(conv);
    else if (date >= yesterday) groups.Yesterday.push(conv);
    else if (date >= weekAgo) groups['Last 7 days'].push(conv);
    else groups.Older.push(conv);
  }

  return Object.entries(groups)
    .filter(([, convs]) => convs.length > 0)
    .map(([label, convs]) => ({ label, conversations: convs }));
}