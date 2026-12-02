/**
 * Shared, mutable state that lets sections talk to each other and to the 3D
 * scene without importing one another. Writers: section controllers.
 * Reader: src/webgl/scene.js (every frame).
 */
export const state = {
  stage: 0, // continuous section position, e.g. 2.4 = 40% from section 2 to 3
  accent: [0.43, 0.95, 0.78], // current accent as linear-ish RGB 0..1
  activeLayer: -1, // architecture layer to highlight (-1 = none)
  layerSpread: 0, // 0..1 how far apart the 3D layers are
  pulses: [], // queue of { x, y } in client pixels, consumed by the scene
};

/** Ask the 3D scene to emit a shockwave from a point on screen. */
export const pulseAt = (x, y) => {
  state.pulses.push({ x, y });
  if (state.pulses.length > 4) state.pulses.shift();
};
