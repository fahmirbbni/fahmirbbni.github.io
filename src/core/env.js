/** Device & preference detection, evaluated once at startup. */

const media = (q) => window.matchMedia(q);

export const env = {
  reducedMotion: media('(prefers-reduced-motion: reduce)').matches,
  finePointer: media('(hover: hover) and (pointer: fine)').matches,
  get isSmall() {
    return window.innerWidth < 768;
  },
  lowPower: (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 8) <= 4,
};

export const supportsWebGL = () => {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
};

/** Breakpoint listener; returns an unsubscribe function. */
export const onMedia = (query, fn) => {
  const mq = media(query);
  const handler = () => fn(mq.matches);
  mq.addEventListener('change', handler);
  handler();
  return () => mq.removeEventListener('change', handler);
};
