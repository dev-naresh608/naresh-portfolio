import { Link } from 'react-router-dom';
import { m } from 'motion/react';
import { enter } from '../lib/motion';
import { useDocumentTitle } from '../lib/useDocumentTitle';

export const NotFound = () => {
  useDocumentTitle('Page not found | Naresh Chaudhary');

  return (
    <div className="container-page py-28 sm:py-36">
      <m.p {...enter(0)} className="font-mono text-sm text-ink-muted">
        404
      </m.p>
      <m.h1 {...enter(0.08)} className="mt-3 font-serif text-5xl font-semibold tracking-tight text-ink sm:text-6xl">
        Page not found
      </m.h1>
      <m.p {...enter(0.16)} className="mt-5 max-w-[32rem] text-[17px] leading-relaxed text-ink-soft">
        There&apos;s nothing at this address. It may have moved, or the link might have a typo.
      </m.p>
      <m.div {...enter(0.24)}>
        <Link to="/" className="btn btn-primary mt-9">
          Go to the homepage
        </Link>
      </m.div>
    </div>
  );
};
