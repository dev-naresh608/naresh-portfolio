import { useReducedMotion, useScroll, useTransform } from 'motion/react';

// Maps an element's trip through the viewport to a value (y offset, x offset...).
// With reduced motion it stays at `rest`.
export const useParallax = (ref, from, to, { offset = ['start end', 'end start'], rest = 0 } = {}) => {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return useTransform(scrollYProgress, [0, 1], reduce ? [rest, rest] : [from, to]);
};
