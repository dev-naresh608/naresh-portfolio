import { useEffect } from 'react';
import { playClick } from '../../lib/sfx';

const INTERACTIVE = 'a, button, [role="button"], input, select, textarea, label, summary';

const currentStyle = () => document.documentElement.dataset.theme || 'classic';
const isInteractive = (el) => el instanceof Element && Boolean(el.closest(INTERACTIVE));

// One click or tap: the style's sound, and an 'nc-tap' event for visual
// touch effects (the Water UI ripple listens for it).
const tapped = (e) => {
  const style = currentStyle();
  playClick(style, isInteractive(e.target));
  window.dispatchEvent(new CustomEvent('nc-tap', { detail: { x: e.clientX, y: e.clientY, style } }));
};

// Plays the current UI style's click sound on every click or tap, anywhere.
// Mouse: on press, so it feels instant. Touch and pen: on a tap that ends
// close to where it began, so scrolling the page stays silent.
export const ClickSounds = () => {
  useEffect(() => {
    let tap = null;

    const onDown = (e) => {
      if (e.button !== 0) return;
      if (e.pointerType === 'mouse') {
        tapped(e);
        return;
      }
      tap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
    };

    const onUp = (e) => {
      if (!tap || e.pointerId !== tap.id) return;
      const moved = Math.hypot(e.clientX - tap.x, e.clientY - tap.y);
      const quick = e.timeStamp - tap.t < 600;
      tap = null;
      if (moved < 12 && quick) tapped(e);
    };

    const onCancel = () => {
      tap = null;
    };

    const opts = { capture: true, passive: true };
    window.addEventListener('pointerdown', onDown, opts);
    window.addEventListener('pointerup', onUp, opts);
    window.addEventListener('pointercancel', onCancel, opts);
    return () => {
      window.removeEventListener('pointerdown', onDown, opts);
      window.removeEventListener('pointerup', onUp, opts);
      window.removeEventListener('pointercancel', onCancel, opts);
    };
  }, []);

  return null;
};
