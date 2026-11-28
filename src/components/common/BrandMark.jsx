import { useTheme } from '../../lib/theme';
import { Wave } from './Wave';

// The "NC" mark, drawn and animated in the language of the current UI style.
// Styles and keyframes live in themes.css under .brand-*.
export const BrandMark = ({ size = 56 }) => {
  const theme = useTheme();
  const box = { width: size, height: size, fontSize: size * 0.32 };

  if (theme === 'glass') {
    return (
      <span aria-hidden="true" className="brand brand-glass" style={box}>
        <span className="brand-glass-pane" />
        <span className="brand-glass-sheen" />
        <span className="brand-letters text-[#1e1b4b]">NC</span>
      </span>
    );
  }

  if (theme === 'water') {
    return (
      <span aria-hidden="true" className="brand brand-water" style={box}>
        <span className="brand-water-fill">
          <span className="brand-water-surface">
            <Wave className="wave-layer slow opacity-70" fill="#8beaf7" />
            <Wave className="wave-layer" fill="#3fd0e8" />
          </span>
        </span>
        <span className="brand-bubble" style={{ left: '28%', animationDelay: '0s' }} />
        <span className="brand-bubble" style={{ left: '62%', animationDelay: '1.1s' }} />
        <span className="brand-bubble small" style={{ left: '46%', animationDelay: '1.9s' }} />
        <span className="brand-letters text-white [text-shadow:0_1px_6px_rgba(2,24,38,0.7)]">NC</span>
      </span>
    );
  }

  if (theme === 'neu') {
    return (
      <span aria-hidden="true" className="brand brand-neu" style={box}>
        <span className="brand-letters text-[#2a3342] [text-shadow:1px_1px_0_#ffffff]">NC</span>
      </span>
    );
  }

  if (theme === 'brutal') {
    return (
      <span aria-hidden="true" className="brand brand-brutal" style={box}>
        <span className="brand-letters font-mono font-bold text-[#111]">NC</span>
        <span className="brand-brutal-tag" />
      </span>
    );
  }

  if (theme === 'aurora') {
    return (
      <span aria-hidden="true" className="brand brand-aurora" style={box}>
        <span className="brand-aurora-sky" />
        <span className="brand-aurora-veil" />
        <span className="brand-letters text-[#e6eaef] [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]">NC</span>
      </span>
    );
  }

  return (
    <span aria-hidden="true" className="brand brand-classic" style={box}>
      <span className="brand-classic-glow" />
      <span className="brand-classic-orbit">
        <span />
      </span>
      <span className="brand-letters text-[#f6f4ef]">NC</span>
    </span>
  );
};
