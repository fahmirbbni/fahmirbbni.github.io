/** Count-up numbers for [data-count] when they scroll into view. */

const easeOutExpo = (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t));

const run = (el, duration = 1800) => {
  const target = Number(el.dataset.count);
  const { prefix = '', suffix = '' } = el.dataset;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    el.textContent = `${prefix}${Math.round(target * easeOutExpo(t))}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

export const initCounters = ({ reducedMotion }) => {
  if (reducedMotion) return; // numbers are already rendered in the HTML
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        run(entry.target);
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll('[data-count]').forEach((el) => {
    el.textContent = `${el.dataset.prefix ?? ''}0${el.dataset.suffix ?? ''}`;
    io.observe(el);
  });
};
