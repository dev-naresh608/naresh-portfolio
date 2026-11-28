import { m } from 'motion/react';
import { Section } from '../common/Section';
import { Stagger, StaggerItem } from '../common/Reveal';
import { education, certifications } from '../../data/education';
import { revealFrom } from '../../lib/motion';

export const Education = () => (
  <Section id="education" title="Education">
    <m.article {...revealFrom('left', 0, 80)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{education.degree}</h3>
        <p className="text-sm text-ink-muted">{education.period}</p>
      </div>
      <p className="mt-2 text-ink-soft">
        {education.institution}, {education.location}
      </p>
      <p className="mt-1 text-ink-muted">CGPA {education.cgpa}</p>
      <p className="mt-5 max-w-[42rem] leading-relaxed text-ink-soft">
        <span className="text-ink">Coursework:</span> {education.coursework}
      </p>
    </m.article>

    <m.h3 {...revealFrom('right', 0, 80)} className="mt-16 text-[15px] font-semibold text-ink">
      Certifications and activities
    </m.h3>
    <Stagger as="ul" stagger={0.08} className="mt-4 border-t border-line">
      {certifications.map((item) => (
        <StaggerItem
          as="li"
          key={item.title}
          className="flex flex-col gap-1 border-b border-line py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
        >
          <div>
            <p className="font-medium text-ink">{item.title}</p>
            <p className="mt-0.5 text-[15px] text-ink-muted">{item.detail}</p>
          </div>
          <p className="shrink-0 text-sm tabular-nums text-ink-muted">{item.date}</p>
        </StaggerItem>
      ))}
    </Stagger>
  </Section>
);
