import { useState, useEffect, useCallback } from 'react';

export type ThemePreference = 'dark' | 'light' | 'system';
export type DensityPreference = 'comfortable' | 'compact';

const THEME_STORAGE_KEY = 'devsentinel_theme_pref';
const DENSITY_STORAGE_KEY = 'devsentinel_density_pref';

export function getSystemTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [themePref, setThemePref] = useState<ThemePreference>(() => {
    if (typeof window === 'undefined') return 'dark';
    return (localStorage.getItem(THEME_STORAGE_KEY) as ThemePreference) || 'dark';
  });

  const [densityPref, setDensityPref] = useState<DensityPreference>(() => {
    if (typeof window === 'undefined') return 'comfortable';
    return (localStorage.getItem(DENSITY_STORAGE_KEY) as DensityPreference) || 'comfortable';
  });

  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>(() => {
    if (themePref === 'system') return getSystemTheme();
    return themePref;
  });

  const applyTheme = useCallback((pref: ThemePreference) => {
    const root = document.documentElement;
    const effective = pref === 'system' ? getSystemTheme() : pref;
    setResolvedTheme(effective);
    root.setAttribute('data-theme', effective);
    if (effective === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, []);

  const applyDensity = useCallback((density: DensityPreference) => {
    const root = document.documentElement;
    const isExtension = root.getAttribute('data-mode') === 'extension';
    const effective = isExtension ? 'compact' : density;
    root.setAttribute('data-density', effective);
  }, []);

  useEffect(() => {
    applyTheme(themePref);
    localStorage.setItem(THEME_STORAGE_KEY, themePref);

    if (themePref === 'system') {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme('system');
      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    }
  }, [themePref, applyTheme]);

  useEffect(() => {
    applyDensity(densityPref);
    localStorage.setItem(DENSITY_STORAGE_KEY, densityPref);
  }, [densityPref, applyDensity]);

  const setTheme = (pref: ThemePreference) => setThemePref(pref);
  const setDensity = (density: DensityPreference) => setDensityPref(density);
  const toggleTheme = () => setThemePref((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const toggleDensity = () => setDensityPref((prev) => (prev === 'comfortable' ? 'compact' : 'comfortable'));

  return {
    themePref,
    resolvedTheme,
    densityPref,
    setTheme,
    setDensity,
    toggleTheme,
    toggleDensity,
  };
}

