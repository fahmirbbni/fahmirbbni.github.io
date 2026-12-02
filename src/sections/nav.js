/** Header (hide on scroll down), active nav link, progress rail and section accent. */
import { onFrame } from '../core/loop.js';
import { scroll } from '../core/scroll.js';
import { state } from '../core/state.js';
import { hexToRgb, lerp } from '../core/math.js';

// One accent per section, in order (see sections in src/content/profile.js).
export const ACCENTS = ['#6ef2c8', '#ffc46b', '#a594ff', '#62d0ff', '#c8f26b', '#ff8f9c', '#6ef2c8'];
const RGB = ACCENTS.map(hexToRgb);

export const initNav = (sectionEls) => {
  const header = document.querySelector('.site-header');
  const links = new Map([...document.querySelectorAll('[data-nav]')].map((a) => [a.dataset.nav, a]));
  const railIndex = document.querySelector('[data-rail-index]');
  const railFill = document.querySelector('[data-rail-fill]');
  const root = document.documentElement;

  let current = -1;
  let lastY = scroll.y;

  onFrame(() => {
    // Header: hide while scrolling down, show on the way up or near the top.
    const dy = scroll.y - lastY;
    if (Math.abs(dy) > 4) header.classList.toggle('is-hidden', dy > 0 && scroll.y > 200);
    lastY = scroll.y;
    header.classList.toggle('is-scrolled', scroll.y > 40);

    railFill.style.transform = `scaleY(${(scroll.y / scroll.max).toFixed(4)})`;

    // Smooth accent for the 3D scene; snapped (CSS-transitioned) accent for the DOM.
    const i = Math.floor(state.stage);
    const t = state.stage - i;
    const a = RGB[i];
    const b = RGB[Math.min(i + 1, RGB.length - 1)];
    state.accent = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

    const index = Math.round(state.stage);
    if (index === current) return;
    current = index;
    root.style.setProperty('--accent', ACCENTS[index]);
    railIndex.textContent = String(index + 1).padStart(2, '0');
    const id = sectionEls[index]?.id;
    for (const [key, a] of links) {
      const on = key === id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  });
};
