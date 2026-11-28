// EXPERIMENTAL (see EXIT_EFFECTS in lib/theme.js).
// Effects that play when LEAVING a style, before the new style's own effect:
//   Glass: impact, cracks race out, the pane bursts into tumbling shards and grit.
//   Water: the surface is struck, droplets splash out, drops slide down, it drains.
// Each one calls onHandoff when the new style's effect should start, and
// onDone when it has finished and can be removed. Sounds come from lib/sfx.js.
import { useEffect, useState } from 'react';
import { m } from 'motion/react';
import { Wave } from '../common/Wave';
import { playGlassCrack, playGlassShatter, playWaterDrain, playWaterSplash } from '../../lib/sfx';

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const lite = () => window.matchMedia('(hover: none), (pointer: coarse)').matches;

/* ================================= GLASS ================================= */

// Radial fracture around the impact: wedges cut by three uneven rings, so
// pieces near the impact are small and the outer ones are large.
const buildFracture = (ox, oy, w, h) => {
  const n = lite() ? 9 : 14;
  const step = (Math.PI * 2) / n;
  const angles = Array.from({ length: n }, (_, i) => i * step + rand(-0.32, 0.32) * step);
  const base = Math.min(w, h);
  const far = Math.hypot(w, h) * 1.25;
  const ringAt = (lo, hi) =>
    angles.map((a) => {
      const r = base * rand(lo, hi);
      return [ox + Math.cos(a) * r, oy + Math.sin(a) * r];
    });
  const r1 = ringAt(0.05, 0.09);
  const r2 = ringAt(0.17, 0.26);
  const r3 = ringAt(0.36, 0.5);
  const edge = angles.map((a) => [ox + Math.cos(a) * far, oy + Math.sin(a) * far]);

  const polys = [];
  for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n;
    polys.push({ ring: 0, pts: [[ox, oy], r1[i], r1[j]] });
    polys.push({ ring: 1, pts: [r1[i], r2[i], r2[j], r1[j]] });
    // Split the middle band once more along its diagonal: smaller, sharper pieces.
    polys.push({ ring: 2, pts: [r2[i], r3[i], r3[j]] });
    polys.push({ ring: 2, pts: [r2[i], r3[j], r2[j]] });
    polys.push({ ring: 3, pts: [r3[i], edge[i], edge[j], r3[j]] });
  }

  const M = 24; // keep pieces just inside the screen bounds
  const shards = polys.map((poly) => {
    const pts = poly.pts.map(([x, y]) => [Math.min(Math.max(x, -M), w + M), Math.min(Math.max(y, -M), h + M)]);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    const width = Math.max(...xs) - left || 1;
    const height = Math.max(...ys) - top || 1;
    const cx = xs.reduce((a, b) => a + b, 0) / xs.length;
    const cy = ys.reduce((a, b) => a + b, 0) / ys.length;
    const dx = cx - ox;
    const dy = cy - oy;
    const dist = Math.hypot(dx, dy) || 1;
    const push = 1 - Math.min(dist / base, 1); // pieces near the impact fly harder
    return {
      left,
      top,
      width,
      height,
      points: pts.map(([x, y]) => `${(x - left).toFixed(1)},${(y - top).toFixed(1)}`).join(' '),
      origin: `${(cx - left).toFixed(1)}px ${(cy - top).toFixed(1)}px`,
      fly: { x: (dx / dist) * rand(40, 140) * (1 + push * 2), z: rand(40, 220) * (0.4 + push) },
      fall: h * rand(0.85, 1.4) + top * 0.2,
      rx: rand(-80, 80),
      ry: rand(-80, 80),
      rz: rand(-50, 50),
      delay: poly.ring * 0.045 + rand(0, 0.1),
      duration: rand(1.0, 1.35),
      shine: rand(0.25, 0.55),
    };
  });

  // Crack lines: zig-zag radials, ring cracks and a few short branches.
  const zig = (a, b) => {
    const parts = 4;
    const out = [a];
    for (let k = 1; k < parts; k += 1) {
      const t = k / parts;
      out.push([a[0] + (b[0] - a[0]) * t + rand(-7, 7), a[1] + (b[1] - a[1]) * t + rand(-7, 7)]);
    }
    out.push(b);
    return out;
  };
  const radials = angles.map((_, i) => [...zig([ox, oy], r1[i]), ...zig(r1[i], r2[i]).slice(1), ...zig(r2[i], r3[i]).slice(1), ...zig(r3[i], edge[i]).slice(1)]);
  const rings = [r1, r2, r3].map((ring) => [...ring, ring[0]]);
  const branches = Array.from({ length: n }, (_, i) => {
    const [sx, sy] = r2[i];
    const a = angles[i] + pick([-1, 1]) * rand(0.5, 1.1);
    const len = base * rand(0.05, 0.12);
    return zig([sx, sy], [sx + Math.cos(a) * len, sy + Math.sin(a) * len]);
  });
  const toPath = (pts) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`;

  // Fine grit thrown out of the impact.
  const grit = Array.from({ length: lite() ? 26 : 60 }, () => {
    const a = rand(0, Math.PI * 2);
    const speed = rand(120, 520);
    const size = rand(4, 16);
    return {
      size,
      clip: pick([
        'polygon(0 0, 100% 30%, 40% 100%)',
        'polygon(20% 0, 100% 60%, 0 100%)',
        'polygon(0 20%, 80% 0, 100% 100%, 10% 80%)',
      ]),
      x: [0, Math.cos(a) * speed * 0.55, Math.cos(a) * speed],
      y: [0, Math.sin(a) * speed * 0.55 - rand(40, 120), Math.sin(a) * speed + h * rand(0.6, 1)],
      rotate: rand(-540, 540),
      duration: rand(0.9, 1.4),
      delay: rand(0, 0.08),
    };
  });

  return { shards, cracks: { radials: radials.map(toPath), rings: rings.map(toPath), branches: branches.map(toPath) }, grit };
};

const CRACK_TIME = 600; // ms the cracks spread before the pane gives way

export const GlassShatter = ({ x, y, onHandoff, onDone }) => {
  const [{ shards, cracks, grit }] = useState(() => buildFracture(x, y, window.innerWidth, window.innerHeight));
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    playGlassCrack();
    const t1 = setTimeout(() => {
      playGlassShatter();
      setBroken(true);
      onHandoff();
    }, CRACK_TIME);
    const t2 = setTimeout(onDone, CRACK_TIME + 1750);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onHandoff, onDone]);

  const crackStroke = { fill: 'none', stroke: 'rgba(255,255,255,0.95)', strokeLinejoin: 'round', strokeLinecap: 'round' };

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[63]" style={{ perspective: '1100px' }}>
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="shard-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
            <stop offset="35%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="65%" stopColor="rgba(196,205,255,0.22)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.45)" />
          </linearGradient>
        </defs>
      </svg>

      {/* Before it breaks: the screen as one frosted pane that shudders on impact. */}
      {!broken && (
        <m.div
          className="absolute inset-0"
          initial={{ opacity: 0, x: 0 }}
          animate={{ opacity: 1, x: [0, -7, 6, -4, 3, 0] }}
          transition={{ opacity: { duration: 0.08 }, x: { duration: 0.32, ease: 'easeOut' } }}
        >
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.3), rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.2))',
              backdropFilter: 'blur(2.5px) saturate(120%)',
              WebkitBackdropFilter: 'blur(2.5px) saturate(120%)',
            }}
          />
          <svg className="absolute inset-0 h-full w-full" style={{ filter: 'drop-shadow(0 0 1.2px rgba(20,20,60,0.7))' }}>
            {cracks.radials.map((d, i) => (
              <m.path key={`r${i}`} d={d} {...crackStroke} strokeWidth={1.6} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.32, ease: [0.2, 0.9, 0.3, 1], delay: i * 0.008 }} />
            ))}
            {cracks.rings.map((d, i) => (
              <m.path key={`g${i}`} d={d} {...crackStroke} strokeWidth={1.1} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.28, ease: 'easeOut', delay: 0.12 + i * 0.09 }} />
            ))}
            {cracks.branches.map((d, i) => (
              <m.path key={`b${i}`} d={d} {...crackStroke} strokeWidth={0.9} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.18, delay: 0.3 + i * 0.012 }} />
            ))}
          </svg>
        </m.div>
      )}

      {/* The break: every shard tumbles in 3D, flies out from the impact, then falls. */}
      {broken &&
        shards.map((s, i) => (
          <m.div
            key={i}
            className="absolute"
            style={{ left: s.left, top: s.top, width: s.width, height: s.height, transformOrigin: s.origin, transformStyle: 'preserve-3d' }}
            initial={{ x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotate: 0, opacity: 1 }}
            animate={{
              x: [0, s.fly.x * 0.5, s.fly.x],
              y: [0, -s.fly.z * 0.15, s.fall],
              z: [0, s.fly.z, s.fly.z * 0.6],
              rotateX: s.rx,
              rotateY: s.ry,
              rotate: s.rz,
              opacity: [1, 1, 0],
            }}
            transition={{
              default: { duration: s.duration, ease: [0.45, 0, 0.85, 0.5], delay: s.delay },
              x: { duration: s.duration, times: [0, 0.25, 1], ease: 'easeOut', delay: s.delay },
              y: { duration: s.duration, times: [0, 0.18, 1], ease: [0.5, 0, 0.9, 0.4], delay: s.delay },
              z: { duration: s.duration, times: [0, 0.3, 1], delay: s.delay },
              opacity: { duration: s.duration, times: [0, 0.78, 1], delay: s.delay },
            }}
          >
            <svg width={s.width} height={s.height} className="block overflow-visible">
              <polygon points={s.points} fill="url(#shard-fill)" stroke={`rgba(255,255,255,${s.shine + 0.3})`} strokeWidth="1.2" strokeLinejoin="round" />
              <polygon points={s.points} fill="none" stroke="rgba(40,40,90,0.35)" strokeWidth="0.6" transform="translate(1.2 1.2)" />
            </svg>
          </m.div>
        ))}

      {/* Grit: small sharp pieces sprayed out of the impact. */}
      {broken &&
        grit.map((g, i) => (
          <m.span
            key={`grit${i}`}
            className="absolute block"
            style={{
              left: x - g.size / 2,
              top: y - g.size / 2,
              width: g.size,
              height: g.size,
              clipPath: g.clip,
              background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(200,210,255,0.45))',
            }}
            initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
            animate={{ x: g.x, y: g.y, rotate: g.rotate, opacity: [1, 1, 0] }}
            transition={{
              default: { duration: g.duration, ease: 'easeOut', delay: g.delay },
              y: { duration: g.duration, times: [0, 0.3, 1], ease: [0.3, 0, 0.9, 0.5], delay: g.delay },
              opacity: { duration: g.duration, times: [0, 0.8, 1], delay: g.delay },
            }}
          />
        ))}

      {/* Flash at the point of impact. */}
      <m.span
        className="absolute block h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ left: x, top: y, background: 'radial-gradient(circle, rgba(255,255,255,0.95), rgba(255,255,255,0.35) 30%, transparent 65%)' }}
        initial={{ scale: 0.15, opacity: 1 }}
        animate={{ scale: 1.5, opacity: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      />
      {broken && (
        <m.span
          className="absolute block h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: x, top: y, background: 'radial-gradient(circle, rgba(255,255,255,0.8), transparent 60%)' }}
          initial={{ scale: 0.3, opacity: 0.9 }}
          animate={{ scale: 2.2, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      )}
    </div>
  );
};

/* ================================= WATER ================================= */

// A water drop: clear centre, bright rim, a highlight and a darker underside.
const DROP_STYLE = {
  background:
    'radial-gradient(circle at 34% 28%, rgba(255,255,255,0.95) 0 9%, rgba(255,255,255,0) 18%), radial-gradient(circle at 50% 55%, rgba(190,245,255,0.18), rgba(63,208,232,0.28) 60%, rgba(8,70,105,0.6) 100%)',
  boxShadow: 'inset 0 -2px 4px rgba(2,30,50,0.45), inset 0 1px 2px rgba(255,255,255,0.55), 0 2px 6px rgba(0,20,40,0.35)',
  border: '1px solid rgba(200,245,255,0.55)',
};

const buildWater = (ox, oy, w, h) => {
  const few = lite();
  const splash = Array.from({ length: few ? 22 : 46 }, () => {
    const a = rand(-Math.PI, 0) + rand(-0.4, 0.4); // mostly upwards, like a splash
    const speed = rand(140, 520);
    const size = rand(5, 22);
    const peakX = Math.cos(a) * speed;
    const peakY = Math.sin(a) * speed * rand(0.6, 1);
    return {
      size,
      stretch: rand(1, 1.35),
      x: [0, peakX * 0.7, peakX],
      y: [0, peakY, peakY + h * rand(0.7, 1.1)],
      duration: rand(1.0, 1.5),
      delay: rand(0, 0.12),
    };
  });
  const clinging = Array.from({ length: few ? 14 : 30 }, () => ({
    left: rand(2, 98),
    top: rand(4, 70),
    size: rand(8, 26),
    slide: rand(25, 75), // vh it slides down
    delay: rand(0.25, 0.9),
    duration: rand(0.9, 1.6),
  }));
  const streams = Array.from({ length: few ? 7 : 14 }, () => ({
    left: rand(2, 98),
    width: rand(5, 14),
    length: rand(30, 80),
    delay: rand(0.15, 0.6),
    duration: rand(0.7, 1.2),
  }));
  return { splash, clinging, streams, ox, oy, w, h };
};

export const WaterLeak = ({ x, y, onHandoff, onDone }) => {
  const [{ splash, clinging, streams }] = useState(() => buildWater(x, y, window.innerWidth, window.innerHeight));

  useEffect(() => {
    playWaterSplash();
    const t0 = setTimeout(playWaterDrain, 500);
    const t1 = setTimeout(onHandoff, 1000);
    const t2 = setTimeout(onDone, 2300);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onHandoff, onDone]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[63] overflow-hidden">
      {/* The body of water on the screen: its surface drops and it drains out. */}
      <m.div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(190,245,255,0.35), transparent 55%), linear-gradient(180deg, rgba(63,208,232,0.4), rgba(10,90,128,0.6) 45%, rgba(2,24,38,0.82))',
        }}
        initial={{ opacity: 0, y: '0%' }}
        animate={{ opacity: 1, y: '104%' }}
        transition={{ opacity: { duration: 0.2 }, y: { duration: 1.45, ease: [0.55, 0, 0.75, 0.6], delay: 0.5 } }}
      >
        <div className="absolute -top-[50px] left-0 h-[52px] w-full overflow-hidden">
          <Wave className="wave-layer slow opacity-70" fill="rgba(160,240,255,0.55)" />
          <Wave className="wave-layer" fill="rgba(63,208,232,0.45)" />
        </div>
      </m.div>

      {/* Ripples where the surface was struck. */}
      {[0, 0.12, 0.26].map((delay) => (
        <m.span
          key={delay}
          className="absolute block rounded-full border-2"
          style={{ left: x, top: y, width: 40, height: 40, marginLeft: -20, marginTop: -20, borderColor: 'rgba(200,250,255,0.85)' }}
          initial={{ scale: 0.2, opacity: 0.95 }}
          animate={{ scale: 9, opacity: 0 }}
          transition={{ duration: 1.1, ease: 'easeOut', delay }}
        />
      ))}

      {/* Streams leaking down from the top edge. */}
      {streams.map((s, i) => (
        <m.span
          key={`s${i}`}
          className="absolute top-0 block origin-top"
          style={{
            left: `${s.left}%`,
            width: s.width,
            height: `${s.length}vh`,
            borderRadius: `0 0 ${s.width}px ${s.width}px`,
            background: 'linear-gradient(180deg, rgba(160,240,255,0.05), rgba(160,240,255,0.6) 70%, rgba(230,252,255,0.95))',
            boxShadow: '0 0 8px rgba(139,234,247,0.45)',
          }}
          initial={{ scaleY: 0, opacity: 1 }}
          animate={{ scaleY: 1, opacity: [1, 1, 0] }}
          transition={{
            scaleY: { duration: s.duration, ease: [0.4, 0, 0.8, 0.6], delay: s.delay },
            opacity: { duration: s.duration + 0.6, times: [0, 0.75, 1], delay: s.delay },
          }}
        />
      ))}

      {/* Drops stuck to the screen that start sliding down, stretching as they go. */}
      {clinging.map((d, i) => (
        <m.span
          key={`c${i}`}
          className="absolute block rounded-full"
          style={{ left: `${d.left}%`, top: `${d.top}%`, width: d.size, height: d.size * 1.1, ...DROP_STYLE }}
          initial={{ scaleX: 0, scaleY: 0, y: 0, opacity: 1 }}
          animate={{ scaleX: [0, 1, 0.85], scaleY: [0, 1, 1.45], y: [0, 0, `${d.slide}vh`], opacity: [1, 1, 0] }}
          transition={{ duration: d.duration + 0.4, times: [0, 0.2, 1], ease: [0.5, 0, 0.9, 0.5], delay: d.delay }}
        />
      ))}

      {/* The splash: the water breaks into droplets that fly up and fall. */}
      {splash.map((d, i) => (
        <m.span
          key={`p${i}`}
          className="absolute block rounded-full"
          style={{ left: x - d.size / 2, top: y - d.size / 2, width: d.size, height: d.size * d.stretch, ...DROP_STYLE }}
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
          animate={{ x: d.x, y: d.y, scale: 1, opacity: [1, 1, 0] }}
          transition={{
            default: { duration: d.duration, ease: 'easeOut', delay: d.delay },
            y: { duration: d.duration, times: [0, 0.32, 1], ease: [0.2, 0.6, 0.9, 0.4], delay: d.delay },
            opacity: { duration: d.duration, times: [0, 0.8, 1], delay: d.delay },
          }}
        />
      ))}
    </div>
  );
};
