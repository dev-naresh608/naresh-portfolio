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

// Inertia-style smooth scrolling for wheel and trackpad. Touch keeps native scrolling.
export const startSmoothScroll = () => {
  if (lenis || prefersReducedMotion()) return () => {};

  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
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

  const behavior = immediate || prefersReducedMotion() ? 'instant' : 'smooth';
  if (isNumber) window.scrollTo({ top: target, behavior });
  else {
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const top = target.getBoundingClientRect().top + window.scrollY - (margin || -offset);
    window.scrollTo({ top, behavior });
  }
};
