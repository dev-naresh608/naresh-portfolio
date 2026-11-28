import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, m } from 'motion/react';
import { EXIT_EFFECTS, THEMES, applyTheme, finishThemeTransition, useThemeTransition } from '../../lib/theme';
import { CURTAIN_EASE, EASE } from '../../lib/motion';
import { Wave } from '../common/Wave';
import { GlassShatter, WaterLeak } from './ThemeExitEffects';
import { scrollToTarget } from '../../lib/smoothScroll';

// Full-screen effect played when the UI style changes. Each style has its own:
// the overlay covers the screen ("cover"), the new style is applied underneath,
// then the overlay leaves ("reveal").

const radiusFrom = (x, y) =>
  Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 40;

const Label = ({ name, dark }) => (
  <m.p
    variants={{
      cover: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE, delay: 0.25 } },
      reveal: { opacity: 0, y: -12, transition: { duration: 0.3 } },
    }}
    initial={{ opacity: 0, y: 14 }}
    className={`pointer-events-none absolute inset-0 flex items-center justify-center font-serif text-[clamp(3rem,10vw,8rem)] font-semibold tracking-[-0.03em] ${
      dark ? 'text-[#1b1a17]' : 'text-white'
    }`}
  >
    {name}
  </m.p>
);

const Overlay = ({ to, x, y, onCovered, onDone }) => {
  const [phase, setPhase] = useState('cover');
  const theme = THEMES.find((t) => t.id === to);

  const done = (definition) => {
    if (definition === 'cover') {
      applyTheme(to);
      onCovered();
      setPhase('reveal');
    } else if (definition === 'reveal') {
      onDone();
    }
  };

  const common = {
    initial: 'start',
    animate: phase,
    onAnimationComplete: done,
    className: 'fixed inset-0 z-[62]',
    'aria-hidden': true,
  };

  if (to === 'water') {
    // Water rises from the bottom with a moving wavy surface, then drains away.
    return (
      <m.div
        {...common}
        variants={{
          start: { y: '108%' },
          cover: { y: '0%', transition: { duration: 1.05, ease: [0.65, 0, 0.35, 1] } },
          reveal: { y: '108%', transition: { duration: 1.1, ease: [0.65, 0, 0.35, 1], delay: 0.1 } },
        }}
        style={{ background: 'linear-gradient(180deg,#2fb8d6 0%,#0a5a80 28%,#04304a 70%,#021826 100%)' }}
      >
        <div className="absolute -top-[70px] left-0 h-[72px] w-full overflow-hidden">
          <Wave className="wave-layer slow opacity-60" fill="#8beaf7" />
          <Wave className="wave-layer" fill="#2fb8d6" />
        </div>
        {[12, 28, 44, 61, 77, 90].map((left, i) => (
          <span
            key={left}
            className="bubble absolute bottom-0 rounded-full border border-white/50 bg-white/15"
            style={{ left: `${left}%`, width: 8 + (i % 3) * 6, height: 8 + (i % 3) * 6, animation: `bd-rise ${2.4 + i * 0.3}s linear infinite`, '--sway': `${i % 2 ? 12 : -12}px` }}
          />
        ))}
        <Label name={theme.name} />
      </m.div>
    );
  }

  if (to === 'glass') {
    // A frosted pane sweeps across.
    return (
      <m.div
        {...common}
        variants={{
          start: { x: '105%' },
          cover: { x: '0%', transition: { duration: 0.85, ease: CURTAIN_EASE } },
          reveal: { x: '-105%', transition: { duration: 0.85, ease: CURTAIN_EASE, delay: 0.1 } },
        }}
        style={{
          background: 'linear-gradient(120deg, rgba(255,255,255,0.55), rgba(221,214,254,0.6), rgba(204,251,241,0.55))',
          backdropFilter: 'blur(28px) saturate(170%)',
          WebkitBackdropFilter: 'blur(28px) saturate(170%)',
          borderLeft: '1px solid rgba(255,255,255,0.8)',
        }}
      >
        <Label name={theme.name} dark />
      </m.div>
    );
  }

  if (to === 'brutal') {
    // Three hard blocks slam down, then drop out.
    const colors = ['#111111', '#FF4F1F', '#FFE14D'];
    return (
      <div className="fixed inset-0 z-[62] flex" aria-hidden="true">
        {colors.map((color, i) => (
          <m.div
            key={color}
            initial="start"
            animate={phase}
            onAnimationComplete={i === colors.length - 1 ? done : undefined}
            variants={{
              start: { y: '-101%' },
              cover: { y: '0%', transition: { duration: 0.45, ease: [0.7, 0, 0.84, 0], delay: i * 0.09 } },
              reveal: { y: '101%', transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.15 + i * 0.07 } },
            }}
            className="h-full flex-1"
            style={{ background: color }}
          />
        ))}
        <m.p
          initial={{ opacity: 0 }}
          animate={phase === 'cover' ? { opacity: 1, transition: { delay: 0.45 } } : { opacity: 0, transition: { duration: 0.15 } }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-[clamp(3rem,10vw,8rem)] font-bold uppercase text-white mix-blend-difference"
        >
          {theme.name}
        </m.p>
      </div>
    );
  }

  if (to === 'aurora') {
    // Night sweeps in from the left and leaves to the right.
    return (
      <m.div
        {...common}
        variants={{
          start: { clipPath: 'inset(0 100% 0 0)' },
          cover: { clipPath: 'inset(0 0% 0 0)', transition: { duration: 0.8, ease: CURTAIN_EASE } },
          reveal: { clipPath: 'inset(0 0 0 100%)', transition: { duration: 0.8, ease: CURTAIN_EASE, delay: 0.1 } },
        }}
        style={{
          background:
            'radial-gradient(120% 55% at 50% -8%, rgba(127,224,180,0.32), transparent 62%), linear-gradient(180deg, #0b1322, #05070b)',
        }}
      >
        <Label name={theme.name} />
      </m.div>
    );
  }

  // Classic and Soft: a circle grows from the button that was clicked.
  const soft = to === 'neu';
  const r = radiusFrom(x, y);
  return (
    <m.div
      {...common}
      variants={{
        start: { clipPath: `circle(0px at ${x}px ${y}px)` },
        cover: { clipPath: `circle(${r}px at ${x}px ${y}px)`, transition: { duration: 0.75, ease: CURTAIN_EASE } },
        reveal: { opacity: 0, transition: { duration: 0.55, ease: 'easeOut', delay: 0.1 } },
      }}
      style={{
        background: soft ? '#e4e8ee' : '#1b1a17',
        boxShadow: soft ? 'inset 18px 18px 40px #c3c9d3, inset -18px -18px 40px #ffffff' : undefined,
      }}
    >
      <Label name={theme.name} dark={soft} />
    </m.div>
  );
};

// Leaving Glass or Water first plays that style's exit effect (experimental),
// which hands over to the new style's own effect part way through.
const EXITS = { glass: GlassShatter, water: WaterLeak };

const Switch = ({ from, to, x, y }) => {
  const Exit = EXIT_EFFECTS ? EXITS[from] : null;
  const [incoming, setIncoming] = useState(!Exit);
  const [exitDone, setExitDone] = useState(!Exit);
  const [incomingDone, setIncomingDone] = useState(false);

  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Every style change starts the visitor again from the top of the home page.
  const goHome = useCallback(() => {
    if (pathname !== '/') navigate('/');
    else if (window.location.hash) navigate('/', { replace: true });
    scrollToTarget(0, { immediate: true });
  }, [navigate, pathname]);

  const startIncoming = useCallback(() => setIncoming(true), []);
  const endExit = useCallback(() => setExitDone(true), []);
  const endIncoming = useCallback(() => setIncomingDone(true), []);

  useEffect(() => {
    if (exitDone && incomingDone) finishThemeTransition();
  }, [exitDone, incomingDone]);

  return (
    <>
      {incoming && <Overlay to={to} x={x} y={y} onCovered={goHome} onDone={endIncoming} />}
      {Exit && !exitDone && <Exit x={x} y={y} onHandoff={startIncoming} onDone={endExit} />}
    </>
  );
};

export const ThemeTransition = () => {
  const pending = useThemeTransition();
  return <AnimatePresence>{pending && <Switch key={pending.id} {...pending} />}</AnimatePresence>;
};
