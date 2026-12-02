/** Hero: split-letter name and a scroll-linked exit. */
import { onFrame } from '../core/loop.js';
import { scroll } from '../core/scroll.js';
import { clamp } from '../core/math.js';
import { pulseAt } from '../core/state.js';
import { splitChars } from '../effects/split.js';
import { initTicker } from '../effects/ticker.js';

export const initHero = (env) => {
  const name = document.querySelector('[data-split]');
  const inner = document.querySelector('.hero__inner');
  if (name) splitChars(name);
  initTicker(env);

  let last = -1;
  onFrame(() => {
    const exit = clamp(scroll.y / (scroll.vh * 0.9));
    if (exit === last) return;
    last = exit;
    inner.style.setProperty('--exit', exit.toFixed(4));
  });

  // Click or tap on empty space sends a shockwave through the particles.
  document.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('a, button, [data-tag-sphere]')) return;
    pulseAt(e.clientX, e.clientY);
  });
};
