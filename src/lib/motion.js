// One easing curve for the whole site: quick start, long soft landing.
export const EASE = [0.22, 1, 0.36, 1];

// Spread onto any `m.*` element to fade it up once it scrolls into view.
export const reveal = (delay = 0, y = 18) => ({
  initial: { opacity: 0, y },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { duration: 0.8, ease: EASE, delay },
});

// Slides in from a side ('left', 'right') or rises ('up') when scrolled into view.
export const revealFrom = (dir = 'up', delay = 0, distance = 60) => {
  const start = { left: { x: -distance }, right: { x: distance }, up: { y: distance }, down: { y: -distance } }[dir];
  return {
    initial: { opacity: 0, ...start },
    whileInView: { opacity: 1, x: 0, y: 0 },
    viewport: { once: true, margin: '0px 0px -12% 0px' },
    transition: { duration: 1.05, ease: EASE, delay },
  };
};

// Same idea for content that is already on screen when the page loads.
export const enter = (delay = 0, y = 14) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: EASE, delay },
});

// Like `enter`, but holds still until `play` is true (the hero waits for the intro).
export const enterWhen = (play, delay = 0, y = 14) => ({
  initial: { opacity: 0, y },
  animate: play ? { opacity: 1, y: 0 } : { opacity: 0, y },
  transition: { duration: 0.8, ease: EASE, delay },
});

export const CURTAIN_EASE = [0.76, 0, 0.24, 1];

export const staggerParent = (stagger = 0.05, delayChildren = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
});

export const staggerChild = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};
