export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  model?: string;
  isDemo?: boolean;
}

export interface ChatConversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  modelId: string;
}

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  description?: string;
}

export const DEMO_MODELS: AIModel[] = [
  { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', description: 'Most capable model' },
  { id: 'claude-3.5-haiku', name: 'Claude 3.5 Haiku', provider: 'Anthropic', description: 'Fast and efficient' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', description: 'Multimodal flagship' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI', description: 'Cost-effective' },
  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'Google', description: 'Long context window' },
  { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', provider: 'Google', description: 'Fast and versatile' },
  { id: 'llama-3.1-70b', name: 'Llama 3.1 70B', provider: 'Meta (Local)', description: 'Open source, local' },
  { id: 'llama-3.1-8b', name: 'Llama 3.1 8B', provider: 'Meta (Local)', description: 'Lightweight local' },
];

export const STORAGE_KEY = 'darkmind_conversations';
export const ACTIVE_CONVERSATION_KEY = 'darkmind_active_conversation';
export const SELECTED_MODEL_KEY = 'darkmind_selected_model';