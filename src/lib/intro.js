import { useSyncExternalStore } from 'react';

// The intro loader plays once per browser session, and never with reduced motion.
const KEY = 'nc-intro-seen';

const shouldPlay = () => {
  try {
    return !sessionStorage.getItem(KEY) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

let done = typeof window === 'undefined' ? true : !shouldPlay();
const listeners = new Set();

export const finishIntro = () => {
  if (done) return;
  done = true;
  try {
    sessionStorage.setItem(KEY, '1');
  } catch {
    // Private mode: the intro may simply play again next time.
  }
  listeners.forEach((listener) => listener());
};

export const useIntroDone = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => done,
    () => true,
  );
