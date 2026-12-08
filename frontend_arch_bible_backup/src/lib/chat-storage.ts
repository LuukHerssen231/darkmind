import { ChatConversation, ChatMessage, STORAGE_KEY, ACTIVE_CONVERSATION_KEY, SELECTED_MODEL_KEY } from './chat-types';

export function getConversations(): ChatConversation[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveConversations(conversations: ChatConversation[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  } catch (e) {
    console.error('Failed to save conversations:', e);
  }
}

export function getActiveConversationId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACTIVE_CONVERSATION_KEY);
}

export function setActiveConversationId(id: string | null): void {
  if (typeof window === 'undefined') return;
  if (id) {
    localStorage.setItem(ACTIVE_CONVERSATION_KEY, id);
  } else {
    localStorage.removeItem(ACTIVE_CONVERSATION_KEY);
  }
}

export function getSelectedModelId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(SELECTED_MODEL_KEY);
}

export function setSelectedModelId(id: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SELECTED_MODEL_KEY, id);
}

export function createConversation(modelId: string): ChatConversation {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title: 'New Chat',
    messages: [],
    createdAt: now,
    updatedAt: now,
    modelId,
  };
}

export function updateConversation(
  conversations: ChatConversation[],
  id: string,
  updates: Partial<ChatConversation>
): ChatConversation[] {
  return conversations.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c));
}

export function deleteConversation(conversations: ChatConversation[], id: string): ChatConversation[] {
  return conversations.filter((c) => c.id !== id);
}

export function addMessage(
  conversations: ChatConversation[],
  conversationId: string,
  message: ChatMessage
): ChatConversation[] {
  return conversations.map((c) =>
    c.id === conversationId
      ? { ...c, messages: [...c.messages, message], updatedAt: Date.now() }
      : c
  );
}

export function updateConversationTitle(
  conversations: ChatConversation[],
  id: string,
  title: string
): ChatConversation[] {
  return conversations.map((c) => (c.id === id ? { ...c, title, updatedAt: Date.now() } : c));
}

export function generateTitleFromFirstMessage(message: string): string {
  const cleaned = message.trim().replace(/\n+/g, ' ');
  if (cleaned.length <= 50) return cleaned;
  return cleaned.slice(0, 47) + '…';
}