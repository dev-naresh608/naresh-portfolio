import { SplitText } from './SplitText';

// Heading in a sticky left column, content on the right.
export const Section = ({ id, title, children }) => (
  <section id={id} aria-labelledby={`${id}-heading`} className="border-t border-line">
    <div className="container-page grid gap-8 py-20 sm:py-28 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-14">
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
