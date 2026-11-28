import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { useLiteMotion } from '../../lib/useLiteMotion';

// Small schools of fish swimming behind the Water UI, drawn on one canvas.
// Each school follows a route (across the screen, a zigzag dive from the top,
// a zigzag climb from the bottom, or a wide turn) and every fish in it trails
// the school on a spring, so the group bends and flows when it turns.
// Depth (z) sets size, speed, opacity and how much the fish drift when the
// page scrolls. Fish roll over when they change direction, flash silver as
// they turn to the light, shy away from the cursor and scatter on a click.

const TAU = Math.PI * 2;
const MARGIN = 70;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = (a) => {
  let x = a;
  while (x > Math.PI) x -= TAU;
  while (x < -Math.PI) x += TAU;
  return x;
};
// Roughly -1..1, most values near the middle: a natural spread for a school.
const spread = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

const makeRoute = (w, h) => {
  const r = Math.random();
  const cx = (v) => clamp(v, w * 0.05, w * 0.95);
  const cy = (v) => clamp(v, h * 0.06, h * 0.94);

  // Across the screen, drifting up and down a little.
  if (r < 0.38) {
    const ltr = Math.random() < 0.5;
    const y0 = rand(0.12, 0.88) * h;
    const points = [0.25, 0.5, 0.75].map((f) => ({ x: (ltr ? f : 1 - f) * w, y: cy(y0 + rand(-0.2, 0.2) * h) }));
    points.push({ x: ltr ? w + MARGIN * 2 : -MARGIN * 2, y: cy(y0 + rand(-0.2, 0.2) * h) });
    return { start: { x: ltr ? -MARGIN : w + MARGIN, y: y0 }, points };
  }

  // Down from the top or up from the bottom, in a zigzag.
  if (r < 0.8) {
    const down = r < 0.59;
    const x0 = rand(0.15, 0.85) * w;
    const steps = h > 700 ? 4 : 3;
    let side = Math.random() < 0.5 ? -1 : 1;
    const points = [];
    for (let i = 1; i <= steps; i += 1) {
      const f = i / (steps + 1);
      points.push({ x: cx(x0 + side * rand(0.1, 0.22) * w), y: (down ? f : 1 - f) * h });
      side = -side;
    }
    points.push({ x: cx(x0 + side * 0.1 * w), y: down ? h + MARGIN * 2 : -MARGIN * 2 });
    return { start: { x: x0, y: down ? -MARGIN : h + MARGIN }, points };
  }

  // In from a side, a wide turn, out through the top or the bottom.
  const ltr = Math.random() < 0.5;
  const up = Math.random() < 0.5;
  const y0 = rand(0.3, 0.7) * h;
  const mx = rand(0.35, 0.65) * w;
  const points = [
    { x: mx, y: y0 },
    { x: cx(mx + (ltr ? 0.15 : -0.15) * w), y: cy(y0 + (up ? -0.2 : 0.2) * h) },
    { x: cx(mx + (ltr ? 0.05 : -0.05) * w), y: up ? -MARGIN * 2 : h + MARGIN * 2 },
  ];
  return { start: { x: ltr ? -MARGIN : w + MARGIN, y: cy(y0 + rand(-0.1, 0.1) * h) }, points };
};

const makeSchool = (w, h, { inside, lite }) => {
  let { start, points } = makeRoute(w, h);
  if (inside) {
    // Already on screen when the page opens: somewhere along the route.
    const a = points[0];
    const b = points[1] ?? a;
    const f = rand(0, 0.6);
    start = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    points = points.slice(1);
  }

  const z = rand(0.3, 1);
  const loner = Math.random() < 0.15;
  const count = loner ? Math.round(rand(1, 3)) : Math.round(lite ? rand(4, 9) : rand(6, 14));
  const speed = (26 + 46 * z) * rand(0.85, 1.2);
  const angle = Math.atan2(points[0].y - start.y, points[0].x - start.x);
  const size = (10 + count * 2.2) * (0.5 + z * 0.6);
  const c = Math.cos(angle);
  const s = Math.sin(angle);

  const fish = Array.from({ length: count }, () => {
    const ox = spread() * size;
    const oy = spread() * size * 0.65;
    return {
      ox,
      oy,
      x: start.x + ox * c - oy * s,
      y: start.y + ox * s + oy * c,
      vx: c * speed,
      vy: s * speed,
      angle,
      roll: c >= 0 ? 1 : -1,
      yaw: 0,
      z: clamp(z + rand(-0.06, 0.06), 0.25, 1),
      size: rand(0.85, 1.15),
      k: rand(1.2, 2.2),
      phase: rand(0, TAU),
      drift: rand(0, TAU),
    };
  });

  return { x: start.x, y: start.y, vx: c * speed, vy: s * speed, angle, speed, boost: 1, z, points, fish, t: 0, zig: rand(0.6, 1.3), wob: rand(0, TAU), entered: inside };
};

const stepSchool = (s, dt, w, h, pointer) => {
  s.t += dt;

  // The school heads for its next waypoint, weaving a little as it goes.
  const target = s.points[0];
  const dx = target.x - s.x;
  const dy = target.y - s.y;
  if (Math.hypot(dx, dy) < 46 && s.points.length > 1) s.points.shift();
  const desired = Math.atan2(dy, dx) + Math.sin(s.t * s.zig + s.wob) * 0.35;
  const turn = 1.4 * dt;
  s.angle += clamp(wrap(desired - s.angle), -turn, turn);

  // Now and then the whole school darts forward.
  if (Math.random() < dt * 0.07) s.boost = rand(1.6, 2.1);
  s.boost = 1 + (s.boost - 1) * Math.exp(-dt * 1.2);
  const v = s.speed * s.boost;
  s.vx = Math.cos(s.angle) * v;
  s.vy = Math.sin(s.angle) * v;
  s.x += s.vx * dt;
  s.y += s.vy * dt;

  const c = Math.cos(s.angle);
  const sn = Math.sin(s.angle);
  const R = 90;

  for (const f of s.fish) {
    // The formation breathes, so the school never looks rigid.
    const ox = f.ox + Math.sin(s.t * 0.4 + f.drift) * 6;
    const oy = f.oy + Math.cos(s.t * 0.33 + f.drift) * 5;
    const tx = s.x + ox * c - oy * sn;
    const ty = s.y + ox * sn + oy * c;
    let ax = (tx - f.x) * f.k + (s.vx - f.vx) * 1.7;
    let ay = (ty - f.y) * f.k + (s.vy - f.vy) * 1.7;

    if (pointer.active) {
      const px = f.x - pointer.x;
      const py = f.y - pointer.y;
      const d2 = px * px + py * py;
      if (d2 < R * R) {
        const d = Math.sqrt(d2) || 1;
        const push = (1 - d / R) * 1400 * f.z;
        ax += (px / d) * push;
        ay += (py / d) * push;
      }
    }
    f.vx += ax * dt;
    f.vy += ay * dt;
  }

  // Keep a little space between neighbours.
  const list = s.fish;
  for (let i = 0; i < list.length; i += 1) {
    const a = list[i];
    const min = 6 + 9 * a.z;
    for (let j = i + 1; j < list.length; j += 1) {
      const b = list[j];
      const ddx = a.x - b.x;
      const ddy = a.y - b.y;
      const d = Math.hypot(ddx, ddy);
      if (d > 0 && d < min) {
        const p = ((min - d) / d) * 6 * dt * 60;
        a.vx += ddx * p * dt;
        a.vy += ddy * p * dt;
        b.vx -= ddx * p * dt;
        b.vy -= ddy * p * dt;
      }
    }
  }

  let inside = false;
  const max = s.speed * 3.2;
  for (const f of list) {
    let sp = Math.hypot(f.vx, f.vy);
    if (sp > max) {
      f.vx *= max / sp;
      f.vy *= max / sp;
      sp = max;
    }
    f.x += f.vx * dt;
    f.y += f.vy * dt;

    if (sp > 4) {
      const before = f.angle;
      f.angle = wrap(f.angle + wrap(Math.atan2(f.vy, f.vx) - f.angle) * Math.min(1, dt * 7));
      const rate = Math.abs(wrap(f.angle - before)) / Math.max(dt, 0.001);
      f.yaw += (rate - f.yaw) * Math.min(1, dt * 6);
    }
    // Rolls over (back stays up) when it changes from swimming right to left.
    const upright = Math.cos(f.angle) >= 0 ? 1 : -1;
    f.roll += (upright - f.roll) * Math.min(1, dt * 5);
    f.phase += dt * (7 + sp * 0.11);

    if (f.x > -MARGIN && f.x < w + MARGIN && f.y > -MARGIN && f.y < h + MARGIN) inside = true;
  }

  if (inside) s.entered = true;
  return (s.entered && !inside) || s.t > 150;
};

const drawFish = (ctx, f) => {
  const L = (7 + 13 * f.z) * f.size * (1 - Math.min(0.3, f.yaw * 0.1));
  const W = L * 0.3;
  const tail = Math.sin(f.phase) * 0.38;
  const roll = Math.sign(f.roll || 1) * Math.max(0.2, Math.abs(f.roll));

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.angle);
  ctx.scale(1, roll);
  ctx.globalAlpha = 0.22 + 0.62 * f.z;

  // Body: dark back, silver belly, bending a little against the tail.
  ctx.save();
  ctx.rotate(-tail * 0.18);
  const g = ctx.createLinearGradient(0, -W / 2, 0, W / 2);
  g.addColorStop(0, '#0d3a52');
  g.addColorStop(0.45, '#4f8ea8');
  g.addColorStop(1, '#d4eef6');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(L * 0.5, 0);
  ctx.bezierCurveTo(L * 0.4, -W * 0.62, -L * 0.1, -W * 0.6, -L * 0.36, -W * 0.12);
  ctx.lineTo(-L * 0.36, W * 0.12);
  ctx.bezierCurveTo(-L * 0.1, W * 0.55, L * 0.4, W * 0.55, L * 0.5, 0);
  ctx.fill();

  // Silver stripe, flashing bright when the fish turns to the light.
  const flash = Math.max(0, Math.sin(f.angle * 2 + f.drift)) ** 6;
  ctx.strokeStyle = `rgba(235, 250, 255, ${0.12 + flash * 0.75})`;
  ctx.lineWidth = Math.max(0.6, W * 0.2);
  ctx.beginPath();
  ctx.moveTo(L * 0.36, -W * 0.04);
  ctx.lineTo(-L * 0.24, -W * 0.02);
  ctx.stroke();

  if (f.z > 0.55) {
    ctx.fillStyle = '#051a26';
    ctx.beginPath();
    ctx.arc(L * 0.33, -W * 0.1, Math.max(0.6, L * 0.035), 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // Tail fin, beating.
  ctx.translate(-L * 0.34, 0);
  ctx.rotate(tail);
  ctx.fillStyle = '#2f6b86';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-L * 0.26, -W * 0.6);
  ctx.quadraticCurveTo(-L * 0.18, 0, -L * 0.26, W * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

export const FishSchools = () => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const lite = useLiteMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reduce) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const maxSchools = lite ? 2 : 4;
    const dprCap = lite ? 1.5 : 2;
    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const schools = [];
    const opening = lite ? 1 : 2;
    for (let i = 0; i < opening; i += 1) schools.push(makeSchool(w, h, { inside: true, lite }));
    let nextSpawn = rand(1.5, 4);

    const pointer = { x: 0, y: 0, active: false, until: 0 };
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.until = performance.now() + 2500;
    };
    // A click or tap: fish nearby scatter, and their school darts off.
    const onDown = (e) => {
      for (const s of schools) {
        let hit = false;
        for (const f of s.fish) {
          const dx = f.x - e.clientX;
          const dy = f.y - e.clientY;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 170) {
            const kick = (1 - d / 170) * 320;
            f.vx += (dx / d) * kick;
            f.vy += (dy / d) * kick;
            hit = true;
          }
        }
        if (hit) s.boost = 2.2;
      }
    };

    let lastScroll = window.scrollY;
    let last = performance.now();
    let raf = 0;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (pointer.active && now > pointer.until) pointer.active = false;

      // Scrolling: nearer fish drift more than distant ones, for depth.
      const sy = window.scrollY;
      const moved = sy - lastScroll;
      lastScroll = sy;
      if (moved && Math.abs(moved) < 400) {
        for (const s of schools) {
          const shift = -moved * (0.06 + 0.22 * s.z);
          s.y += shift;
          for (const p of s.points) p.y += shift;
          for (const f of s.fish) f.y += shift;
        }
      }

      nextSpawn -= dt;
      if (nextSpawn <= 0) {
        if (schools.length < maxSchools) schools.push(makeSchool(w, h, { inside: false, lite }));
        nextSpawn = rand(3, 8);
      }

      for (let i = schools.length - 1; i >= 0; i -= 1) {
        if (stepSchool(schools[i], dt, w, h, pointer)) schools.splice(i, 1);
      }

      ctx.clearRect(0, 0, w, h);
      const all = [];
      for (const s of schools) for (const f of s.fish) all.push(f);
      all.sort((a, b) => a.z - b.z);
      for (const f of all) drawFish(ctx, f);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      lastScroll = window.scrollY;
      raf = requestAnimationFrame(frame);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start());

    start();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reduce, lite]);

  if (reduce) return null;
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
};
