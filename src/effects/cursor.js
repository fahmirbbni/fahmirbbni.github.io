/** Two-part custom cursor (dot + lagging ring) for fine pointers. */
import { onFrame } from '../core/loop.js';
import { pointer } from '../core/pointer.js';
import { damp } from '../core/math.js';

const HOVER = 'a, button, [data-tilt], [data-flip]';

export const initCursor = () => {
  const root = document.querySelector('.cursor');
  if (!root) return;
  const dot = root.querySelector('.cursor__dot');
  const ring = root.querySelector('.cursor__ring');
  document.documentElement.classList.add('has-cursor');

  let rx = pointer.x;
  let ry = pointer.y;

  onFrame((_, dt) => {
    rx = damp(rx, pointer.x, 14, dt);
    ry = damp(ry, pointer.y, 14, dt);
    dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
  });

  document.addEventListener('pointerover', (e) => {
    const t = e.target instanceof Element ? e.target : null;
    root.classList.toggle('is-hover', Boolean(t?.closest(HOVER)));
    root.classList.toggle('is-drag', Boolean(t?.closest('[data-tag-sphere]')));
  });
  document.documentElement.addEventListener('pointerleave', () => root.classList.add('is-hidden'));
  document.documentElement.addEventListener('pointerenter', () => root.classList.remove('is-hidden'));
};
