import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, m, useScroll, useSpring } from 'motion/react';
import { navLinks, profile } from '../../data/profile';
import { EASE } from '../../lib/motion';
import { scrollToTarget } from '../../lib/smoothScroll';
import { Roll } from '../common/Roll';
import { useScrollSpy } from '../../lib/useScrollSpy';

const sectionIds = navLinks.map((link) => link.href.slice(1));

// On the home page a section link glides there in place.
// Anywhere else it routes back to "/" first and ScrollToTop takes over.
// `instant` jumps instead of gliding (used by the mobile menu, whose sheet hides the jump).
const SectionLink = ({ href, onHome, onClick, instant = false, ...props }) => {
  if (!onHome) return <Link to={`/${href}`} onClick={onClick} {...props} />;

  const glide = (e) => {
    e.preventDefault();
    scrollToTarget(document.querySelector(href), { immediate: instant });
    onClick?.(e);
  };
  return <a href={href} onClick={glide} {...props} />;
};

const MenuIcon = ({ open }) => (
  <span aria-hidden="true" className="relative block h-3 w-[18px]">
    <m.span
      className="absolute left-0 top-0 h-[1.5px] w-full rounded-full bg-current"
      animate={open ? { top: '50%', rotate: 45, y: '-50%' } : { top: '0%', rotate: 0, y: '0%' }}
      transition={{ duration: 0.35, ease: EASE }}
    />
    <m.span
      className="absolute bottom-0 left-0 h-[1.5px] w-full rounded-full bg-current"
      animate={open ? { bottom: '50%', rotate: -45, y: '50%' } : { bottom: '0%', rotate: 0, y: '0%' }}
      transition={{ duration: 0.35, ease: EASE }}
    />
  </span>
);

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const active = useScrollSpy(sectionIds, { enabled: onHome, scope: '[data-page="/"]' });

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 30, restDelta: 0.001 });

  // Reading scrollY is cheap (no layout), so this stays a plain listener.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);
  const navigate = useNavigate();

  // Already on the home page: glide back to the top (and drop any #section from the URL).
  // On other pages the link routes home and the page transition starts it at the top.
  const goHome = (e) => {
    close();
    if (!onHome) return;
    e.preventDefault();
    if (window.location.hash) navigate('/', { replace: true });
    scrollToTarget(0);
  };

  return (
    <header
      className={`site-header sticky top-0 z-40 border-b transition-[background-color,border-color] duration-300 ${
        scrolled || open ? 'border-line bg-paper/95 lg:bg-paper/85 lg:backdrop-blur-md' : 'border-transparent bg-paper'
      }`}
    >
      <div className="container-page flex h-16 items-center justify-between">
        <Link
          to="/"
          onClick={goHome}
          className="font-serif text-lg font-semibold tracking-tight text-ink transition-colors duration-200 hover:text-accent"
        >
          Naresh Chaudhary
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          <ul className="flex items-center gap-7 text-[15px]">
            {navLinks.map((link) => {
              const isActive = active === link.href.slice(1);
              return (
                <li key={link.href}>
                  <SectionLink
                    href={link.href}
                    onHome={onHome}
                    aria-current={isActive ? 'true' : undefined}
                    className={`relative py-1 transition-colors duration-200 hover:text-ink ${
                      isActive ? 'text-ink' : 'text-ink-muted'
                    }`}
                  >
                    <Roll text={link.name} />
                    {isActive && (
                      <m.span
                        layoutId="nav-active"
                        className="absolute inset-x-0 -bottom-0.5 h-px bg-ink"
                        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      />
                    )}
                  </SectionLink>
                </li>
              );
            })}
          </ul>
          <Link
            to="/resume"
            aria-current={pathname === '/resume' ? 'page' : undefined}
            className={`btn px-3.5 py-1.5 text-sm ${pathname === '/resume' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Roll text="Resume" />
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="icon-btn h-10 w-10 lg:hidden"
        >
          <MenuIcon open={open} />
        </button>
      </div>

      <m.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="absolute inset-x-0 -bottom-px h-[2px] origin-left bg-accent"
      />

      {/* Mobile menu: a full-screen sheet that wipes down from under the header.
          No height: 'auto' animation, so the page behind never jumps or re-measures. */}
      <AnimatePresence>
        {open && (
          <m.nav
            key="mobile-nav"
            id="mobile-nav"
            aria-label="Main"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto overscroll-contain border-t border-line bg-paper lg:hidden"
          >
            <m.ul
              className="container-page flex min-h-full flex-col py-6"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } } }}
            >
              {navLinks.map((link, i) => (
                <m.li
                  key={link.href}
                  className="overflow-hidden border-b border-line"
                  variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}
                >
                  <SectionLink
                    href={link.href}
                    onHome={onHome}
                    onClick={close}
                    instant
                    className="flex items-baseline justify-between py-4 font-serif text-3xl text-ink transition-colors active:text-accent"
                  >
                    {link.name}
                    <span className="font-mono text-xs text-ink-muted">{String(i + 1).padStart(2, '0')}</span>
                  </SectionLink>
                </m.li>
              ))}
              <m.li
                variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}
                className="mt-auto flex flex-wrap gap-3 pt-10"
              >
                <Link to="/resume" onClick={close} className="btn btn-secondary flex-1">
                  View resume
                </Link>
                <a href={profile.resumeUrl} download={profile.resumeFileName} className="btn btn-primary flex-1">
                  Download PDF
                </a>
              </m.li>
              <m.li
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.6 } } }}
                className="pt-5 text-sm text-ink-muted"
              >
                <a className="link" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
              </m.li>
            </m.ul>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
