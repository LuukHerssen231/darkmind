import { createContext, useState, ReactNode } from 'react';
import { Mode } from './utils';

interface ModeContextType {
  mode: Mode;
  setMode: (mode: Mode) => void;
}

const ModeContext = createContext<ModeContextType>({
  mode: 'workspace',
  setMode: () => {},
});

export { ModeContext };

export function ModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>('workspace');

  const setMode = (newMode: Mode) => {
    setModeState(newMode);
  };

  return (
    <ModeContext.Provider value={{ mode, setMode }}>
      {children}
    </ModeContext.Provider>
  );
}