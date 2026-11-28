import Lenis from 'lenis';

// Header height plus a little breathing room, so sections don't land under the navbar.
export const SCROLL_OFFSET = -72;

let lenis = null;
let locked = false;

// Freeze scrolling (used while the intro loader is on screen).
export const setScrollLocked = (value) => {
  locked = value;
  document.documentElement.style.overflow = value ? 'hidden' : '';
  if (lenis) {
    if (value) lenis.stop();
    else lenis.start();
  }
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isTouchDevice = () => window.matchMedia('(hover: none), (pointer: coarse)').matches;

// Inertia-style smooth scrolling for mouse wheels and trackpads.
// Phones and tablets keep the browser's own scrolling, which is already the
// smoothest thing on a touch screen; Lenis there would only add work.
export const startSmoothScroll = () => {
  if (lenis || prefersReducedMotion() || isTouchDevice()) return () => {};

  lenis = new Lenis({
    lerp: 0.1,
    wheelMultiplier: 1,
    smoothWheel: true,
    autoRaf: true,
  });
  if (locked) lenis.stop();

  return () => {
    lenis?.destroy();
    lenis = null;
  };
};

// One way to scroll programmatically, whether or not Lenis is running.
export const scrollToTarget = (target, { immediate = false, offset = SCROLL_OFFSET } = {}) => {
  if (target == null) return;
  const isNumber = typeof target === 'number';

  if (lenis) {
    // After a page change the document height is new; measure before scrolling so the target isn't clamped.
    lenis.resize();
    // Lenis already honours the CSS scroll-margin-top on sections, so no extra offset here.
    lenis.scrollTo(target, { immediate, force: true });
    return;
  }

  let top = target;
  if (!isNumber) {
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    top = target.getBoundingClientRect().top + window.scrollY - (margin || -offset);
  }

  if (immediate) {
    // Some mobile browsers (older iOS Safari) reject behavior: 'instant', and the
    // CSS scroll-behavior: smooth would otherwise animate it. Switch it off for one call.
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, top);
    root.style.scrollBehavior = previous;
    return;
  }

  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
};
