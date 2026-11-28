// Soft light that follows the mouse inside a card. The card needs the classes
// `group relative overflow-hidden` and onPointerMove={trackSpotlight}.
const TONES = {
  // Light cards: the same warm accent glow as the hero.
  light: 'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(160,64,31,0.16), rgba(226,135,95,0.07) 40%, transparent 68%)',
  // Dark cards (Projects).
  dark: 'radial-gradient(560px circle at var(--mx, 50%) var(--my, 50%), rgba(226,135,95,0.14), transparent 45%)',
};

export const SpotlightGlow = ({ tone = 'light' }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
    style={{ background: TONES[tone] }}
  />
);
