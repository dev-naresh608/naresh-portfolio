import { m } from 'motion/react';
import { reveal, staggerChild, staggerParent } from '../../lib/motion';

export const Reveal = ({ as = 'div', delay = 0, y, children, ...props }) => {
  const Tag = m[as];
  return (
    <Tag {...reveal(delay, y)} {...props}>
      {children}
    </Tag>
  );
};

// Children appear one after another once the group scrolls into view.
export const Stagger = ({ as = 'div', stagger, delay, children, ...props }) => {
  const Tag = m[as];
  return (
    <Tag
      variants={staggerParent(stagger, delay)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      {...props}
    >
      {children}
    </Tag>
  );
};

export const StaggerItem = ({ as = 'div', children, ...props }) => {
  const Tag = m[as];
  return (
    <Tag variants={staggerChild} {...props}>
      {children}
    </Tag>
  );
};
