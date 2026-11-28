import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

// Types `text` one character at a time once `start` is true, with a blinking
// caret while typing. The full text is laid out invisibly underneath, so the
// line never jumps or re-wraps as letters appear. Screen readers get the whole
// text straight away.
export const Typewriter = ({ text, start, delay = 0, speed = 32, className = '' }) => {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);
  const typing = start && !reduce && count < text.length;
  const shown = reduce ? text.length : count;

  useEffect(() => {
    if (!start || reduce) return undefined;
    let timer;
    let i = 0;
    const tick = () => {
      i += 1;
      setCount(i);
      if (i < text.length) {
        // Slight human rhythm: a touch slower after spaces and punctuation.
        const ch = text[i - 1];
        timer = setTimeout(tick, speed * (ch === ' ' || ch === ',' || ch === '.' ? 2.2 : 0.75 + Math.random() * 0.5));
      }
    };
    timer = setTimeout(tick, delay * 1000);
    return () => clearTimeout(timer);
  }, [start, reduce, text, delay, speed]);

  return (
    <span className={`relative inline-block ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="invisible">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0">
        {text.slice(0, shown)}
        <span
          className={`ml-px inline-block h-[1em] w-[2px] translate-y-[0.15em] bg-accent ${
            typing ? 'animate-caret' : 'opacity-0 transition-opacity duration-500'
          }`}
        />
      </span>
    </span>
  );
};
