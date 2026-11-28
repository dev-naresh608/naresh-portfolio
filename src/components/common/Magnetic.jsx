import { useRef } from 'react';
import { m, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

const spring = { stiffness: 240, damping: 17, mass: 0.4 };

// Leans toward the mouse while it hovers, then springs back.
export const Magnetic = ({ strength = 0.28, className = 'inline-block', children }) => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  const onPointerMove = (e) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    x.set((e.clientX - (box.left + box.width / 2)) * strength);
    y.set((e.clientY - (box.top + box.height / 2)) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <m.div ref={ref} onPointerMove={onPointerMove} onPointerLeave={reset} style={{ x: sx, y: sy }} className={className}>
      {children}
    </m.div>
  );
};
