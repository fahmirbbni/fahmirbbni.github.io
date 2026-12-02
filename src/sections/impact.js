/** Impact: statement words light up as you scroll; stats count up. */
import { onFrame } from '../core/loop.js';
import { scroll } from '../core/scroll.js';
import { clamp } from '../core/math.js';
import { initCounters } from '../effects/counter.js';

export const initImpact = (env) => {
  initCounters(env);
  const statement = document.querySelector('[data-scrub-words]');
  if (!statement || env.reducedMotion) return;

  const words = statement.textContent.trim().split(/\s+/);
  statement.setAttribute('aria-label', words.join(' '));
  statement.textContent = '';
  const spans = words.map((w) => {
    const s = document.createElement('span');
    s.className = 'scrub';
    s.textContent = w;
    s.setAttribute('aria-hidden', 'true');
    statement.append(s, ' ');
    return s;
  });

  const values = new Float32Array(spans.length).fill(-1);
  onFrame(() => {
    const r = statement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > scroll.vh) return;
    const progress = clamp((scroll.vh * 0.85 - r.top) / (r.height + scroll.vh * 0.35));
    const n = spans.length;
    for (let i = 0; i < n; i++) {
      const p = clamp(progress * n * 1.15 - i);
      if (Math.abs(p - values[i]) < 0.01) continue;
      values[i] = p;
      spans[i].style.setProperty('--p', p.toFixed(2));
    }
  });
};
