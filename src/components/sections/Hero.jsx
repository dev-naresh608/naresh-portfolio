import { useRef } from 'react';
import { m, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { useLiteMotion } from '../../lib/useLiteMotion';
import { profile } from '../../data/profile';
import { EASE, enterWhen } from '../../lib/motion';
import { useIntroDone } from '../../lib/intro';
import { LocalTime } from '../common/LocalTime';
import { MailIcon } from '../common/Icons';
import { Magnetic } from '../common/Magnetic';
import { SocialIcons } from '../common/SocialIcons';
import { SplitText } from '../common/SplitText';
import { Roll } from '../common/Roll';

const facts = [
  { label: 'Currently', value: 'Frontend Developer, Aavishkruti Solutions' },
  { label: 'Based in', value: 'Ahmedabad, Gujarat, India' },
  { label: 'Studied', value: 'B.E. Information Technology, VGEC' },
  { label: 'Local time', value: <LocalTime /> },
];

export const Hero = () => {
  const ref = useRef(null);
  const lite = useLiteMotion();
  const play = useIntroDone();

  // Scrolling away: the headline drifts up faster than the page and fades.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const headlineY = useTransform(scrollYProgress, [0, 1], lite ? [0, 0] : [0, -160]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.85], lite ? [1, 1] : [1, 0.1]);
  const topY = useTransform(scrollYProgress, [0, 1], lite ? [0, 0] : [0, -80]);

  // A soft warm light that follows the mouse around the hero.
  const glowX = useMotionValue(900);
  const glowY = useMotionValue(220);
  const gx = useSpring(glowX, { stiffness: 50, damping: 18 });
  const gy = useSpring(glowY, { stiffness: 50, damping: 18 });

  const onPointerMove = (e) => {
    if (lite || e.pointerType !== 'mouse' || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    glowX.set(e.clientX - box.left);
    glowY.set(e.clientY - box.top);
  };

  return (
    <section ref={ref} onPointerMove={onPointerMove} aria-labelledby="intro-heading" className="relative isolate overflow-hidden">
      <m.div
        aria-hidden="true"
        style={{ x: gx, y: gy }}
        className="pointer-events-none absolute left-0 top-0 -z-10 -ml-[24rem] -mt-[24rem] h-[48rem] w-[48rem] rounded-full bg-[radial-gradient(circle,rgba(160,64,31,0.14)_0%,rgba(160,64,31,0.05)_35%,transparent_65%)]"
      />

      <div className="container-page pb-20 pt-12 sm:pb-24 sm:pt-20 lg:pt-24">
        <m.div style={{ y: topY }}>
          <m.div {...enterWhen(play, 0)} className="flex items-center gap-4">
            {/* Monogram avatar in the site's colours (no photo). */}
            <m.div
              aria-hidden="true"
              initial={{ clipPath: 'circle(0% at 50% 50%)', scale: 1.35 }}
              animate={play ? { clipPath: 'circle(50% at 50% 50%)', scale: 1 } : undefined}
              transition={{ duration: 1.1, ease: EASE, delay: 0.1 }}
              className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink ring-1 ring-line"
            >
              <span className="absolute inset-0 bg-[radial-gradient(circle_at_28%_24%,rgba(226,135,95,0.6),transparent_62%)]" />
              <span className="absolute bottom-2.5 right-2.5 h-1.5 w-1.5 rounded-full bg-accent-bright" />
              <span className="relative font-serif text-lg font-semibold tracking-tight text-paper">NC</span>
            </m.div>
            <div>
              <h1 id="intro-heading" className="font-medium text-ink">
                Naresh Chaudhary
              </h1>
              <p className="text-sm text-ink-muted">Software Developer, Ahmedabad</p>
            </div>
          </m.div>
        </m.div>

        <m.div style={{ y: headlineY, opacity: headlineOpacity }}>
          <p className="mt-12 max-w-[20ch] text-balance font-serif text-[clamp(2.5rem,6.4vw,5rem)] font-semibold leading-[1.04] tracking-[-0.02em] text-ink sm:mt-16 lg:max-w-none">
            <SplitText onMount play={play} text="Building the app is the easy part." delay={0.15} />{' '}
            <SplitText
              onMount
              play={play}
              text="I work on what happens after real users arrive."
              delay={0.45}
              className="text-ink-muted lg:block"
            />
          </p>
        </m.div>

        <m.p {...enterWhen(play, 0.9)} className="mt-10 max-w-[36rem] text-[17px] leading-relaxed text-ink-soft sm:text-lg">
          I&apos;m a Frontend Developer at Aavishkruti Solutions and I build full stack systems on the side, with React,
          TypeScript, Node.js, PostgreSQL and MongoDB.
        </m.p>

        <m.div {...enterWhen(play, 1.0)} className="mt-9 flex flex-wrap items-center gap-3">
          <Magnetic>
            <a href={`mailto:${profile.email}`} className="btn btn-primary">
              <MailIcon className="h-4 w-4" />
              <Roll text="Email me" />
            </a>
          </Magnetic>
          <Magnetic>
            <a href={profile.resumeUrl} download={profile.resumeFileName} className="btn btn-secondary">
              <Roll text="Download resume" />
            </a>
          </Magnetic>
          <SocialIcons magnetic />
        </m.div>

        <m.dl
          {...enterWhen(play, 1.15)}
          className="mt-16 grid grid-cols-2 gap-x-8 gap-y-7 border-t border-line pt-8 sm:mt-20 lg:grid-cols-4"
        >
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-ink-muted">{fact.label}</dt>
              <dd className="mt-1 text-[15px] leading-snug text-ink">{fact.value}</dd>
            </div>
          ))}
        </m.dl>
      </div>
    </section>
  );
};
