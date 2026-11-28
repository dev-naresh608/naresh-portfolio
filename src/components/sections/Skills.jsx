import { m } from 'motion/react';
import { Section } from '../common/Section';
import { Stagger, StaggerItem } from '../common/Reveal';
import { skillGroups } from '../../data/skills';
import { revealFrom } from '../../lib/motion';

export const Skills = () => (
  <Section id="skills" title="Skills">
    <div className="grid gap-x-12 gap-y-12 md:grid-cols-2">
      {skillGroups.map((group, i) => (
        <m.div key={group.label} {...revealFrom(i % 2 === 0 ? 'left' : 'right', 0, 70)}>
          <div className="flex items-baseline justify-between border-b border-line pb-2.5">
            <h3 className="text-[15px] font-semibold text-ink">{group.label}</h3>
            <span className="font-mono text-xs text-ink-muted">{String(group.items.length).padStart(2, '0')}</span>
          </div>
          <Stagger as="ul" stagger={0.04} delay={0.2} className="mt-4 flex flex-wrap gap-2">
            {group.items.map((item) => (
              <StaggerItem as="li" key={item} className="chip">
                {item}
              </StaggerItem>
            ))}
          </Stagger>
        </m.div>
      ))}
    </div>
  </Section>
);
