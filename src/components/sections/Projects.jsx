import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { m, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { projects } from '../../data/projects';
import { revealFrom } from '../../lib/motion';
import { useMediaQuery } from '../../lib/useMediaQuery';
import { useParallax } from '../../lib/useParallax';
import { GithubIcon, GlobeIcon } from '../common/Icons';
import { Magnetic } from '../common/Magnetic';
import { SplitText } from '../common/SplitText';
import { Roll } from '../common/Roll';

const ProjectLinks = ({ name, links }) => (
  <div className="flex flex-wrap gap-2.5">
    {links.live && (
      <Magnetic>
        <a
          href={links.live}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${name} live site`}
          className="btn btn-light px-4 py-2 text-sm"
        >
          <GlobeIcon className="h-4 w-4" />
          <Roll text="Live site" />
        </a>
      </Magnetic>
    )}
    {links.caseStudy && (
      <Magnetic>
        <Link to={links.caseStudy} aria-label={`${name} case study`} className="btn btn-light px-4 py-2 text-sm">
          <Roll text="Read the case study" />
        </Link>
      </Magnetic>
    )}
    {links.code && (
      <Magnetic>
        <a
          href={links.code}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${name} source code`}
          className="btn btn-ghost px-4 py-2 text-sm"
        >
          <GithubIcon className="h-4 w-4" />
          <Roll text="Source code" />
        </a>
      </Magnetic>
    )}
  </div>
);

// Cards stick near the top on large screens; each one slides over the last,
// and the ones underneath shrink back a little.
// Clicking anywhere on a card opens its main link. The cursor says what will happen.
const primaryAction = ({ caseStudy, live, code }) => {
  if (caseStudy) return { href: caseStudy, internal: true, label: 'Read' };
  if (live) return { href: live, label: 'Visit' };
  return { href: code, label: 'Code' };
};

const ProjectCard = ({ project, index, total, listProgress, stack }) => {
  const ref = useRef(null);
  const navigate = useNavigate();
  const primary = primaryAction(project.links);

  const onCardClick = (e) => {
    if (e.target.closest('a, button')) return;
    if (primary.internal) navigate(primary.href);
    else window.open(primary.href, '_blank', 'noopener,noreferrer');
  };
  const numberY = useParallax(ref, 90, -90);
  const reduce = useReducedMotion();
  const shrinkTo = 1 - (total - 1 - index) * 0.045;
  const scale = useTransform(listProgress, [index / total, 1], stack && !reduce ? [1, shrinkTo] : [1, 1]);
  const number = String(index + 1).padStart(2, '0');

  // Spotlight position, written straight to CSS variables (no re-render).
  const onPointerMove = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - box.top}px`);
  };

  return (
    <div
      ref={ref}
      className="lg:sticky"
      style={stack ? { top: `calc(6.5rem + ${index * 1.75}rem)` } : undefined}
    >
      <m.article
        {...revealFrom('up', 0, 90)}
        style={{ scale }}
        onPointerMove={onPointerMove}
        onClick={onCardClick}
        data-cursor-label={primary.label}
        className="group relative origin-top cursor-pointer overflow-hidden rounded-2xl border border-night-line bg-[#22211D] p-7 shadow-[0_-24px_60px_-30px_rgba(0,0,0,0.6)] sm:p-10 lg:p-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(560px circle at var(--mx, 50%) var(--my, 50%), rgba(226,135,95,0.14), transparent 45%)',
          }}
        />
        <m.span
          aria-hidden="true"
          style={{ y: numberY }}
          className="pointer-events-none absolute -right-3 -top-8 select-none font-serif text-[9rem] font-semibold leading-none text-transparent [-webkit-text-stroke:1px_rgba(246,244,239,0.1)] sm:text-[13rem]"
        >
          {number}
        </m.span>

        <div className="relative grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <m.div {...revealFrom('left', 0.1, 50)}>
            <p className="font-mono text-sm text-night-muted">
              {number} / {String(total).padStart(2, '0')}
            </p>
            <h3 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-paper transition-colors duration-500 group-hover:text-accent-bright sm:text-5xl">
              {project.name}
            </h3>
            <p className="mt-3 text-night-muted">{project.kind}</p>
            <div className="mt-8">
              <ProjectLinks name={project.name} links={project.links} />
            </div>
          </m.div>

          <m.div {...revealFrom('right', 0.18, 50)}>
            <p className="text-lg leading-relaxed text-night-soft">{project.summary}</p>
            <ul className="mt-6 space-y-3 text-[15px] leading-relaxed text-night-soft/85">
              {project.points.map((point) => (
                <li key={point} className="flex gap-3.5">
                  <span aria-hidden="true" className="mt-[0.6rem] h-1 w-1 shrink-0 rounded-full bg-accent-bright" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <ul className="mt-7 flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-night-line px-2.5 py-0.5 font-mono text-[12px] text-night-muted transition-colors duration-300 group-hover:border-night-muted/40 group-hover:text-night-soft"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </m.div>
        </div>
      </m.article>
    </div>
  );
};

export const Projects = () => {
  const sectionRef = useRef(null);
  const listRef = useRef(null);
  const reduce = useReducedMotion();
  const stack = useMediaQuery('(min-width: 1024px)');

  // The dark panel starts as an inset rounded card and grows to full width.
  const { scrollYProgress: enterProgress } = useScroll({ target: sectionRef, offset: ['start end', 'start 20%'] });
  const panelScale = useTransform(enterProgress, [0, 1], reduce ? [1, 1] : [0.9, 1]);
  const panelRadius = useTransform(enterProgress, [0, 1], reduce ? [0, 0] : [56, 0]);

  const { scrollYProgress: listProgress } = useScroll({ target: listRef, offset: ['start start', 'end end'] });

  return (
    <section ref={sectionRef} id="projects" aria-labelledby="projects-heading">
      <m.div
        style={{ scale: panelScale, borderRadius: panelRadius }}
        className="tone-dark origin-top overflow-clip bg-ink text-paper"
      >
        <div className="container-page py-24 sm:py-32">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <SplitText
              as="h2"
              id="projects-heading"
              text="Selected projects"
              className="font-serif text-5xl font-semibold tracking-[-0.02em] text-paper sm:text-7xl"
            />
            <m.p {...revealFrom('right', 0.2)} className="max-w-xs text-[15px] leading-relaxed text-night-muted">
              The three I&apos;d point you to first. The source code for each one is on GitHub.
            </m.p>
          </div>

          <div ref={listRef} className="mt-16 space-y-6 sm:mt-20 lg:space-y-10">
            {projects.map((project, i) => (
              <ProjectCard
                key={project.slug}
                project={project}
                index={i}
                total={projects.length}
                listProgress={listProgress}
                stack={stack}
              />
            ))}
          </div>
        </div>
      </m.div>
    </section>
  );
};
