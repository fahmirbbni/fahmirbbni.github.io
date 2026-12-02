/**
 * Experience: vertical scroll drives a horizontal track of cards while the
 * section is pinned. Falls back to a vertical stack under 768px.
 */
import { onFrame } from '../core/loop.js';
import { pinProgress } from '../core/scroll.js';

export const initExperience = () => {
  const section = document.getElementById('experience');
  const track = section?.querySelector('[data-exp-track]');
  const fill = section?.querySelector('[data-exp-fill]');
  if (!track) return;

  let distance = 0;
  const layout = () => {
    if (window.innerWidth < 768) {
      distance = 0;
      section.style.removeProperty('--pin-length');
      track.style.removeProperty('--x');
      return;
    }
    distance = Math.max(0, track.scrollWidth - window.innerWidth);
    section.style.setProperty('--pin-length', `${distance + window.innerHeight}px`);
  };
  layout();
  window.addEventListener('resize', layout, { passive: true });

  let last = -1;
  onFrame(() => {
    if (!distance) return;
    const p = pinProgress(section);
    if (p === last) return;
    last = p;
    track.style.setProperty('--x', `${(-p * distance).toFixed(1)}px`);
    fill.style.setProperty('--p', p.toFixed(4));
  });
};
