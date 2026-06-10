import { createContext, type PropsWithChildren, useContext } from 'react';

export type ScrollLayoutMode = 'interactive' | 'simple';

const ScrollLayoutContext = createContext<ScrollLayoutMode>('interactive');

export function ScrollLayoutProvider({
  mode,
  children,
}: PropsWithChildren<{ mode: ScrollLayoutMode }>) {
  return <ScrollLayoutContext.Provider value={mode}>{children}</ScrollLayoutContext.Provider>;
}

export function useScrollLayoutMode(): ScrollLayoutMode {
  return useContext(ScrollLayoutContext);
}

export function useSimpleScrollLayout(): boolean {
  return useScrollLayoutMode() === 'simple';
}
