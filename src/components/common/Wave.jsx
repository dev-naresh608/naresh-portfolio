// One wavy water surface, drawn twice side by side so it can slide forever
// (the .wave-layer animation in themes.css moves it by half its width).
const PATH = 'M0 60 C 180 10, 360 110, 540 60 S 900 10, 1080 60 S 1260 110, 1440 60 L 1440 120 L 0 120 Z';

export const Wave = ({ className = '', fill }) => (
  <svg
    aria-hidden="true"
    className={`absolute bottom-0 left-0 h-full w-[200%] ${className}`}
    viewBox="0 0 1440 120"
    preserveAspectRatio="none"
  >
    <path fill={fill} d={PATH} transform="scale(0.5 1)" />
    <path fill={fill} d={PATH} transform="translate(720 0) scale(0.5 1)" />
  </svg>
);
