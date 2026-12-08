import { useContext } from 'react';
import { ModeContext } from './mode-context';

export function useMode() {
  return useContext(ModeContext);
}