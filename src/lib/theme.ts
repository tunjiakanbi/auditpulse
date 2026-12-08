// src/lib/theme.ts — theme preference store (System / Light / Dark).
// "system" follows prefers-color-scheme live; an explicit choice is remembered in localStorage.
import { useSyncExternalStore } from 'react';

export type ThemePref = 'system' | 'light' | 'dark';
const KEY = 'auditpulse-theme';
const mq = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
const listeners = new Set<() => void>();

function read(): ThemePref {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}
let pref: ThemePref = typeof window !== 'undefined' ? read() : 'system';

export const resolveTheme = (p: ThemePref): 'light' | 'dark' =>
  p === 'dark' || (p === 'system' && mq?.matches) ? 'dark' : 'light';

function apply() {
  document.documentElement.dataset.theme = resolveTheme(pref);
}

export function setThemePref(next: ThemePref) {
  pref = next;
  try {
    if (next === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    /* storage unavailable: the choice lasts for this page view */
  }
  apply();
  listeners.forEach((l) => l());
}

mq?.addEventListener('change', () => {
  if (pref === 'system') {
    apply();
    listeners.forEach((l) => l());
  }
});

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useThemePref(): [ThemePref, (p: ThemePref) => void] {
  const p = useSyncExternalStore(subscribe, () => pref, () => 'system' as ThemePref);
  return [p, setThemePref];
}
