import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { scrollToTarget } from '../../lib/smoothScroll';

// Scrolls to "#section" links. Pages transition in and out, so the target may
// not exist yet: keep looking (inside the new page only) for up to two seconds.
// Plain route changes are reset to the top by the page transition in App.jsx.
export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const lastPath = useRef(pathname);

  useEffect(() => {
    const changedPage = lastPath.current !== pathname;
    lastPath.current = pathname;
    if (!hash) return undefined;

    const id = CSS.escape(decodeURIComponent(hash.slice(1)));
    const page = CSS.escape(pathname);
    const started = performance.now();
    let frame;

    const find = () => {
      const target = document.querySelector(`[data-page="${page}"] #${id}`);
      if (target) {
        // Coming from another page the curtain is still down, so jump instead of gliding.
        scrollToTarget(target, { immediate: changedPage });
        return;
      }
      if (performance.now() - started < 2000) frame = requestAnimationFrame(find);
    };

    frame = requestAnimationFrame(find);
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
};
