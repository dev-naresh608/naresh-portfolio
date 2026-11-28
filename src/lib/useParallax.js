import { useScroll, useTransform } from 'motion/react';
import { useLiteMotion } from './useLiteMotion';

// Maps an element's trip through the viewport to a value (y offset, x offset...).
// On touch devices, narrow screens and with reduced motion it stays at `rest`.
export const useParallax = (ref, from, to, { offset = ['start end', 'end start'], rest = 0 } = {}) => {
  const lite = useLiteMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return useTransform(scrollYProgress, [0, 1], lite ? [rest, rest] : [from, to]);
};
