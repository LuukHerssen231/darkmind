import { useContext } from 'react';
import { MemoryContext } from './memory-context';

export function useMemory() {
  return useContext(MemoryContext);
}