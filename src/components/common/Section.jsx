import { useRef } from 'react';
import { m } from 'motion/react';
import { SplitText } from './SplitText';
import { useParallax } from '../../lib/useParallax';

// Heading in a sticky left column, content on the right.
// `ghost` adds a large outlined word behind the content that drifts at a
// different speed from the page (desktop only).
export const Section = ({ id, title, ghost, children }) => {
  const ref = useRef(null);
  const ghostY = useParallax(ref, 120, -120);

  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-heading`} className="section-shell relative isolate overflow-clip border-t border-line">
      {ghost && (
        <m.span
          aria-hidden="true"
          style={{ y: ghostY }}
          className="pointer-events-none absolute right-[3%] top-12 -z-10 hidden select-none whitespace-nowrap font-serif text-[13rem] font-semibold leading-none tracking-[-0.045em] text-transparent [-webkit-text-stroke:1px_var(--ghost-stroke)] lg:block"
        >
          {ghost}
        </m.span>
      )}
      {/* section-sheet: in the Glass UI this becomes a floating sheet of glass. */}
      <div className="section-sheet container-page grid gap-8 py-20 sm:py-28 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-14">
        <div className="md:sticky md:top-28 md:self-start">
          <SplitText
            as="h2"
            id={`${id}-heading`}
            text={title}
            className="font-serif text-4xl font-semibold tracking-tight text-ink md:text-[1.75rem]"
          />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
};
