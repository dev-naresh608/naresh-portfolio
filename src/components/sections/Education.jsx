import { useRef } from 'react';
import { m, useInView } from 'motion/react';
import { Section } from '../common/Section';
import { ScrollSlide } from '../common/ScrollSlide';
import { DropText } from '../common/DropText';
import { Typewriter } from '../common/Typewriter';
import { CountUp } from '../common/CountUp';
import { education, certifications } from '../../data/education';
import { EASE, revealFrom } from '../../lib/motion';
import { useParallax } from '../../lib/useParallax';

// Certification rows come in from alternating sides: right, left, right.
const ROW_ORIGINS = [
  { x: 220, y: 20, rotate: 2 },
  { x: -220, y: 20, rotate: -2 },
  { x: 220, y: 20, rotate: 2 },
];

const word = {
  hidden: { opacity: 0, y: '0.6em', filter: 'blur(4px)' },
  show: { opacity: 1, y: '0em', filter: 'blur(0px)', transition: { duration: 0.6, ease: EASE } },
};

// When the degree block scrolls in, it plays like a sequence:
// the degree drops in letter by letter in 3D, the years and college name are
// typed out, the CGPA counts up, then the coursework rises in word by word.
export const Education = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -6% 0px' });
  const ghostY = useParallax(ref, 60, -60);

  return (
    <Section id="education" title="Education">
      <article ref={ref} className="relative isolate">
        <m.span
          aria-hidden="true"
          style={{ y: ghostY }}
          className="pointer-events-none absolute -right-2 -top-16 -z-10 hidden select-none font-serif text-[11rem] font-semibold leading-none tracking-[-0.04em] text-transparent [-webkit-text-stroke:1px_var(--ghost-stroke)] lg:block"
        >
          VGEC
        </m.span>

        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <DropText
            as="h3"
            text={education.degree}
            start={inView}
            className="max-w-[22ch] font-serif text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl"
          />
          <p className="font-mono text-sm text-ink-muted">
            <Typewriter text={education.period} start={inView} delay={0.5} speed={50} />
          </p>
        </div>

        <p className="mt-4 text-lg text-ink-soft">
          <Typewriter text={`${education.institution}, ${education.location}`} start={inView} delay={0.65} speed={22} />
        </p>

        <m.div
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={inView ? { opacity: 1, y: 0, scale: 1 } : undefined}
          transition={{ duration: 0.6, ease: EASE, delay: 0.45 }}
          className="mt-5 inline-flex items-baseline gap-2 rounded-full border border-line bg-card px-4 py-1.5"
        >
          <span className="text-sm text-ink-muted">CGPA</span>
          <span className="font-serif text-xl font-semibold text-ink">
            <CountUp to={7.7} start={inView} delay={0.55} duration={1.2} />
          </span>
          <span className="text-sm text-ink-muted">/ 10</span>
        </m.div>

        <m.p
          className="mt-6 max-w-[42rem] leading-relaxed text-ink-soft"
          initial="hidden"
          animate={inView ? 'show' : 'hidden'}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.03, delayChildren: 1.2 } } }}
        >
          <m.span variants={word} className="inline-block text-ink">
            Coursework:
          </m.span>{' '}
          {education.coursework.split(' ').map((w, i, all) => (
            <span key={`${w}-${i}`}>
              <m.span variants={word} className="inline-block">
                {w}
              </m.span>
              {i < all.length - 1 && ' '}
            </span>
          ))}
        </m.p>
      </article>

      <m.h3 {...revealFrom('right', 0, 80)} className="mt-16 text-[15px] font-semibold text-ink">
        Certifications and activities
      </m.h3>
      <ul className="mt-4 border-t border-line">
        {certifications.map((item, i) => (
          <li key={item.title}>
            <ScrollSlide
              from={ROW_ORIGINS[i % ROW_ORIGINS.length]}
              className="flex flex-col gap-1 border-b border-line py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
            >
              <div>
                <p className="font-medium text-ink">{item.title}</p>
                <p className="mt-0.5 text-[15px] text-ink-muted">{item.detail}</p>
              </div>
              <p className="shrink-0 text-sm tabular-nums text-ink-muted">{item.date}</p>
            </ScrollSlide>
          </li>
        ))}
      </ul>
    </Section>
  );
};
