import { Fragment } from 'react';
import { m } from 'motion/react';

const letter = {
  hidden: { rotateX: -95, y: '-0.55em', opacity: 0 },
  show: {
    rotateX: 0,
    y: '0em',
    opacity: 1,
    transition: { type: 'spring', stiffness: 260, damping: 20, mass: 0.8 },
  },
};

// Letters swing down from above in 3D, hinged at their top edge, and land
// one after another. Words never break across lines mid-animation.
export const DropText = ({ text, as = 'span', start, delay = 0, stagger = 0.022, className = '' }) => {
  const Tag = m[as];
  let index = 0;

  return (
    <Tag
      className={className}
      initial="hidden"
      animate={start ? 'show' : 'hidden'}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
      aria-label={text}
    >
      {text.split(' ').map((word, w, words) => (
        <Fragment key={`${word}-${w}`}>
        <span aria-hidden="true" className="inline-block whitespace-nowrap" style={{ perspective: '700px' }}>
          {[...word].map((ch) => {
            index += 1;
            return (
              <m.span
                key={index}
                variants={letter}
                className="inline-block"
                style={{ transformOrigin: '50% 0%', backfaceVisibility: 'hidden' }}
              >
                {ch}
              </m.span>
            );
          })}
        </span>
        {w < words.length - 1 && ' '}
        </Fragment>
      ))}
    </Tag>
  );
};
