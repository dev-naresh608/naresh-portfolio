import { useSyncExternalStore } from 'react';

// The UI styles the portfolio can switch between. Each one is a block of CSS in
// src/themes.css keyed on <html data-theme="...">; Classic has no attribute.
export const THEMES = [
  { id: 'classic', name: 'Classic', note: 'Warm paper, ink and brick', swatch: 'linear-gradient(135deg,#F6F4EF 0 50%,#1B1A17 50% 85%,#A0401F 85%)' },
  { id: 'water', name: 'Water', note: 'Deep sea, ripples, bubbles', swatch: 'radial-gradient(circle at 30% 25%,#7FE7F5,#0A6B91 45%,#032235)' },
  { id: 'brutal', name: 'Brutal', note: 'Thick lines, hard shadows', swatch: 'linear-gradient(135deg,#FFE14D 0 45%,#111 45% 55%,#FF4F1F 55%)' },
  { id: 'glass', name: 'Glass', note: 'Frosted panes over colour', swatch: 'linear-gradient(135deg,#c4b5fd,#f9a8d4 50%,#99f6e4)' },
  { id: 'neu', name: 'Soft', note: 'Neumorphism, raised and pressed', swatch: 'radial-gradient(circle at 35% 30%,#ffffff,#E6E9EF 55%,#b9c1ce)' },
  { id: 'aurora', name: 'Aurora', note: 'Night sky, moving light', swatch: 'radial-gradient(90% 60% at 40% 0%,#7FE0B4,#0B1322 60%,#07090D)' },
];

// EXPERIMENTAL (waiting for approval): when leaving Glass the screen shatters,
// when leaving Water it leaks away, before the new style's own effect.
// Set to false to switch it off; the effects live in ThemeExitEffects.jsx.
export const EXIT_EFFECTS = true;

const KEY = 'nc-theme';
const valid = (id) => THEMES.some((t) => t.id === id);

const readStored = () => {
  try {
    const id = localStorage.getItem(KEY);
    return valid(id) ? id : 'classic';
  } catch {
    return 'classic';
  }
};

let current = typeof window === 'undefined' ? 'classic' : readStored();
let pending = null; // { from, to, x, y, id } while a switch animation is playing
let version = 0; // bumps on every style change; the home page is keyed on it
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export const applyTheme = (id) => {
  current = id;
  version += 1;
  const root = document.documentElement;
  if (id === 'classic') delete root.dataset.theme;
  else root.dataset.theme = id;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // Private mode: the style simply won't be remembered.
  }
  emit();
};

// Ask for a new style. The switch overlay (ThemeTransition) covers the screen,
// calls applyTheme at the right moment, then reveals the new look.
export const requestTheme = (to, origin = {}) => {
  if (!valid(to) || to === current || pending) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    applyTheme(to);
    return;
  }
  pending = {
    from: current,
    to,
    x: origin.x ?? window.innerWidth / 2,
    y: origin.y ?? window.innerHeight / 2,
    id: Date.now(),
  };
  emit();
};

export const finishThemeTransition = () => {
  pending = null;
  emit();
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useTheme = () => useSyncExternalStore(subscribe, () => current, () => 'classic');
export const useThemeTransition = () => useSyncExternalStore(subscribe, () => pending, () => null);
export const useThemeVersion = () => useSyncExternalStore(subscribe, () => version, () => 0);
