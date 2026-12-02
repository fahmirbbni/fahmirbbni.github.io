/** Adds .is-in to [data-reveal], [data-split], [data-split-words] once they enter the viewport. */

const SELECTOR = '[data-reveal], [data-split], [data-split-words]';

export const initReveal = () => {
  const els = [...document.querySelectorAll(SELECTOR)];

  // Stagger siblings that reveal together inside the same section.
  const counters = new Map();
  for (const el of els) {
    const group = el.closest('section') ?? document.body;
    const i = counters.get(group) ?? 0;
    el.style.setProperty('--i', i);
    counters.set(group, i + 1);
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -5% 0px' },
  );
  els.forEach((el) => io.observe(el));
};
