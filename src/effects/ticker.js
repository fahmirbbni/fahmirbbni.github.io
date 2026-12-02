/** Rotates through the role titles in the hero. */

export const initTicker = ({ reducedMotion }) => {
  const root = document.querySelector('[data-ticker]');
  if (!root || reducedMotion) return;
  const items = [...root.children];
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    const prev = items[i];
    i = (i + 1) % items.length;
    prev.classList.remove('is-active');
    prev.classList.add('is-leaving');
    items[i].classList.remove('is-leaving');
    items[i].classList.add('is-active');
    setTimeout(() => prev.classList.remove('is-leaving'), 800);
  }, 2600);
};
