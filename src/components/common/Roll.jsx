// Hover text effect: each letter rolls up and a copy rolls in from below,
// one letter slightly after the other. Screen readers get the plain text.
export const Roll = ({ text }) => (
  <span className="roll">
    <span className="sr-only">{text}</span>
    <span aria-hidden="true" className="roll-track">
      {[...text].map((char, i) => {
        const glyph = char === ' ' ? ' ' : char;
        return (
          <span key={`${char}-${i}`} className="roll-char" style={{ '--i': i }}>
            <span className="roll-a">{glyph}</span>
            <span className="roll-b">{glyph}</span>
          </span>
        );
      })}
    </span>
  </span>
);
