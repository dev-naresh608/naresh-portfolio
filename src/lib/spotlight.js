// Writes the pointer position into CSS variables on the hovered element, so a
// radial-gradient can follow the mouse without any React re-render.
export const trackSpotlight = (e) => {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - box.top}px`);
};
