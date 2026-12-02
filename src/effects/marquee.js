/** Infinite marquee that speeds up and skews with scroll velocity. */
import { onFrame } from '../core/loop.js';
import { scroll } from '../core/scroll.js';
import { clamp, damp } from '../core/math.js';

export const initMarquee = ({ reducedMotion }) => {
  const root = document.querySelector('[data-marquee]');
  if (!root || reducedMotion) return;
  const track = root.querySelector('.marquee__track');
  const group = track.firstElementChild;

  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);

  let x = 0;
  let skew = 0;
  onFrame((_, dt) => {
    if (!visible) return;
    const v = scroll.velocity;
    x -= (60 + Math.abs(v) * 0.35) * dt * (v < -5 ? -1 : 1);
    const w = group.offsetWidth;
    if (x <= -w) x += w;
    if (x > 0) x -= w;
    skew = damp(skew, clamp(v * 0.004, -5, 5), 6, dt);
    track.style.setProperty('--mx', `${x.toFixed(1)}px`);
    root.style.setProperty('--skew', skew.toFixed(3));
  });
};
