import { useState, useEffect, useCallback } from 'react';

/**
 * Generic localStorage persistence hook with SSR safety
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue];
}

/**
 * Hook for managing theme persistence (light/dark/system)
 */
export function useTheme() {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark' | 'system'>('darkmind-theme', 'system');

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.toggle('dark', systemTheme === 'dark');
      root.classList.toggle('light', systemTheme === 'light');
    } else {
      root.classList.toggle('dark', theme === 'dark');
      root.classList.toggle('light', theme === 'light');
    }
  }, [theme]);

  return [theme, setTheme] as const;
}

/**
 * Hook for managing sidebar state persistence
 */
export function useSidebarState() {
  const [isCollapsed, setIsCollapsed] = useLocalStorage('darkmind-sidebar-collapsed', false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return { isCollapsed, setIsCollapsed, isMobileOpen, setIsMobileOpen };
}

/**
 * Hook for managing user settings persistence
 */
export interface UserSettings {
  animationsEnabled: boolean;
  reducedMotion: boolean;
  compactMode: boolean;
  autoSave: boolean;
  notificationsEnabled: boolean;
  // AI Model settings
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
}

const defaultSettings: UserSettings = {
  animationsEnabled: true,
  reducedMotion: false,
  compactMode: false,
  autoSave: true,
  notificationsEnabled: true,
  model: 'gpt-4o',
  temperature: 0.7,
  maxTokens: 4096,
  systemPrompt: '',
};

export function useSettings() {
  const [settings, setSettings] = useLocalStorage<UserSettings>('darkmind-settings', defaultSettings);

  const updateSetting = useCallback(<K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, [setSettings]);

  const resetSettings = useCallback(() => {
    setSettings(defaultSettings);
  }, [setSettings]);

  return { settings, updateSetting, resetSettings };
}

/**
 * Hook for managing chat history persistence
 */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  mode?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  mode: string;
  createdAt: number;
  updatedAt: number;
}

export function useChatHistory() {
  const [sessions, setSessions] = useLocalStorage<ChatSession[]>('darkmind-chat-history', []);

  const createSession = useCallback((mode: string, title?: string): ChatSession => {
    const newSession: ChatSession = {
      id: crypto.randomUUID(),
      title: title || 'New Chat',
      messages: [],
      mode,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setSessions((prev) => [newSession, ...prev]);
    return newSession;
  }, [setSessions]);

  const updateSession = useCallback((sessionId: string, updates: Partial<ChatSession>) => {
    setSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId ? { ...session, ...updates, updatedAt: Date.now() } : session
      )
    );
  }, [setSessions]);

  const deleteSession = useCallback((sessionId: string) => {
    setSessions((prev) => prev.filter((session) => session.id !== sessionId));
  }, [setSessions]);

  const addMessage = useCallback((sessionId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    setSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId
          ? { ...session, messages: [...session.messages, newMessage], updatedAt: Date.now() }
          : session
      )
    );
  }, [setSessions]);

  const getSession = useCallback((sessionId: string): ChatSession | undefined => {
    return sessions.find((session) => session.id === sessionId);
  }, [sessions]);

  return { sessions, createSession, updateSession, deleteSession, addMessage, getSession };
}

/**
 * Hook for managing recent projects/memory items
 */
export function useRecentItems<T extends { id: string; name: string }>(key: string, maxItems = 10) {
  const [items, setItems] = useLocalStorage<T[]>(key, []);

  const addItem = useCallback((item: T) => {
    setItems((prev) => {
      const filtered = prev.filter((i) => i.id !== item.id);
      return [item, ...filtered].slice(0, maxItems);
    });
  }, [setItems, maxItems]);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, [setItems]);

  const clearItems = useCallback(() => {
    setItems([]);
  }, [setItems]);

  return { items, addItem, removeItem, clearItems };
}