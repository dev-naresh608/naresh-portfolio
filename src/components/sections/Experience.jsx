import { useRef } from 'react';
import { m, useScroll, useSpring } from 'motion/react';
import { Section } from '../common/Section';
import { experience } from '../../data/experience';
import { displayUrl } from '../../config/site.config';
import { EASE, revealFrom } from '../../lib/motion';
import { Stagger, StaggerItem } from '../common/Reveal';

const Timeline = ({ roles }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] });
  const drawn = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <ol ref={ref} className="relative mt-10 space-y-14 pl-8 sm:pl-10">
      <span aria-hidden="true" className="absolute bottom-2 left-0 top-2 w-px bg-line" />
      <m.span
        aria-hidden="true"
        style={{ scaleY: drawn }}
        className="absolute bottom-2 left-0 top-2 w-px origin-top bg-accent"
      />

      {roles.map((role) => (
        <m.li key={role.title} {...revealFrom('right', 0, 80)} className="relative">
          <m.span
            aria-hidden="true"
            initial={{ scale: 0.4, backgroundColor: '#DCD6CA' }}
            whileInView={{ scale: 1, backgroundColor: '#A0401F' }}
            viewport={{ once: true, margin: '0px 0px -30% 0px' }}
            transition={{ duration: 0.6, ease: EASE }}
            className="absolute left-[calc(-2rem_-_4.5px)] top-2 h-2.5 w-2.5 rounded-full ring-4 ring-paper sm:left-[calc(-2.5rem_-_4.5px)]"
          />

          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h4 className="text-xl font-semibold text-ink">{role.title}</h4>
            <p className="text-sm tabular-nums text-ink-muted">{role.period}</p>
          </div>

          <ul className="bullets mt-4 text-[16px] leading-relaxed text-ink-soft">
            {role.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>

          {role.link && (
            <p className="mt-5 text-[15px] text-ink-soft">
              {role.link.label}{' '}
              <a className="link text-ink" href={role.link.href} target="_blank" rel="noopener noreferrer">
                {displayUrl(role.link.href)}
              </a>
            </p>
          )}

          <Stagger as="ul" stagger={0.04} delay={0.3} className="mt-5 flex flex-wrap gap-1.5">
            {role.tools.map((tool) => (
              <StaggerItem
                as="li"
                key={tool}
                className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[12px] text-ink-muted"
              >
                {tool}
              </StaggerItem>
            ))}
          </Stagger>
        </m.li>
      ))}
    </ol>
  );
};

export const Experience = () => (
  <Section id="experience" title="Experience" ghost="Work">
    <div className="space-y-16">
      {experience.map((job) => (
        <article key={job.company}>
          <m.div {...revealFrom('left', 0, 80)}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h3 className="font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{job.company}</h3>
              <p className="text-sm text-ink-muted">{job.period}</p>
            </div>
            <p className="mt-1.5 text-ink-muted">
              {job.location} &middot; {job.workplace}
            </p>
          </m.div>
          <Timeline roles={job.roles} />
        </article>
      ))}
    </div>
  </Section>
);
