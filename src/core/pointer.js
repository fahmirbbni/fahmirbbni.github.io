/** Global pointer position, shared by the cursor, the 3D scene and effects. */

export const pointer = {
  x: window.innerWidth / 2, // client px
  y: window.innerHeight / 2,
  nx: 0, // normalized -1..1 (y up)
  ny: 0,
  lastMove: 0, // performance.now() of last movement
  active: false,
};

const update = (e) => {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.ny = -((e.clientY / window.innerHeight) * 2 - 1);
  pointer.lastMove = performance.now();
  pointer.active = true;
};

window.addEventListener('pointermove', update, { passive: true });
window.addEventListener('pointerdown', update, { passive: true });
document.documentElement.addEventListener('pointerleave', () => (pointer.active = false));
