import { useState, useEffect } from 'react';

export type AppMode = 'web' | 'extension';

export function useAppMode(): { mode: AppMode; isExtension: boolean } {
  const [mode] = useState<AppMode>(() => {
    if (typeof window === 'undefined') return 'web';
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') === 'extension' ? 'extension' : 'web';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (mode === 'extension') {
      root.setAttribute('data-mode', 'extension');
      root.setAttribute('data-density', 'compact');
    } else {
      root.removeAttribute('data-mode');
    }
  }, [mode]);

  return {
    mode,
    isExtension: mode === 'extension',
  };
}
