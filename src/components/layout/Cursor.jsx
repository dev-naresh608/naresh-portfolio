import { useEffect, useState } from 'react';
import { AnimatePresence, m, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { EASE } from '../../lib/motion';

const INTERACTIVE = 'a, button, [data-cursor]';
const spring = { stiffness: 520, damping: 42, mass: 0.5 };

// A soft ring that trails the mouse and swells over links and buttons.
// Over elements with data-cursor-label (project cards) it turns into a labelled disc.
// Mouse users only; the normal cursor stays visible underneath.
export const Cursor = () => {
  const reduce = useReducedMotion();
  const [finePointer] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  );
  const [hovering, setHovering] = useState(false);
  const [label, setLabel] = useState(null);
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  const enabled = finePointer && !reduce;

  useEffect(() => {
    if (!enabled) return undefined;

    const onMove = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
    };
    const onOver = (e) => {
      const target = e.target;
      const interactive = target.closest?.(INTERACTIVE);
      setHovering(Boolean(interactive));
      setLabel(interactive ? null : target.closest?.('[data-cursor-label]')?.dataset.cursorLabel ?? null);
    };
    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <>
      <m.div
        aria-hidden="true"
        style={{ x: sx, y: sy }}
        className="cursor-ring pointer-events-none fixed left-0 top-0 z-[70] mix-blend-difference"
      >
        <m.div
          className="-ml-4 -mt-4 h-8 w-8 rounded-full border border-white"
          animate={{
            scale: hovering ? 1.8 : 1,
            opacity: visible && !label ? 1 : 0,
            backgroundColor: hovering ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0)',
          }}
          transition={{ duration: 0.35, ease: EASE }}
        />
      </m.div>

      <m.div
        aria-hidden="true"
        style={{ x: sx, y: sy }}
        className="cursor-ring pointer-events-none fixed left-0 top-0 z-[70]"
      >
        <AnimatePresence>
          {visible && label && (
            <m.div
              key="label"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="-ml-11 -mt-11 flex h-22 w-22 items-center justify-center rounded-full bg-accent-bright text-sm font-semibold tracking-wide text-ink shadow-lg"
            >
              {label}
            </m.div>
          )}
        </AnimatePresence>
      </m.div>
    </>
  );
};
