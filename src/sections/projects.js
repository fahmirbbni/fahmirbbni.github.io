/** Projects: 3D flip cards that also lean toward the pointer. */

export const initProjects = ({ finePointer }) => {
  for (const card of document.querySelectorAll('[data-flip]')) {
    card.addEventListener('click', () => {
      card.setAttribute('aria-pressed', String(card.getAttribute('aria-pressed') !== 'true'));
    });
    if (!finePointer) continue;
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--hover-y', `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
      card.style.setProperty('--hover-x', `${(0.5 - (e.clientY - r.top) / r.height) * 16}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--hover-x', '0deg');
      card.style.setProperty('--hover-y', '0deg');
    });
  }
};
