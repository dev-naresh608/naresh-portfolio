import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { useLiteMotion } from '../../lib/useLiteMotion';

// The Aurora sky: a starfield and the northern lights.
//
// Stars are drawn once per resize. The lights are drawn at a quarter of the
// screen resolution and scaled up by the browser, which softens them the way
// a camera does, and keeps each frame cheap (a few hundred 1px columns).
//
// Each curtain is a wavy lower edge (the fold) with rays rising from it:
// a sharp, bright green edge at the bottom, fading up into green, then a
// faint violet and red at the top, as in real photographs. Brightness runs
// along the curtain in slow pulses, and fine rays drift sideways.

const STEP = 4; // screen px per drawn column (the canvas is 72vh tall, see themes.css)

// Smooth 1D value noise, 0..1.
const makeNoise = (seed) => {
  const values = Array.from({ length: 256 }, (_, i) => {
    const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return v - Math.floor(v);
  });
  return (x) => {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    const a = values[i & 255];
    const b = values[(i + 1) & 255];
    return a + (b - a) * u;
  };
};

const smoothstep = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// The colour of one ray from its top (y = 0) to just below its lower edge.
const makeRamp = () => {
  const c = document.createElement('canvas');
  c.width = 1;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, 'rgba(150, 255, 200, 0)');
  g.addColorStop(0.07, 'rgba(176, 255, 210, 0.95)');
  g.addColorStop(0.15, 'rgba(92, 232, 162, 0.82)');
  g.addColorStop(0.38, 'rgba(58, 196, 138, 0.38)');
  g.addColorStop(0.66, 'rgba(112, 108, 196, 0.15)');
  g.addColorStop(0.86, 'rgba(186, 78, 136, 0.07)');
  g.addColorStop(1, 'rgba(186, 78, 136, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1, 256);
  return c;
};

// base: height of the lower edge (share of the canvas), amp: how far the fold
// swings, height: ray length, freq: fold size, speed: fold drift, ray/raySpeed:
// fine ray detail and drift, bright: overall strength.
const CURTAINS = [
  { base: 0.44, amp: 0.1, height: 0.55, freq: 0.0032, speed: 0.016, ray: 0.085, raySpeed: 0.11, bright: 0.8, seed: 1 },
  { base: 0.31, amp: 0.08, height: 0.42, freq: 0.0048, speed: -0.012, ray: 0.12, raySpeed: -0.08, bright: 0.45, seed: 7 },
  { base: 0.37, amp: 0.07, height: 0.34, freq: 0.0062, speed: 0.02, ray: 0.15, raySpeed: 0.15, bright: 0.3, seed: 13 },
].map((c) => ({ ...c, fold: makeNoise(c.seed), gaps: makeNoise(c.seed + 50), rays: makeNoise(c.seed + 100), tall: makeNoise(c.seed + 150) }));

const drawStars = (canvas) => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // Seeded, so the sky does not reshuffle on every resize.
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const count = Math.round((w * h) / 2100);
  const tints = ['255, 255, 255', '214, 226, 255', '255, 236, 214'];
  for (let i = 0; i < count; i += 1) {
    const x = random() * w;
    // A little denser towards the top, where the sky is darkest.
    const y = random() ** 1.25 * h;
    const r = 0.3 + random() ** 7 * 1.3;
    const a = 0.2 + random() ** 2 * 0.65;
    ctx.fillStyle = `rgba(${tints[Math.floor(random() * tints.length)]}, ${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
};

// A handful of brighter stars that twinkle (CSS), placed once.
const TWINKLES = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37 + 9) % 97,
  top: (i * 23 + 5) % 62,
  d: 3.5 + ((i * 7) % 6),
  delay: -((i * 1.7) % 7),
}));

export const AuroraSky = () => {
  const starsRef = useRef(null);
  const lightsRef = useRef(null);
  const reduce = useReducedMotion();
  const lite = useLiteMotion();

  useEffect(() => {
    const stars = starsRef.current;
    const lights = lightsRef.current;
    if (!stars || !lights) return undefined;
    const ctx = lights.getContext('2d');
    if (!ctx) return undefined;

    const ramp = makeRamp();
    const step = lite ? STEP + 1 : STEP;
    let W = 0;
    let H = 0;
    let vw = 0;

    const resize = () => {
      drawStars(stars);
      vw = lights.clientWidth;
      W = Math.ceil(vw / step);
      H = Math.ceil(lights.clientHeight / step);
      lights.width = W;
      lights.height = H;
    };

    const draw = (t) => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const c of CURTAINS) {
        for (let col = 0; col < W; col += 1) {
          const X = col * step;
          // Each ray ends at its own height, so the lower edge is ragged
          // like the real thing rather than one clean line.
          const ragged = 0.035 * (c.rays(X * c.ray * 0.6 + 33 + t * c.raySpeed * 0.5) - 0.5);
          const edge = H * (c.base + c.amp * (c.fold(X * c.freq + t * c.speed) - 0.5) * 2 + 0.018 * Math.sin(X * 0.012 + t * 0.45 + c.seed) + ragged);
          const presence = smoothstep(0.3, 0.74, c.gaps(X * c.freq * 0.7 - t * c.speed * 1.3));
          const rays = 0.5 + 0.5 * c.rays(X * c.ray + t * c.raySpeed);
          const pulse = 0.82 + 0.18 * Math.sin(X * 0.018 - t * 1.4 + c.seed);
          const strength = c.bright * presence * rays * pulse;
          if (strength < 0.02) continue;
          const len = H * c.height * (0.6 + 0.6 * c.tall(X * 0.004 + t * 0.01));
          ctx.globalAlpha = Math.min(1, strength);
          ctx.drawImage(ramp, 0, 0, 1, 256, col, edge - len, 1, len + H * 0.03);
        }
      }
      ctx.globalAlpha = 1;
    };

    // While reading further down, the sky calms down so text stays easy to read.
    let lastOpacity = -1;
    const fade = () => {
      const o = 1 - Math.min(0.5, (window.scrollY / Math.max(1, window.innerHeight)) * 0.5);
      if (Math.abs(o - lastOpacity) > 0.01) {
        lights.style.opacity = o.toFixed(2);
        lastOpacity = o;
      }
    };

    resize();
    fade();

    if (reduce) {
      draw(40);
      const onResize = () => {
        resize();
        draw(40);
      };
      window.addEventListener('resize', onResize);
      window.addEventListener('scroll', fade, { passive: true });
      return () => {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('scroll', fade);
      };
    }

    const frameGap = 1000 / (lite ? 20 : 30);
    const t0 = performance.now() - 40000;
    let last = 0;
    let raf = 0;
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (now - last < frameGap) return;
      last = now;
      fade();
      draw((now - t0) / 1000);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start());

    start();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reduce, lite]);

  return (
    <>
      <canvas ref={starsRef} className="sky-stars" />
      {TWINKLES.map((s, i) => (
        <span
          key={i}
          className="twinkle"
          style={{ left: `${s.left}%`, top: `${s.top}%`, '--d': `${s.d}s`, '--delay': `${s.delay}s` }}
        />
      ))}
      <canvas ref={lightsRef} className="sky-lights" />
      <span className="meteor" />
      <span className="meteor late" />
    </>
  );
};
