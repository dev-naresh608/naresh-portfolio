import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { finishIntro, useIntroDone } from '../../lib/intro';
import { setScrollLocked } from '../../lib/smoothScroll';
import { CURTAIN_EASE, enter } from '../../lib/motion';
import { SplitText } from '../common/SplitText';

const DURATION = 1500;

// First visit of the session: a short dark screen with the name and a 0 to 100
// counter, then it lifts like a curtain and the hero plays underneath.
export const Intro = () => {
  const done = useIntroDone();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (done) return undefined;
    setScrollLocked(true);

    const start = performance.now();
    let frame;
    let finishTimer;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / DURATION);
      setCount(Math.round((1 - (1 - t) ** 3) * 100));
      if (t < 1) frame = requestAnimationFrame(tick);
      else finishTimer = setTimeout(finishIntro, 280);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(finishTimer);
    };
  }, [done]);

  return (
    <AnimatePresence onExitComplete={() => setScrollLocked(false)}>
      {!done && (
        <m.div
          key="intro"
          aria-hidden="true"
          exit={{ y: '-100%', transition: { duration: 0.95, ease: CURTAIN_EASE } }}
          className="intro-screen fixed inset-0 z-[80] bg-ink text-paper"
        >
          <div className="container-page flex h-full flex-col justify-between py-8 sm:py-10">
            <m.div {...enter(0.1)} className="flex justify-between text-sm text-night-muted">
              <span>Software Developer</span>
              <span>Ahmedabad, India</span>
            </m.div>

            <SplitText
              as="p"
              onMount
              delay={0.15}
              stagger={0.08}
              text="Naresh Chaudhary"
              className="font-serif text-[clamp(3rem,10vw,9rem)] font-semibold leading-none tracking-[-0.035em]"
            />

            <div className="flex items-end gap-6 sm:gap-10">
              <div className="relative mb-3 h-px flex-1 overflow-hidden bg-night-line">
                <div
                  className="absolute inset-0 origin-left bg-accent-bright"
                  style={{ transform: `scaleX(${count / 100})` }}
                />
              </div>
              <span className="w-[3ch] text-right font-serif text-[clamp(3.5rem,9vw,7.5rem)] font-semibold leading-none tabular-nums">
                {count}
              </span>
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
};
