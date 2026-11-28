import { Link } from 'react-router-dom';
import { m, useMotionValue, useSpring, useTransform } from 'motion/react';
import { enter } from '../lib/motion';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { useLiteMotion } from '../lib/useLiteMotion';

export const NotFound = () => {
  useDocumentTitle('Page not found | Naresh Chaudhary');
  const lite = useLiteMotion();

  // Mouse parallax: the big 404 leans away from the cursor, the glow follows it.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 80, damping: 20 });
  const sy = useSpring(py, { stiffness: 80, damping: 20 });
  const numberX = useTransform(sx, [0, 1], [40, -40]);
  const numberY = useTransform(sy, [0, 1], [30, -30]);
  const glowX = useTransform(sx, [0, 1], ['0%', '100%']);
  const glowY = useTransform(sy, [0, 1], ['0%', '100%']);

  const onPointerMove = (e) => {
    if (lite || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - box.left) / box.width);
    py.set((e.clientY - box.top) / box.height);
  };

  return (
    <div onPointerMove={onPointerMove} className="relative isolate overflow-clip">
      <m.div
        aria-hidden="true"
        style={{ left: glowX, top: glowY }}
        className="pointer-events-none absolute -z-10 -ml-[20rem] -mt-[20rem] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,rgba(160,64,31,0.12)_0%,transparent_65%)]"
      />
      <m.span
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ x: numberX, y: numberY }}
        className="pointer-events-none absolute right-[4%] top-1/2 -z-10 -translate-y-1/2 select-none font-serif text-[clamp(9rem,30vw,26rem)] font-semibold leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1px_rgba(27,26,23,0.09)]"
      >
        404
      </m.span>

      <div className="container-page py-28 sm:py-36">
        <m.p {...enter(0)} className="font-mono text-sm text-ink-muted">
          404
        </m.p>
        <m.h1 {...enter(0.08)} className="mt-3 font-serif text-5xl font-semibold tracking-tight text-ink sm:text-6xl">
          Page not found
        </m.h1>
        <m.p {...enter(0.16)} className="mt-5 max-w-[32rem] text-[17px] leading-relaxed text-ink-soft">
          There&apos;s nothing at this address. It may have moved, or the link might have a typo.
        </m.p>
        <m.div {...enter(0.24)}>
          <Link to="/" className="btn btn-primary mt-9">
            Go to the homepage
          </Link>
        </m.div>
      </div>
    </div>
  );
};
