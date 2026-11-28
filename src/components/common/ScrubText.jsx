import { Fragment, useRef } from 'react';
import { m, useReducedMotion, useScroll, useTransform } from 'motion/react';

const Word = ({ progress, range, children }) => {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <m.span style={{ opacity }}>{children}</m.span>;
};

// Words light up one by one as the paragraph scrolls through the screen.
export const ScrubText = ({ text, className = '' }) => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] });
  const words = text.split(' ');

  if (reduce) {
    return (
      <p ref={ref} className={className}>
        {text}
      </p>
    );
  }

  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => {
        const start = i / words.length;
        return (
          <Fragment key={`${word}-${i}`}>
            <Word progress={scrollYProgress} range={[start, start + 1 / words.length]}>
              {word}
            </Word>
            {i < words.length - 1 && ' '}
          </Fragment>
        );
      })}
    </p>
  );
};
