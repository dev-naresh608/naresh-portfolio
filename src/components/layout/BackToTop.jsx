import { useEffect, useState } from 'react';
import { AnimatePresence, m, useScroll, useSpring } from 'motion/react';
import { scrollToTarget } from '../../lib/smoothScroll';
import { EASE } from '../../lib/motion';

// Floating "back to top" button. It appears once the visitor is about a screen
// down the page and glides back up on click. The ring around it fills as the
// page is read. It takes its look from the current UI style (.surface).
export const BackToTop = () => {
  const [show, setShow] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <m.button
          key="back-to-top"
          type="button"
          aria-label="Back to top"
          onClick={() => scrollToTarget(0)}
          initial={{ opacity: 0, y: 18, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.8 }}
          transition={{ duration: 0.45, ease: EASE }}
          whileTap={{ scale: 0.92 }}
          className="surface group fixed bottom-5 right-5 z-[54] flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-line bg-card text-ink shadow-[var(--card-shadow)] sm:bottom-7 sm:right-7"
          style={{ borderRadius: '9999px' }}
        >
          <svg viewBox="0 0 48 48" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
            <m.circle
              cx="24"
              cy="24"
              r="22.5"
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="1.75"
              strokeLinecap="round"
              style={{ pathLength: progress }}
            />
          </svg>
          <svg
            viewBox="0 0 24 24"
            className="h-[18px] w-[18px] transition-[translate] duration-300 ease-out group-hover:-translate-y-0.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5" />
            <path d="m5 12 7-7 7 7" />
          </svg>
        </m.button>
      )}
    </AnimatePresence>
  );
};
