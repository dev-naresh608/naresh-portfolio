import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { THEMES, requestTheme, useTheme, useThemeTransition } from '../../lib/theme';
import { playClick, setMuted, useMuted } from '../../lib/sfx';

// A tiny picture of each UI: its background, one card in its style, two text
// lines and an accent button. Inline styles so it always shows the target look,
// whatever style is active right now.
const THUMBS = {
  classic: {
    bg: '#F6F4EF',
    card: { background: '#EFEBE3', border: '1px solid #DCD6CA', borderRadius: 4 },
    line: '#1B1A17',
    accent: '#A0401F',
  },
  glass: {
    bg: 'linear-gradient(135deg,#c4b5fd,#f9a8d4 55%,#99f6e4)',
    card: { background: 'rgba(255,255,255,0.45)', border: '1px solid rgba(255,255,255,0.85)', borderRadius: 7 },
    line: '#1e1b4b',
    accent: '#7c3aed',
  },
  water: {
    bg: 'linear-gradient(180deg,#0b5a7e,#031d2e)',
    card: { background: 'rgba(110,200,255,0.18)', border: '1px solid rgba(150,215,255,0.55)', borderRadius: 8 },
    line: '#e3f6ff',
    accent: '#3fd0e8',
    bubbles: true,
  },
  neu: {
    bg: '#e4e8ee',
    card: { background: '#e4e8ee', borderRadius: 8, boxShadow: '3px 3px 6px #c3c9d3, -3px -3px 6px #ffffff' },
    line: '#2a3342',
    accent: '#4f6bed',
  },
  brutal: {
    bg: '#fff7e0',
    card: { background: '#ffffff', border: '2px solid #111', borderRadius: 0, boxShadow: '3px 3px 0 #111' },
    line: '#111111',
    accent: '#ff4f1f',
  },
  aurora: {
    bg: 'radial-gradient(70% 40% at 40% 6%,rgba(127,224,180,0.85),transparent 75%),linear-gradient(180deg,#0b1322,#07090d)',
    card: { background: '#0d1117', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 4 },
    line: '#e6eaef',
    accent: '#7fe0b4',
  },
};

const Thumb = ({ id, size }) => {
  const t = THUMBS[id];
  return (
    <span
      aria-hidden="true"
      className="relative block overflow-hidden rounded-full"
      style={{ width: size, height: size, background: t.bg }}
    >
      {t.bubbles && (
        <>
          <span className="absolute left-[22%] top-[18%] h-1.5 w-1.5 rounded-full border border-white/60" />
          <span className="absolute right-[24%] top-[30%] h-1 w-1 rounded-full border border-white/60" />
        </>
      )}
      <span className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2" style={{ width: '58%', height: '44%', ...t.card }}>
        <span className="absolute left-[14%] top-[22%] block h-[12%] w-[60%] rounded-full" style={{ background: t.line, opacity: 0.85 }} />
        <span className="absolute left-[14%] top-[46%] block h-[9%] w-[42%] rounded-full" style={{ background: t.line, opacity: 0.45 }} />
        <span className="absolute bottom-[16%] left-[14%] block h-[16%] w-[34%] rounded-[2px]" style={{ background: t.accent }} />
      </span>
    </span>
  );
};

// Speaker icon for the sound toggle (click sounds and style switch sounds).
const SoundIcon = ({ off }) => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M11 5 6 9H3v6h3l5 4V5z" />
    {off ? <path d="m22 9-6 6M16 9l6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
  </svg>
);

// Positions on a half circle that opens to the left of the button:
// from the top, round through the left, to the bottom.
const ANGLES = [-72, -43, -14, 14, 43, 72];

const useArcSize = () => {
  const measure = () => {
    const h = window.innerHeight;
    const w = window.innerWidth;
    const radius = Math.max(108, Math.min(172, (h / 2 - 74) / Math.sin((72 * Math.PI) / 180), w - 140));
    return { radius, bubble: radius < 140 ? 50 : 60 };
  };
  const [size, setSize] = useState(() => (typeof window === 'undefined' ? { radius: 172, bubble: 60 } : measure()));
  useEffect(() => {
    const onResize = () => setSize(measure());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
};

export const ThemeDock = () => {
  const theme = useTheme();
  const muted = useMuted();
  const busy = Boolean(useThemeTransition());
  const [open, setOpen] = useState(false);
  const closeTimer = useRef(null);
  const ref = useRef(null);
  const triggerRef = useRef(null);
  const { radius, bubble } = useArcSize();
  const current = THEMES.find((t) => t.id === theme) ?? THEMES[0];
  const discRadius = radius + bubble / 2 + 34;

  const show = useCallback(() => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  }, []);

  const hideSoon = useCallback(() => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 260);
  }, []);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Turning sound back on answers with the current style's click sound.
  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    if (!next) playClick(theme, true);
  };

  const pick = (id, e) => {
    const box = e.currentTarget.getBoundingClientRect();
    setOpen(false);
    requestTheme(id, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };

  return (
    // Zero-size anchor at the centre of the button, on the right edge, half way down.
    <>
    <div
      ref={ref}
      className="fixed right-[calc(1rem+28px)] top-1/2 z-[55] h-0 w-0"
      onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && hideSoon()}
    >
      <AnimatePresence>
        {open && (
          <m.div
            key="arc"
            id="style-arc"
            className="absolute left-0 top-0"
            initial="closed"
            animate="open"
            exit="closed"
          >
            {/* The half circle itself. */}
            <m.div
              aria-hidden="true"
              variants={{
                closed: { scale: 0.2, opacity: 0, transition: { duration: 0.25, ease: 'easeIn' } },
                open: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 220, damping: 24 } },
              }}
              className="surface absolute rounded-full border border-line bg-card shadow-[var(--card-shadow)]"
              style={{
                width: discRadius * 2,
                height: discRadius * 2,
                left: -discRadius,
                top: -discRadius,
                clipPath: 'inset(0 50% 0 0)',
                borderRadius: '9999px',
              }}
            />

            <m.p
              variants={{ closed: { opacity: 0 }, open: { opacity: 1, transition: { delay: 0.2 } } }}
              className="pointer-events-none absolute -translate-y-1/2 whitespace-nowrap text-right text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted"
              style={{ right: radius * 0.42, top: 0 }}
            >
              UI style
            </m.p>

            <m.button
              type="button"
              onClick={toggleSound}
              aria-pressed={!muted}
              aria-label={muted ? 'Turn sounds on' : 'Turn sounds off'}
              variants={{ closed: { opacity: 0 }, open: { opacity: 1, transition: { delay: 0.25 } } }}
              className="absolute flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-paper/70 px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted transition-colors hover:text-ink"
              style={{ right: radius * 0.42, top: 14 }}
            >
              <SoundIcon off={muted} />
              {muted ? 'Off' : 'On'}
            </m.button>

            {THEMES.map((t, i) => {
              const angle = (ANGLES[i] * Math.PI) / 180;
              const x = -radius * Math.cos(angle);
              const y = radius * Math.sin(angle);
              const active = t.id === theme;
              return (
                <m.button
                  key={t.id}
                  type="button"
                  onClick={(e) => pick(t.id, e)}
                  disabled={busy}
                  aria-pressed={active}
                  aria-label={`${t.name} style${active ? ' (current)' : ''}`}
                  variants={{
                    closed: { x: 0, y: 0, scale: 0.3, opacity: 0, transition: { duration: 0.2 } },
                    open: {
                      x,
                      y,
                      scale: 1,
                      opacity: 1,
                      transition: { type: 'spring', stiffness: 260, damping: 20, delay: 0.04 + i * 0.045 },
                    },
                  }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="group absolute flex cursor-pointer flex-col items-center gap-1 disabled:cursor-wait"
                  style={{ left: -bubble / 2, top: -bubble / 2, width: bubble }}
                >
                  <span
                    className={`block rounded-full p-[3px] transition-shadow duration-300 ${
                      active ? 'bg-accent shadow-[0_0_0_3px_var(--color-paper)]' : 'bg-line group-hover:bg-ink-muted'
                    }`}
                  >
                    <Thumb id={t.id} size={bubble - 6} />
                  </span>
                  <span
                    className={`whitespace-nowrap rounded-full px-1.5 text-[11px] font-semibold leading-4 ${
                      active ? 'text-accent' : 'text-ink'
                    }`}
                  >
                    {t.name}
                  </span>
                </m.button>
              );
            })}
          </m.div>
        )}
      </AnimatePresence>

      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? setOpen(false) : show())}
        aria-expanded={open}
        aria-controls="style-arc"
        aria-label={`UI style: ${current.name}. Show styles`}
        className="surface group absolute left-[-28px] top-[-28px] flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-line bg-card shadow-[var(--card-shadow)] transition-transform duration-300 hover:scale-105"
        style={{ borderRadius: '9999px' }}
      >
        <m.span
          key={current.id}
          initial={{ rotate: -120, scale: 0.5 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 16 }}
          className="block"
        >
          <Thumb id={current.id} size={40} />
        </m.span>
        <span className="pointer-events-none absolute -bottom-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
          Style
        </span>
      </button>
    </div>

    {/* Always-visible sound switch under the style button, so a visitor can
        go silent without opening the style picker. */}
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={!muted}
      aria-label={muted ? 'Turn sounds on' : 'Turn sounds off'}
      title={muted ? 'Sound off' : 'Sound on'}
      className={`surface fixed right-[calc(1rem+12px)] top-[calc(50%+58px)] z-[55] flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line bg-card text-ink-muted shadow-[var(--card-shadow)] transition-[opacity,color,scale] duration-300 hover:scale-105 hover:text-ink ${
        open ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ borderRadius: '9999px' }}
    >
      <SoundIcon off={muted} />
    </button>
    </>
  );
};
