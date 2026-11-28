import { useRef } from 'react';
import { m, useScroll, useSpring, useTransform } from 'motion/react';
import { EASE } from '../../lib/motion';
import { useLiteMotion } from '../../lib/useLiteMotion';

// Slides a block into place from `from` ({ x, y, rotate }).
// Desktop: tied to scrolling. It travels in while its top moves from the bottom
// of the screen to a little above the middle, smoothed by a spring.
// Phones, tablets, reduced motion: the same direction played once on arrival,
// at a shorter distance, so scrolling stays native and smooth.
export const ScrollSlide = ({ from, className = '', wrapperClassName = '', children, ...props }) => {
  const ref = useRef(null);
  const lite = useLiteMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 55%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.6, restDelta: 0.0005 });

  const x = useTransform(progress, [0, 1], [from.x ?? 0, 0]);
  const y = useTransform(progress, [0, 1], [from.y ?? 0, 0]);
  const rotate = useTransform(progress, [0, 1], [from.rotate ?? 0, 0]);
  const scale = useTransform(progress, [0, 1], [0.88, 1]);
  const opacity = useTransform(progress, [0, 0.55, 1], [0, 0.85, 1]);

  if (lite) {
    return (
      <m.div
        ref={ref}
        initial={{
          opacity: 0,
          x: (from.x ?? 0) / 2.5,
          y: (from.y ?? 0) / 2.5,
          rotate: (from.rotate ?? 0) / 2,
          scale: 0.95,
        }}
        whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={{ duration: 0.9, ease: EASE }}
        className={className}
        {...props}
      >
        {children}
      </m.div>
    );
  }

  return (
    <div ref={ref} className={wrapperClassName}>
      <m.div style={{ x, y, rotate, scale, opacity }} className={className} {...props}>
        {children}
      </m.div>
    </div>
  );
};
