import { useEffect, useState } from 'react';

// Which section is under the navbar right now. Uses IntersectionObserver, so
// nothing is measured on scroll (no layout work while the page moves).
// `scope` limits the lookup to one page (pages fade in and out, so the new
// page's sections may appear a moment after the route changes).
export const useScrollSpy = (ids, { enabled = true, scope = '', fallback = null, rootMargin = '-96px 0px -55% 0px' } = {}) => {
  const [active, setActive] = useState(fallback);

  useEffect(() => {
    if (!enabled) return undefined;

    const inBand = new Map();
    let observer;
    let frame;
    const started = performance.now();

    const attach = () => {
      const elements = ids.map((id) => document.querySelector(`${scope} #${id}`)).filter(Boolean);
      if (elements.length === 0) {
        if (performance.now() - started < 2500) frame = requestAnimationFrame(attach);
        return;
      }
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => inBand.set(entry.target.id, entry.isIntersecting));
          setActive(ids.find((id) => inBand.get(id)) ?? fallback);
        },
        { rootMargin },
      );
      elements.forEach((el) => observer.observe(el));
    };

    attach();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [ids, enabled, scope, fallback, rootMargin]);

  return enabled ? active : fallback;
};
