import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { m } from 'motion/react';
import { SocialIcons } from '../common/SocialIcons';
import { profile } from '../../data/profile';
import { scrollToTarget } from '../../lib/smoothScroll';
import { EASE } from '../../lib/motion';
import { useParallax } from '../../lib/useParallax';

const NAME = 'Naresh Chaudhary';

const letter = {
  hidden: { y: '108%' },
  show: { y: '0%', transition: { duration: 1.1, ease: EASE } },
};

export const Footer = () => {
  const year = new Date().getFullYear();
  const markRef = useRef(null);
  // The big name also drifts up and across into place as the page bottoms out.
  const markY = useParallax(markRef, 90, 0, { offset: ['start end', 'end 90%'] });
  const markX = useParallax(markRef, '-3%', '0%', { offset: ['start end', 'end 90%'], rest: '0%' });

  return (
    <footer className="overflow-hidden border-t border-line">
      <div className="container-page flex flex-col gap-8 pb-10 pt-16 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-ink-muted">Software developer in Ahmedabad, India.</p>
          <a className="link mt-2 inline-block font-serif text-2xl text-ink" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
        </div>
        <SocialIcons magnetic />
      </div>

      {/* The big name rises letter by letter when the bottom of the page comes into view. */}
      <div ref={markRef} className="container-page">
        <m.div style={{ y: markY, x: markX }}>
        <m.p
          aria-hidden="true"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '0px 0px -5% 0px' }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035 } } }}
          className="select-none whitespace-nowrap font-serif text-[clamp(2.4rem,10.6vw,8.4rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-ink"
        >
          {[...NAME].map((char, i) => (
            <span key={`${char}-${i}`} className="-mb-[0.22em] inline-block overflow-hidden pb-[0.22em] align-top">
              <m.span variants={letter} className="inline-block">
                {char === ' ' ? ' ' : char}
              </m.span>
            </span>
          ))}
        </m.p>
        </m.div>
      </div>

      <div className="mt-6 border-t border-line">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} Naresh Chaudhary. Built with React, Vite and Tailwind CSS.{' '}
            <Link to="/resume" className="link">
              Resume
            </Link>
          </p>
          <button type="button" className="link cursor-pointer self-start sm:self-auto" onClick={() => scrollToTarget(0)}>
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
};
