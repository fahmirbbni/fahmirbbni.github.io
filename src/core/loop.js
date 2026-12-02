/**
 * One requestAnimationFrame loop for the whole site. Every effect registers a
 * tick(time, dt) instead of running its own rAF, and the loop pauses while the
 * tab is hidden.
 */

const tasks = new Set();
let frame = 0;
let last = 0;

const tick = (now) => {
  frame = requestAnimationFrame(tick);
  const dt = Math.min((now - last) / 1000, 1 / 20); // clamp after tab switches / hitches
  last = now;
  const time = now / 1000;
  for (const task of tasks) task(time, dt);
};

const start = () => {
  if (frame) return;
  last = performance.now();
  frame = requestAnimationFrame(tick);
};

const stop = () => {
  cancelAnimationFrame(frame);
  frame = 0;
};

document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

/** Register a per-frame task. Returns an unsubscribe function. */
export const onFrame = (task) => {
  tasks.add(task);
  start();
  return () => tasks.delete(task);
};
