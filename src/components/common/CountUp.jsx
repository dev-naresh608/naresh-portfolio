import { useEffect } from 'react';
import { animate, m, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { EASE } from '../../lib/motion';

// Counts from 0 up to `to` once `start` is true.
export const CountUp = ({ to, decimals = 1, start, delay = 0, duration = 1.6, className = '' }) => {
  const reduce = useReducedMotion();
  const value = useMotionValue(reduce ? to : 0);
  const text = useTransform(value, (v) => v.toFixed(decimals));

  useEffect(() => {
    if (!start || reduce) return undefined;
    const controls = animate(value, to, { duration, delay, ease: EASE });
    return () => controls.stop();
  }, [start, reduce, to, delay, duration, value]);

  return (
    <span className={`tabular-nums ${className}`}>
      <span className="sr-only">{to.toFixed(decimals)}</span>
      <m.span aria-hidden="true">{text}</m.span>
    </span>
  );
};
