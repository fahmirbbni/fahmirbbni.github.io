/**
 * Scroll tracking + the section timeline.
 *
 * The timeline turns the page's scroll position into a continuous `stage`
 * value: an integer while a section is "held" on screen, and a fraction while
 * scrolling from one section into the next. The 3D scene morphs on it.
 */
import { clamp, damp, smoothstep } from './math.js';

export const scroll = {
  y: window.scrollY,
  vh: window.innerHeight,
  max: 1,
  velocity: 0, // smoothed px/s
};

let lastY = scroll.y;
let sections = [];
let ranges = [];

const absTop = (el) => el.getBoundingClientRect().top + window.scrollY;

export const measure = () => {
  scroll.vh = window.innerHeight;
  scroll.max = Math.max(1, document.documentElement.scrollHeight - scroll.vh);
  ranges = sections.map((el, i) => {
    const top = absTop(el);
    const height = el.offsetHeight;
    const holdStart = i === 0 ? 0 : top - scroll.vh * 0.15;
    const holdEnd = Math.max(holdStart, top + height - scroll.vh * 0.85);
    return { el, top, height, holdStart, holdEnd };
  });
};

export const initTimeline = (els) => {
  sections = els;
  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(document.body);
  window.addEventListener('resize', measure, { passive: true });
};

/** Continuous section index for a scroll position. */
export const stageAt = (y) => {
  for (let i = 0; i < ranges.length - 1; i++) {
    const a = ranges[i];
    const b = ranges[i + 1];
    if (y <= a.holdEnd) return i;
    if (y < b.holdStart) return i + smoothstep((y - a.holdEnd) / (b.holdStart - a.holdEnd));
  }
  return Math.max(0, ranges.length - 1);
};

/** 0..1 progress through a pinned (sticky) section. */
export const pinProgress = (el) => {
  const r = ranges.find((x) => x.el === el);
  if (!r) return 0;
  return clamp((scroll.y - r.top) / Math.max(1, r.height - scroll.vh));
};

/** Absolute scroll position that corresponds to `p` progress through a pinned section. */
export const pinScrollTo = (el, p) => {
  const r = ranges.find((x) => x.el === el);
  return r ? r.top + p * (r.height - scroll.vh) : 0;
};

window.addEventListener('scroll', () => (scroll.y = window.scrollY), { passive: true });

/** Call once per frame (registered in main.js) to update velocity. */
export const updateScroll = (dt) => {
  const raw = dt > 0 ? (scroll.y - lastY) / dt : 0;
  scroll.velocity = damp(scroll.velocity, raw, 8, dt);
  lastY = scroll.y;
};
