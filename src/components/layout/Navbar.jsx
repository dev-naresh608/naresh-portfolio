import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, m, useScroll, useSpring } from 'motion/react';
import { navLinks, profile } from '../../data/profile';
import { EASE } from '../../lib/motion';
import { scrollToTarget } from '../../lib/smoothScroll';
import { Roll } from '../common/Roll';

const sectionIds = navLinks.map((link) => link.href.slice(1));

// On the home page a section link glides there in place.
// Anywhere else it routes back to "/" first and ScrollToTop takes over.
const SectionLink = ({ href, onHome, onClick, ...props }) => {
  if (!onHome) return <Link to={`/${href}`} onClick={onClick} {...props} />;

  const glide = (e) => {
    e.preventDefault();
    scrollToTarget(document.querySelector(href));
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
  const [current, setCurrent] = useState(null);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const active = onHome ? current : null;

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);

      let id = null;
      sectionIds.forEach((sectionId) => {
        const el = document.getElementById(sectionId);
        if (el && el.getBoundingClientRect().top <= 120) id = sectionId;
      });
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setCurrent(atBottom && id ? sectionIds[sectionIds.length - 1] : id);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color] duration-300 ${
        scrolled || open ? 'border-line bg-paper/85 backdrop-blur-md' : 'border-transparent bg-paper'
      }`}
    >
      <div className="container-page flex h-16 items-center justify-between">
        <Link
          to="/"
          onClick={close}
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

      <AnimatePresence initial={false}>
        {open && (
          <m.nav
            key="mobile-nav"
            id="mobile-nav"
            aria-label="Main"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden border-t border-line lg:hidden"
          >
            <m.ul
              className="container-page py-4"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } } }}
            >
              {navLinks.map((link) => (
                <m.li
                  key={link.href}
                  variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } } }}
                >
                  <SectionLink
                    href={link.href}
                    onHome={onHome}
                    onClick={close}
                    className="block py-2.5 font-serif text-2xl text-ink transition-colors hover:text-accent"
                  >
                    {link.name}
                  </SectionLink>
                </m.li>
              ))}
              <m.li
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.4 } } }}
                className="mt-3 flex flex-wrap gap-3 border-t border-line pb-2 pt-5"
              >
                <Link to="/resume" onClick={close} className="btn btn-secondary text-sm">
                  View resume
                </Link>
                <a href={profile.resumeUrl} download={profile.resumeFileName} className="btn btn-primary text-sm">
                  Download PDF
                </a>
              </m.li>
            </m.ul>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
