import { createContext, useState, ReactNode } from 'react';

interface MemoryContextType {
  memories: Record<string, unknown>;
  addMemory: (key: string, value: unknown) => void;
  getMemory: (key: string) => unknown;
  removeMemory: (key: string) => void;
}

const MemoryContext = createContext<MemoryContextType>({
  memories: {},
  addMemory: () => {},
  getMemory: () => undefined,
  removeMemory: () => {},
});

export { MemoryContext };

export function MemoryProvider({ children }: { children: ReactNode }) {
  const [memories, setMemories] = useState<Record<string, unknown>>({});

  const addMemory = (key: string, value: unknown) => {
    setMemories((prev) => ({ ...prev, [key]: value }));
  };

  const getMemory = (key: string) => {
    return memories[key];
  };

  const removeMemory = (key: string) => {
    setMemories((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  return (
    <MemoryContext.Provider value={{ memories, addMemory, getMemory, removeMemory }}>
      {children}
    </MemoryContext.Provider>
  );
}