import { Section } from '../common/Section';
import { Stagger, StaggerItem } from '../common/Reveal';
import { skillGroups } from '../../data/skills';
import { ScrollSlide } from '../common/ScrollSlide';
import { trackSpotlight } from '../../lib/spotlight';
import { SpotlightGlow } from '../common/SpotlightGlow';

// Where each card starts before it settles into the grid:
// from the left, bottom right, straight below, the right, and so on.
const ORIGINS = [
  { x: -180, y: 60, rotate: -7 },
  { x: 200, y: 140, rotate: 8 },
  { x: 0, y: 220, rotate: -3 },
  { x: 220, y: -10, rotate: 5 },
  { x: -220, y: 10, rotate: -5 },
  { x: 120, y: 220, rotate: 7 },
  { x: -140, y: 200, rotate: -6 },
  { x: 180, y: 90, rotate: 6 },
];

// Glow first, content above it.
const CardBody = ({ group, index }) => (
  <>
    <SpotlightGlow />
    <div className="relative flex items-baseline justify-between border-b border-line pb-3 transition-colors duration-500 group-hover:border-accent/25">
      <h3 className="text-[15px] font-semibold text-ink">{group.label}</h3>
      <span className="font-mono text-xs text-ink-muted">{String(index + 1).padStart(2, '0')}</span>
    </div>
    <Stagger as="ul" stagger={0.04} delay={0.15} className="relative mt-4 flex flex-wrap gap-2">
      {group.items.map((item) => (
        <StaggerItem as="li" key={item} className="chip">
          {item}
        </StaggerItem>
      ))}
    </Stagger>
  </>
);

const cardClass =
  'lift group relative h-full overflow-hidden rounded-2xl border border-line bg-card p-6 shadow-[0_24px_48px_-40px_rgba(27,26,23,0.4)] hover:border-accent/30 sm:p-7';

// Each card travels in from its own direction and settles as you scroll.
export const Skills = () => (
    <Section id="skills" title="Skills" ghost="Stack">
      <div className="grid gap-5 md:grid-cols-2">
        {skillGroups.map((group, i) => (
          <ScrollSlide
            key={group.label}
            from={ORIGINS[i % ORIGINS.length]}
            wrapperClassName="h-full"
            className={cardClass}
            onPointerMove={trackSpotlight}
          >
            <CardBody group={group} index={i} />
          </ScrollSlide>
        ))}
      </div>
    </Section>
);
