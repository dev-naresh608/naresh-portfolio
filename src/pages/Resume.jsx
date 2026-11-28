import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { m, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { EASE, enterWhen, revealFrom } from '../lib/motion';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { useIntroDone } from '../lib/intro';
import { useParallax } from '../lib/useParallax';
import { scrollToTarget } from '../lib/smoothScroll';
import { Stagger, StaggerItem } from '../components/common/Reveal';
import { SplitText } from '../components/common/SplitText';
import { ScrubText } from '../components/common/ScrubText';
import { Magnetic } from '../components/common/Magnetic';
import { Roll } from '../components/common/Roll';
import { resume } from '../data/resume';
import { profile } from '../data/profile';
import { certifications } from '../data/education';
import { displayUrl } from '../config/site.config';
import { GithubIcon, GlobeIcon, LinkedinIcon, MailIcon, MapPinIcon, PhoneIcon } from '../components/common/Icons';

const INDEX = [
  { id: 'profile', label: 'Profile' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
];

const num = (i) => String(i + 1).padStart(2, '0');

// Small mono label with a short rule that draws in before it.
const SectionLabel = ({ index, children }) => (
  <m.p
    {...revealFrom('left', 0, 40)}
    className="flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent"
  >
    <m.span
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
      className="block h-px w-8 origin-left bg-accent"
    />
    <span className="text-ink-muted">{num(index)}</span>
    {children}
  </m.p>
);

const Bullets = ({ items }) => (
  <Stagger as="ul" stagger={0.07} delay={0.2} className="space-y-2 text-[15px] leading-relaxed text-ink-soft">
    {items.map((item) => (
      <StaggerItem as="li" key={item} className="flex gap-3">
        <span aria-hidden="true" className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 bg-accent" />
        <span>{item}</span>
      </StaggerItem>
    ))}
  </Stagger>
);

const Chip = ({ children }) => (
  <StaggerItem as="span" className="border border-line bg-paper px-2 py-0.5 font-mono text-[11px] text-ink">
    {children}
  </StaggerItem>
);

const ExternalLink = ({ href, className = '', children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
    {children}
  </a>
);

const squareButton =
  'btn rounded-none px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider';

const DownloadButton = ({ className = '' }) => (
  <Magnetic className={`inline-block ${className}`}>
    <a href={profile.resumeUrl} download={profile.resumeFileName} className={`${squareButton} btn-primary w-full`}>
      <Roll text="Download PDF" />
    </a>
  </Magnetic>
);

const PortfolioButton = ({ label = 'Portfolio' }) => (
  <Magnetic>
    <Link to="/" className={`${squareButton} btn-secondary bg-paper-deep`}>
      <Roll text={label} />
    </Link>
  </Magnetic>
);

// Project card: slides in from alternating sides, with a big outlined number drifting behind it.
const ProjectCard = ({ project, index }) => {
  const ref = useRef(null);
  const numberY = useParallax(ref, 70, -70);

  return (
    <m.article
      ref={ref}
      {...revealFrom(index % 2 === 0 ? 'left' : 'right', 0, 80)}
      className="lift relative space-y-4 overflow-hidden border border-ink bg-white/60 p-6 sm:p-8"
    >
      <m.span
        aria-hidden="true"
        style={{ y: numberY }}
        className="pointer-events-none absolute -right-2 -top-6 select-none font-serif text-[8rem] font-semibold leading-none text-transparent [-webkit-text-stroke:1px_rgba(27,26,23,0.08)] sm:text-[11rem]"
      >
        {num(index)}
      </m.span>

      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex items-center gap-2.5">
          <span className="bg-ink px-2 py-0.5 font-mono text-[11px] font-bold text-paper">{num(index)}</span>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
            {project.resumeTitle}
          </span>
        </div>
        <div className="flex flex-wrap gap-4 font-mono text-xs font-semibold text-ink">
          {project.links.live && (
            <ExternalLink href={project.links.live} className="link">
              Live
            </ExternalLink>
          )}
          {project.links.caseStudy && (
            <Link to={project.links.caseStudy} className="link">
              Case study
            </Link>
          )}
          {project.links.code && (
            <ExternalLink href={project.links.code} className="link">
              GitHub
            </ExternalLink>
          )}
        </div>
      </div>
      <h3 className="relative font-serif text-3xl font-semibold tracking-tight text-ink">{project.name}</h3>
      <div className="relative">
        <Bullets items={project.points} />
      </div>
      <Stagger stagger={0.03} delay={0.3} className="relative flex flex-wrap gap-1.5 border-t border-line pt-4">
        {project.stack.map((tech) => (
          <Chip key={tech}>{tech}</Chip>
        ))}
      </Stagger>
    </m.article>
  );
};

export const Resume = () => {
  useDocumentTitle('Resume | Naresh Chaudhary');
  const play = useIntroDone();
  const reduce = useReducedMotion();
  const [active, setActive] = useState('profile');
  const roles = resume.experience.flatMap((job) => job.roles.map((role) => ({ ...role, job })));

  // Header parallax: the name drifts up and fades, the big "Resume" behind it sinks slower.
  const headerRef = useRef(null);
  const { scrollYProgress: headerProgress } = useScroll({ target: headerRef, offset: ['start start', 'end start'] });
  const nameY = useTransform(headerProgress, [0, 1], reduce ? [0, 0] : [0, -90]);
  const nameOpacity = useTransform(headerProgress, [0, 0.9], reduce ? [1, 1] : [1, 0.25]);
  const ghostY = useTransform(headerProgress, [0, 1], reduce ? [0, 0] : [0, 140]);
  const boxY = useTransform(headerProgress, [0, 1], reduce ? [0, 0] : [0, -40]);

  // Reading progress for the sidebar.
  const bodyRef = useRef(null);
  const { scrollYProgress: bodyProgress } = useScroll({ target: bodyRef, offset: ['start 40%', 'end end'] });
  const progress = useSpring(bodyProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const percent = useTransform(bodyProgress, (v) => `${Math.round(v * 100)}%`);

  // Highlight the last section whose top has scrolled past the navbar.
  useEffect(() => {
    const onScroll = () => {
      let current = INDEX[0].id;
      INDEX.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      });
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActive(atBottom ? INDEX[INDEX.length - 1].id : current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpTo = (id) => {
    setActive(id);
    scrollToTarget(document.getElementById(id));
  };

  const contactRows = [
    { icon: PhoneIcon, label: resume.phone, href: `tel:${resume.phone.replace(/\s/g, '')}` },
    { icon: MailIcon, label: resume.email, href: `mailto:${resume.email}` },
    { icon: LinkedinIcon, label: displayUrl(profile.linkedin), href: profile.linkedin, external: true },
    { icon: GithubIcon, label: displayUrl(profile.github), href: profile.github, external: true },
    { icon: GlobeIcon, label: displayUrl(resume.links[2].href), href: resume.links[2].href, external: true },
    { icon: MapPinIcon, label: resume.location },
  ];

  return (
    <div className="container-page py-10 sm:py-14">
      {/* Header */}
      <header ref={headerRef} className="relative isolate pb-10">
        <m.span
          aria-hidden="true"
          style={{ y: ghostY }}
          className="pointer-events-none absolute -top-4 right-0 -z-10 hidden select-none font-serif text-[13rem] font-semibold leading-none tracking-[-0.04em] text-transparent [-webkit-text-stroke:1px_rgba(27,26,23,0.07)] lg:block"
        >
          Resume
        </m.span>

        <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
          <m.p
            {...enterWhen(play, 0.05)}
            className="flex items-center gap-2.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-ink"
          >
            <span aria-hidden="true" className="inline-block h-2.5 w-2.5 bg-accent" />
            Resume 2026
          </m.p>
          <m.div {...enterWhen(play, 0.15)} className="flex flex-wrap items-center gap-3">
            <PortfolioButton />
            <DownloadButton />
          </m.div>
        </div>
        <m.div
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={play ? { scaleX: 1 } : undefined}
          transition={{ duration: 1.2, ease: EASE, delay: 0.1 }}
          className="mb-8 h-px origin-left bg-line"
        />

        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <m.div style={{ y: nameY, opacity: nameOpacity }}>
            <SplitText
              as="h1"
              onMount
              play={play}
              delay={0.2}
              stagger={0.1}
              text={resume.name}
              className="font-serif text-[clamp(3rem,7.5vw,6rem)] font-bold leading-[0.98] tracking-[-0.03em] text-ink"
            />
            <m.p
              {...enterWhen(play, 0.55)}
              className="mt-4 font-mono text-sm font-semibold uppercase tracking-[0.14em] text-ink-soft sm:text-base"
            >
              {resume.headline}
            </m.p>
          </m.div>

          <m.div style={{ y: boxY }}>
            <m.ul
              initial={{ opacity: 0, x: 60 }}
              animate={play ? { opacity: 1, x: 0 } : undefined}
              transition={{ duration: 1, ease: EASE, delay: 0.35 }}
              className="space-y-2 border border-line bg-paper-deep/70 p-4 font-mono text-xs text-ink backdrop-blur-sm"
            >
              {contactRows.map(({ icon: Icon, label, href, external }, i) => (
                <m.li
                  key={label}
                  initial={{ opacity: 0, x: 16 }}
                  animate={play ? { opacity: 1, x: 0 } : undefined}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.55 + i * 0.06 }}
                  className="flex items-center gap-2.5"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                  {href ? (
                    <a
                      href={href}
                      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="truncate transition-colors hover:text-accent"
                    >
                      {label}
                    </a>
                  ) : (
                    <span>{label}</span>
                  )}
                </m.li>
              ))}
            </m.ul>
          </m.div>
        </div>

        <m.div
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={play ? { scaleX: 1 } : undefined}
          transition={{ duration: 1.4, ease: EASE, delay: 0.45 }}
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-ink"
        />
      </header>

      <div ref={bodyRef} className="mt-10 grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)]">
        {/* Sticky index with reading progress */}
        <m.aside
          initial={{ opacity: 0, x: -40 }}
          animate={play ? { opacity: 1, x: 0 } : undefined}
          transition={{ duration: 1, ease: EASE, delay: 0.6 }}
          className="hidden self-start lg:sticky lg:top-24 lg:block"
        >
          <div className="mb-2 flex items-baseline justify-between border-b border-line pb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            <span>Resume index</span>
            <m.span className="tabular-nums text-ink">{percent}</m.span>
          </div>
          <div aria-hidden="true" className="mb-3 h-0.5 bg-line">
            <m.div style={{ scaleX: progress }} className="h-full origin-left bg-accent" />
          </div>
          <nav aria-label="Resume sections">
            <ul className="space-y-0.5 font-mono text-xs">
              {INDEX.map((item, i) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => jumpTo(item.id)}
                    aria-current={active === item.id ? 'true' : undefined}
                    className={`relative isolate flex w-full cursor-pointer gap-2 px-2.5 py-1.5 text-left uppercase tracking-wide transition-colors duration-200 ${
                      active === item.id ? 'font-semibold text-ink' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {active === item.id && (
                      <m.span
                        layoutId="resume-index"
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 border-l-2 border-accent bg-paper-deep"
                        transition={{ type: 'spring', stiffness: 420, damping: 38 }}
                      />
                    )}
                    <span className="text-ink-muted">{num(i)}</span>
                    <Roll text={item.label} />
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-6 border-t border-line pt-6">
            <DownloadButton className="w-full" />
          </div>
        </m.aside>

        <div className="min-w-0 space-y-16">
          {/* Profile */}
          <section id="profile" className="space-y-5 border-b border-line pb-14">
            <SectionLabel index={0}>Profile</SectionLabel>
            <SplitText as="h2" text="Professional Summary" className="font-serif text-3xl font-semibold text-ink" />
            <m.div {...revealFrom('up', 0.1, 40)} className="border border-line bg-paper-deep/50 p-5 sm:p-6">
              <ScrubText text={resume.summary} className="text-[15px] leading-relaxed text-ink sm:text-[17px]" />
            </m.div>
          </section>

          {/* Experience */}
          <section id="experience" className="space-y-6 border-b border-line pb-14">
            <SectionLabel index={1}>Experience</SectionLabel>
            {roles.map((role, i) => (
              <m.article
                {...revealFrom('right', 0, 80)}
                key={role.title}
                className={`lift border p-6 ${i === 0 ? 'border-ink bg-white/60' : 'border-line bg-paper-deep/40'}`}
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                  <span className="font-mono text-xs font-bold text-ink-soft">{role.period}</span>
                  <span className="border border-line bg-paper px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    {i === 0 ? 'Current' : 'Internship'}
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-ink">{role.title}</h3>
                <p className="mb-4 mt-0.5 font-mono text-sm font-semibold text-ink-soft">
                  {role.job.company}
                  <span className="font-normal text-ink-muted">
                    {' '}
                    &middot; {role.job.location} &middot; {role.job.workplace}
                  </span>
                </p>
                <Bullets items={role.points} />
                {role.link && (
                  <p className="mt-4 text-[15px] text-ink-soft">
                    {role.link.label}{' '}
                    <ExternalLink href={role.link.href} className="link text-ink">
                      {displayUrl(role.link.href)}
                    </ExternalLink>
                  </p>
                )}
              </m.article>
            ))}
          </section>

          {/* Projects */}
          <section id="projects" className="space-y-6 border-b border-line pb-14">
            <SectionLabel index={2}>Projects</SectionLabel>
            {resume.projects.map((project, i) => (
              <ProjectCard key={project.slug} project={project} index={i} />
            ))}
          </section>

          {/* Skills */}
          <section id="skills" className="space-y-5 border-b border-line pb-14">
            <SectionLabel index={3}>Technical Skills</SectionLabel>
            <div className="grid gap-4 sm:grid-cols-2">
              {resume.skills.map((group, i) => (
                <m.div
                  {...revealFrom(i % 2 === 0 ? 'left' : 'right', 0, 60)}
                  key={group.label}
                  className="lift space-y-3 border border-line bg-paper-deep/50 p-4"
                >
                  <p className="border-b border-line pb-1.5 font-mono text-xs font-bold uppercase tracking-wide text-ink">
                    {group.label}
                  </p>
                  <Stagger stagger={0.025} delay={0.2} className="flex flex-wrap gap-1.5">
                    {group.items.split(', ').map((item) => (
                      <Chip key={item}>{item}</Chip>
                    ))}
                  </Stagger>
                </m.div>
              ))}
            </div>
          </section>

          {/* Education and certifications */}
          <section id="education" className="grid gap-8 md:grid-cols-2">
            <div className="space-y-4">
              <SectionLabel index={4}>Education</SectionLabel>
              <m.div {...revealFrom('left', 0.05, 70)} className="lift space-y-2 border border-ink bg-white/60 p-5">
                <div className="flex justify-between border-b border-line pb-2 font-mono text-[11px] text-ink-muted">
                  <span>B.E. IT</span>
                  <span>{resume.education.period}</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-ink">
                  Bachelor of Engineering in Information Technology
                </h3>
                <p className="font-mono text-sm font-semibold text-ink-soft">{resume.education.institution}</p>
                <p className="pt-1 font-mono text-xs text-ink-muted">
                  CGPA <span className="font-semibold text-ink">7.7/10</span>
                </p>
              </m.div>
            </div>

            <div className="space-y-4">
              <m.p
                {...revealFrom('right', 0, 40)}
                className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent"
              >
                Certifications
              </m.p>
              <ul className="space-y-3">
                {certifications.map((item, i) => (
                  <m.li
                    {...revealFrom('right', 0.08 * i, 70)}
                    key={item.title}
                    className="lift space-y-1 border border-line bg-paper-deep/50 p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p className="text-[15px] font-semibold text-ink">{item.title}</p>
                      <p className="font-mono text-[11px] text-ink-muted">{item.date}</p>
                    </div>
                    <p className="text-sm text-ink-soft">{item.detail}</p>
                  </m.li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>

      {/* Closing bar */}
      <m.footer
        {...revealFrom('up', 0, 60)}
        className="mt-20 flex flex-col items-center justify-between gap-6 border border-ink bg-paper-deep/70 p-6 sm:flex-row sm:p-8"
      >
        <div className="space-y-1 text-center sm:text-left">
          <p className="font-serif text-2xl font-bold text-ink">{resume.name}</p>
          <p className="font-mono text-xs text-ink-muted">
            {resume.headline} &middot; {resume.location}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <PortfolioButton label="Back to portfolio" />
          <DownloadButton />
        </div>
      </m.footer>
    </div>
  );
};
