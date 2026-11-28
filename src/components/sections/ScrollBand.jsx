import { useRef } from 'react';
import { m, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import { useParallax } from '../../lib/useParallax';

const stack = ['React', 'TypeScript', 'Node.js', 'Express.js', 'PostgreSQL', 'MongoDB'];
const focus = ['Performance', 'Security', 'System Design', 'REST APIs', 'Caching', 'Reliability'];

const Row = ({ items, outline = false }) =>
  [...items, ...items, ...items].map((item, i) => (
    <span key={`${item}-${i}`} className="flex items-center gap-[0.4em]">
      <span className={outline ? 'text-transparent [-webkit-text-stroke:1.5px_var(--color-ink)]' : ''}>{item}</span>
      <span className="inline-block h-[0.14em] w-[0.14em] rounded-full bg-accent" />
    </span>
  ));

const rowClass =
  'flex w-max gap-[0.4em] whitespace-nowrap font-serif text-[clamp(3rem,8.5vw,8rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-ink';

// Two oversized lines of text that slide in opposite directions as you scroll.
export const ScrollBand = () => {
  const ref = useRef(null);
  const toLeft = useParallax(ref, '0%', '-28%');
  const toRight = useParallax(ref, '-28%', '0%', { rest: '-14%' });

  // Fast scrolling leans the text over; it settles back when scrolling stops.
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const skew = useTransform(velocity, [-2500, 2500], reduce ? [0, 0] : [7, -7], { clamp: true });

  return (
    <section ref={ref} aria-hidden="true" className="select-none overflow-hidden border-t border-line py-16 sm:py-24">
      <m.div style={{ skewX: skew }}>
        <m.div style={{ x: toLeft }} className={rowClass}>
          <Row items={stack} />
        </m.div>
        <m.div style={{ x: toRight }} className={`${rowClass} mt-1`}>
          <Row items={focus} outline />
        </m.div>
      </m.div>
    </section>
  );
};
