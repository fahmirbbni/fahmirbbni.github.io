/**
 * Draggable 3D tag cloud. Tags sit on a Fibonacci sphere; dragging adds
 * angular velocity that decays with inertia. Pure CSS transforms, no WebGL.
 */
import { onFrame } from '../core/loop.js';

export const createTagSphere = (root, { reducedMotion, onPick }) => {
  const tags = [...root.querySelectorAll('.sphere__tag')];
  const n = tags.length;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const points = tags.map((_, i) => {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = i * golden;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });

  let radius = 0;
  const resize = () => (radius = root.clientWidth * 0.38);
  new ResizeObserver(resize).observe(root);
  resize();

  let rotX = 0.3;
  let rotY = 0;
  let velX = 0;
  let velY = reducedMotion ? 0 : 0.25;
  let dragging = false;
  let moved = 0;
  let last = { x: 0, y: 0 };

  root.addEventListener('pointerdown', (e) => {
    dragging = true;
    moved = 0;
    last = { x: e.clientX, y: e.clientY };
    root.setPointerCapture(e.pointerId);
    root.classList.add('is-dragging');
  });

  root.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - last.x;
    const dy = e.clientY - last.y;
    moved += Math.abs(dx) + Math.abs(dy);
    velY = dx * 0.35;
    velX = -dy * 0.35;
    last = { x: e.clientX, y: e.clientY };
  });

  const release = (e) => {
    if (!dragging) return;
    dragging = false;
    root.classList.remove('is-dragging');
    // A press without movement is a pick: find the tag under the pointer.
    if (moved < 6) {
      const hit = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.classList?.contains('sphere__tag'));
      if (hit) onPick(Number(hit.dataset.group));
    }
  };
  root.addEventListener('pointerup', release);
  root.addEventListener('pointercancel', release);

  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);

  onFrame((_, dt) => {
    if (!visible) return;
    if (!dragging) {
      // Ease back toward a gentle idle spin.
      velX *= 0.95;
      velY = velY * 0.95 + (reducedMotion ? 0 : 0.25) * 0.05;
    }
    rotX += velX * dt;
    rotY += velY * dt;

    const cx = Math.cos(rotX);
    const sx = Math.sin(rotX);
    const cy = Math.cos(rotY);
    const sy = Math.sin(rotY);

    for (let i = 0; i < n; i++) {
      const [x0, y0, z0] = points[i];
      // Rotate around Y, then X.
      const x1 = x0 * cy + z0 * sy;
      const z1 = -x0 * sy + z0 * cy;
      const y2 = y0 * cx - z1 * sx;
      const z2 = y0 * sx + z1 * cx;
      const depth = (z2 + 1) / 2; // 0 back .. 1 front
      const el = tags[i];
      el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${(x1 * radius).toFixed(1)}px, ${(y2 * radius).toFixed(1)}px, ${(z2 * radius).toFixed(1)}px)`;
      el.style.opacity = (0.25 + depth * 0.75).toFixed(2);
      el.style.zIndex = String(Math.round(depth * 100));
    }
  });

  return {
    highlight(group) {
      tags.forEach((t) => t.classList.toggle('is-lit', Number(t.dataset.group) === group));
      velY += 1.5; // a little spin as feedback
    },
  };
};
