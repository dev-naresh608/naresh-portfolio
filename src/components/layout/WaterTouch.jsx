import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { useLiteMotion } from '../../lib/useLiteMotion';

// Touching the water in the Water UI. On a click or tap (the 'nc-tap' event
// from ClickSounds):
// - a ripple runs out from the spot across the whole screen, and everything
//   on it (header, text, cards, footer) bends with it, like writing seen
//   through moving water (SVG displacement filters, desktop only),
// - rings spread on the surface,
// - a few small bubbles rise from the spot, wobbling, and pop.

const TAU = Math.PI * 2;
const RIPPLE_MS = 1600;
// What bends. Each gets its own filter, because a filter works in the
// coordinates of the element it is applied to.
const TARGETS = ['.site-header', '[data-ripple]', 'footer'];
const rand = (a, b) => a + Math.random() * (b - a);

// A radial displacement map. Red pushes pixels sideways, green up and down,
// 128 means "stay". Rings are weak at the centre and fade out at the edge.
let mapUrl = null;
const rippleMap = () => {
  if (mapUrl) return mapUrl;
  const size = 256;
  const half = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = (x + 0.5 - half) / half;
      const dy = (y + 0.5 - half) / half;
      const r = Math.hypot(dx, dy);
      let ox = 0;
      let oy = 0;
      if (r < 1) {
        const env = Math.sin(r * Math.PI) ** 1.4 * (0.35 + 0.65 * r);
        const wave = Math.sin((1 - r) * Math.PI * 7) * env;
        ox = (dx / r) * wave;
        oy = (dy / r) * wave;
      }
      const i = (y * size + x) * 4;
      img.data[i] = 128 + ox * 127;
      img.data[i + 1] = 128 + oy * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  mapUrl = canvas.toDataURL();
  return mapUrl;
};

// The ripple grows until it has crossed the whole screen.
const radiusAt = (p, far) => 40 + (far + 80) * (1 - (1 - p) ** 3);
const farthestCorner = (x, y, w, h) => Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y));

export const WaterTouch = () => {
  const canvasRef = useRef(null);
  const imageRefs = useRef([]);
  const mapRefs = useRef([]);
  const reduce = useReducedMotion();
  const lite = useLiteMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduce) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Bending the page is a full-page filter: desktop only.
    const bend = !lite && imageRefs.current.length === TARGETS.length;
    if (bend) imageRefs.current.forEach((img) => img.setAttribute('href', rippleMap()));

    const ripples = [];
    const bubbles = [];
    let bends = [];
    let bendStart = 0;
    let bendFar = 0;
    let raf = 0;
    let last = 0;

    const stopBend = () => {
      bends.forEach((b) => {
        b.el.style.filter = '';
        b.map.setAttribute('scale', '0');
      });
      bends = [];
    };

    const startBend = (x, y, now, far) => {
      stopBend();
      bendStart = now;
      bendFar = far;
      TARGETS.forEach((selector, i) => {
        const el = document.querySelector(selector);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        // Off screen (the footer, most of the time): nothing to bend.
        if (rect.bottom < 0 || rect.top > h || rect.height === 0) return;
        el.style.filter = `url(#nc-water-ripple-${i})`;
        bends.push({ el, img: imageRefs.current[i], map: mapRefs.current[i], x: x - rect.left, y: y - rect.top });
      });
    };

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);

      if (bends.length) {
        const p = (now - bendStart) / RIPPLE_MS;
        if (p >= 1) {
          stopBend();
        } else {
          const R = radiusAt(p, bendFar);
          const size = (R * 2).toFixed(1);
          const scale = (38 * (1 - p) ** 1.4).toFixed(2);
          bends.forEach((b) => {
            b.img.setAttribute('x', (b.x - R).toFixed(1));
            b.img.setAttribute('y', (b.y - R).toFixed(1));
            b.img.setAttribute('width', size);
            b.img.setAttribute('height', size);
            b.map.setAttribute('scale', scale);
          });
        }
      }

      // Rings on the surface: a light crest with a soft trough inside it.
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        const p = (now - rp.t0) / RIPPLE_MS;
        if (p >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        const R = radiusAt(p, rp.far) * 0.92;
        for (let k = 0; k < 3; k += 1) {
          const rr = R * (1 - k * 0.24);
          if (rr <= 4) continue;
          const a = (1 - p) ** 1.5 * (0.34 - k * 0.09);
          ctx.lineWidth = 1.8 - k * 0.4;
          ctx.strokeStyle = `rgba(210, 245, 255, ${a})`;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rr, 0, TAU);
          ctx.stroke();
          ctx.strokeStyle = `rgba(2, 20, 32, ${a * 0.55})`;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rr - 3, 0, TAU);
          ctx.stroke();
        }
      }

      // Bubbles: rise faster as they go, wobble, grow a little, then pop.
      for (let i = bubbles.length - 1; i >= 0; i -= 1) {
        const b = bubbles[i];
        b.age += dt;
        const t = b.age - b.delay;
        if (t < 0) continue;

        if (b.pop >= 0 || t > b.life) {
          b.pop = Math.max(0, b.pop) + dt / 0.18;
          if (b.pop >= 1) {
            bubbles.splice(i, 1);
            continue;
          }
          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(220, 248, 255, ${0.7 * (1 - b.pop)})`;
          ctx.beginPath();
          ctx.arc(b.px, b.py, b.size * (1 + b.pop * 1.6), 0, TAU);
          ctx.stroke();
          continue;
        }

        b.vy += 70 * dt;
        b.y -= b.vy * dt;
        b.x += b.vx * dt;
        b.vx *= 1 - Math.min(1, dt * 2);
        const x = b.x + Math.sin(t * b.freq + b.phase) * b.amp * Math.min(1, t * 3);
        const r = b.r * (1 + t * 0.25);
        b.px = x;
        b.py = b.y;
        b.size = r;

        ctx.fillStyle = 'rgba(170, 230, 250, 0.14)';
        ctx.strokeStyle = 'rgba(220, 248, 255, 0.8)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, b.y, r, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(x - r * 0.35, b.y - r * 0.35, Math.max(0.6, r * 0.28), 0, TAU);
        ctx.fill();
      }

      raf = ripples.length || bubbles.length || bends.length ? requestAnimationFrame(frame) : 0;
    };

    const onTap = (e) => {
      const { x, y } = e.detail ?? {};
      if (typeof x !== 'number') return;
      const now = performance.now();
      const far = farthestCorner(x, y, w, h);
      ripples.push({ x, y, t0: now, far });
      if (ripples.length > 4) ripples.shift();

      const count = Math.round(rand(7, 12));
      for (let i = 0; i < count; i += 1) {
        bubbles.push({
          x: x + rand(-7, 7),
          y: y + rand(-4, 4),
          r: rand(1.4, 4.2),
          vx: rand(-18, 18),
          vy: rand(50, 130),
          age: 0,
          delay: i * rand(0.015, 0.05),
          life: rand(0.7, 1.6),
          phase: rand(0, TAU),
          amp: rand(2, 7),
          freq: rand(6, 11),
          pop: -1,
          px: x,
          py: y,
          size: 2,
        });
      }
      if (bubbles.length > 80) bubbles.splice(0, bubbles.length - 80);

      if (bend) startBend(x, y, now, far);
      if (!raf) {
        last = now;
        raf = requestAnimationFrame(frame);
      }
    };

    window.addEventListener('nc-tap', onTap);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      stopBend();
      window.removeEventListener('nc-tap', onTap);
      window.removeEventListener('resize', resize);
    };
  }, [reduce, lite]);

  if (reduce) return null;
  return (
    <>
      <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute', width: 0, height: 0 }}>
        {TARGETS.map((selector, i) => (
          <filter key={selector} id={`nc-water-ripple-${i}`} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
            <feFlood floodColor="rgb(128,128,128)" result="still" />
            <feImage
              ref={(el) => {
                imageRefs.current[i] = el;
              }}
              x="0"
              y="0"
              width="0"
              height="0"
              preserveAspectRatio="none"
              result="wave"
            />
            <feComposite in="wave" in2="still" operator="over" result="map" />
            <feDisplacementMap
              ref={(el) => {
                mapRefs.current[i] = el;
              }}
              in="SourceGraphic"
              in2="map"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        ))}
      </svg>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[56] h-full w-full" />
    </>
  );
};
