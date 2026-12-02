/**
 * Architecture: a pinned section. Scrolling walks through the five layers;
 * the active layer is mirrored in the 3D scene (state.activeLayer), and
 * hovering a layer name lights up its plane.
 */
import { onFrame } from '../core/loop.js';
import { pinProgress, pinScrollTo } from '../core/scroll.js';
import { state } from '../core/state.js';
import { damp } from '../core/math.js';

export const initArchitecture = (env) => {
  const section = document.getElementById('architecture');
  if (!section) return;
  const items = [...section.querySelectorAll('[data-layer]')];
  const count = items.length;
  const pinned = () => window.innerWidth >= 900;

  let scrollActive = 0;
  let hover = -1;
  let spread = 0;

  const paint = () => {
    const active = pinned() ? scrollActive : hover === -1 ? -1 : hover;
    items.forEach((li, i) => {
      li.classList.toggle('is-active', i === active);
      li.classList.toggle('is-hover', i === hover);
    });
  };

  items.forEach((li, i) => {
    const btn = li.querySelector('[data-layer-btn]');
    const enter = () => {
      hover = i;
      paint();
    };
    const leave = () => {
      hover = -1;
      paint();
    };
    btn.addEventListener('pointerenter', enter);
    btn.addEventListener('pointerleave', leave);
    btn.addEventListener('focus', enter);
    btn.addEventListener('blur', leave);
    btn.addEventListener('click', () => {
      if (!pinned()) return;
      const top = pinScrollTo(section, (i + 0.5) / count);
      window.scrollTo({ top, behavior: env.reducedMotion ? 'auto' : 'smooth' });
    });
  });

  onFrame((_, dt) => {
    const p = pinProgress(section);
    const next = Math.min(count - 1, Math.floor(p * count));
    if (next !== scrollActive) {
      scrollActive = next;
      paint();
    }
    const near = Math.abs(state.stage - 2) < 0.99;
    spread = damp(spread, near ? 0.35 + p * 0.65 : 0, 4, dt);
    state.layerSpread = spread;
    state.activeLayer = hover !== -1 ? hover : near ? scrollActive : -1;
  });
};
