/** Elements with [data-magnetic] lean toward the pointer while it is near. */

const STRENGTH = 0.35;

export const initMagnetic = () => {
  for (const el of document.querySelectorAll('[data-magnetic]')) {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.setProperty('--tx', `${dx * STRENGTH}px`);
      el.style.setProperty('--ty', `${dy * STRENGTH}px`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--tx', '0px');
      el.style.setProperty('--ty', '0px');
    });
  }
};
