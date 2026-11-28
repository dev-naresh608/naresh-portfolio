import { Fragment } from 'react';
import { m } from 'motion/react';
import { EASE } from '../../lib/motion';

const wordVariants = {
  hidden: { y: '110%' },
  show: { y: '0%', transition: { duration: 0.95, ease: EASE } },
};

// Each word rises out of its own clipped box, one after another.
// `onMount` plays it straight away (hero), otherwise it waits until scrolled into view.
export const SplitText = ({ text, as = 'span', delay = 0, stagger = 0.045, onMount = false, play = true, ...props }) => {
  const Tag = m[as];
  const words = text.split(' ');
  const trigger = onMount
    ? { initial: 'hidden', animate: play ? 'show' : 'hidden' }
    : { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '0px 0px -8% 0px' } };

  return (
    <Tag variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }} {...trigger} {...props}>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-top">
            <m.span variants={wordVariants} className="inline-block">
              {word}
            </m.span>
          </span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </Tag>
  );
};
