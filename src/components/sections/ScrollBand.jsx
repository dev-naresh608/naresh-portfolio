import { useRef } from 'react';
import {
  m,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { useLiteMotion } from '../../lib/useLiteMotion';

const stack = ['React', 'TypeScript', 'Node.js', 'Express.js', 'PostgreSQL', 'MongoDB'];
const focus = ['Performance', 'Security', 'System Design', 'REST APIs', 'Caching', 'Reliability'];

// Keeps a value inside [min, max) so the strip loops forever.
const wrap = (min, max, v) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

// Three identical copies; each item carries its own right padding (no flex gap),
// so one copy is exactly a third of the strip and the loop has no seam.
const Items = ({ items, italic }) =>
  [...items, ...items, ...items].map((item, i) => (
    <span key={`${item}-${i}`} className="flex shrink-0 items-center gap-[0.45em] pr-[0.45em]">
      <span>{item}</span>
      <span
        aria-hidden="true"
        className={`inline-block shrink-0 rounded-full bg-accent ${italic ? 'h-[0.12em] w-[0.12em]' : 'h-[0.14em] w-[0.14em]'}`}
      />
    </span>
  ));

const rowBase = 'flex w-max whitespace-nowrap will-change-transform';
const boldRow = 'font-serif text-[clamp(2.75rem,8vw,7.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-ink';
const italicRow =
  'font-serif text-[clamp(2.25rem,6.4vw,6rem)] font-light italic leading-[1.15] tracking-[-0.01em] text-ink-muted';

// Desktop: drifts on its own and speeds up (and leans) while you scroll.
const VelocityRow = ({ children, className, baseSpeed, velocity, active }) => {
  const baseX = useMotionValue(0);
  const x = useTransform(baseX, (v) => `${wrap(-33.3333, 0, v)}%`);
  const boost = useTransform(velocity, [-3000, 0, 3000], [4, 0, 4], { clamp: false });

  useAnimationFrame((_, delta) => {
    if (!active.current) return;
    const step = baseSpeed * (delta / 1000);
    baseX.set(baseX.get() + step + step * boost.get());
  });

  return (
    <m.div style={{ x }} className={`${rowBase} ${className}`}>
      {children}
    </m.div>
  );
};

export const ScrollBand = () => {
  const ref = useRef(null);
  const lite = useLiteMotion();
  const reduce = useReducedMotion();
  const inView = useInView(ref, { margin: '200px 0px' });
  const active = useRef(false);
  active.current = inView && !reduce;

  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const skew = useTransform(velocity, [-2500, 2500], lite || reduce ? [0, 0] : [6, -6], { clamp: true });

  return (
    <section ref={ref} aria-hidden="true" className="select-none overflow-hidden border-t border-line py-16 sm:py-24">
      {lite ? (
        // Phones and tablets: a plain CSS loop that runs on the GPU.
        <div>
          <div className={`${rowBase} ${boldRow} marquee-right`}>
            <Items items={stack} />
          </div>
          <div className={`${rowBase} ${italicRow} marquee-left mt-2`}>
            <Items items={focus} italic />
          </div>
        </div>
      ) : (
        <m.div style={{ skewX: skew }}>
          <VelocityRow className={boldRow} baseSpeed={1.6} velocity={velocity} active={active}>
            <Items items={stack} />
          </VelocityRow>
          <VelocityRow className={`${italicRow} mt-2`} baseSpeed={-1.3} velocity={velocity} active={active}>
            <Items items={focus} italic />
          </VelocityRow>
        </m.div>
      )}
    </section>
  );
};
