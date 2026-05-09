import { useState, useCallback, useEffect } from 'react';
import type { Theme } from '../types';

export function useTheme(initialTheme: Theme | 'auto' = 'light') {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (initialTheme === 'auto') {
      if (typeof window !== 'undefined' && window.matchMedia) {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      return 'light';
    }
    return initialTheme;
  });

  useEffect(() => {
    if (initialTheme !== 'auto') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setThemeState(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [initialTheme]);

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
  }, []);

  return { theme, setTheme };
}
