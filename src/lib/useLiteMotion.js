import { useReducedMotion } from 'motion/react';
import { useMediaQuery } from './useMediaQuery';

// True on phones, tablets and narrow windows (and with reduced motion).
// There, scroll-linked effects are switched off so the browser's native
// scrolling stays on the compositor and feels smooth. One-off entrance
// animations still run.
export const useLiteMotion = () => {
  const reduce = useReducedMotion();
  const touch = useMediaQuery('(hover: none), (pointer: coarse)');
  const narrow = useMediaQuery('(max-width: 1023px)');
  return Boolean(reduce || touch || narrow);
};
