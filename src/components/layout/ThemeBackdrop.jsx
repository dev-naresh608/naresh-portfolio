import { useEffect, useRef } from 'react';
import { useTheme } from '../../lib/theme';
import { FishSchools } from './FishSchools';
import { WaterTouch } from './WaterTouch';
import { AuroraSky } from './AuroraSky';

// Fixed, animated background for the styles that need one. Styles live in
// themes.css (.bd-*); everything moves with CSS transforms on the GPU.

// Deterministic "random" bubbles so the layout is stable between renders.
const BUBBLES = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 57 + 11) % 100,
  size: 5 + ((i * 7) % 13),
  duration: 11 + ((i * 5) % 12),
  delay: -((i * 1.9) % 16),
  sway: (i % 2 ? 1 : -1) * (10 + ((i * 3) % 22)),
}));

// Glass: colour blobs and floating glass objects. With a mouse, the objects
// shift against the pointer, nearer ones more (--depth in themes.css), so the
// scene has depth behind the panes.
const GlassBackdrop = () => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!el || !fine || still) return undefined;

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    const tick = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      el.style.setProperty('--mx', x.toFixed(3));
      el.style.setProperty('--my', y.toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      tx = -(e.clientX / window.innerWidth - 0.5) * 2;
      ty = -(e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="theme-backdrop bd-glass">
      <span className="bd-blob b1" />
      <span className="bd-blob b2" />
      <span className="bd-blob b3" />
      <span className="bd-blob b4" />
      <span className="glass-obj glass-ring" />
      <span className="glass-obj glass-sphere s1" />
      <span className="glass-obj glass-sphere s2" />
      <span className="glass-obj glass-sphere s3" />
      <span className="glass-obj glass-capsule" />
    </div>
  );
};

export const ThemeBackdrop = () => {
  const theme = useTheme();

  if (theme === 'glass') return <GlassBackdrop />;

  if (theme === 'water') {
    return (
      <>
      <WaterTouch />
      <div aria-hidden="true" className="theme-backdrop bd-water">
        <span className="rays" />
        <span className="caustics" />
        <span className="caustics two" />
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            className="bubble"
            style={{
              left: `${b.left}%`,
              width: b.size,
              height: b.size,
              '--d': `${b.duration}s`,
              '--delay': `${b.delay}s`,
              '--sway': `${b.sway}px`,
            }}
          />
        ))}
        <FishSchools />
      </div>
      </>
    );
  }

  if (theme === 'aurora') {
    return (
      <div aria-hidden="true" className="theme-backdrop bd-aurora">
        <AuroraSky />
      </div>
    );
  }

  return null;
};
