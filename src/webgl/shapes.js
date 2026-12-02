/**
 * Point-cloud generators, one per section. Every generator fills `count`
 * xyz points so any shape can morph into any other on the GPU.
 *
 * Poses place each shape on screen (desktop / mobile) and give it a spin speed.
 */

const TAU = Math.PI * 2;

// Deterministic PRNG so shapes look the same on every load.
const rng = (seed = 1) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const gaussian = (rand) => {
  const u = 1 - rand();
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
};

const make = (count, fn, seed) => {
  const out = new Float32Array(count * 3);
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const [x, y, z] = fn(i, count, rand);
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
};

/** Hero — a softly noisy sphere: a dense shell plus a faint core. */
const sphere = (count) =>
  make(
    count,
    (i, n, rand) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const a = i * Math.PI * (3 - Math.sqrt(5));
      const shell = rand() < 0.85 ? 2 + gaussian(rand) * 0.04 : rand() * 1.8;
      return [Math.cos(a) * r * shell, y * shell, Math.sin(a) * r * shell];
    },
    11,
  );

/** Impact — three tilted orbits around a small core. */
const rings = (count) =>
  make(
    count,
    (i, n, rand) => {
      const ring = i % 4;
      if (ring === 3) {
        const r = Math.cbrt(rand()) * 0.55;
        const t = rand() * TAU;
        const p = Math.acos(2 * rand() - 1);
        return [r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)];
      }
      const radius = [1.5, 2.1, 2.7][ring] + gaussian(rand) * 0.05;
      const tilt = [0.5, -0.9, 1.3][ring];
      const yaw = [0, 1.1, 2.2][ring];
      const a = rand() * TAU;
      let x = Math.cos(a) * radius;
      let y = gaussian(rand) * 0.03;
      let z = Math.sin(a) * radius;
      // tilt around X, then yaw around Y
      [y, z] = [y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)];
      [x, z] = [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)];
      return [x, y, z];
    },
    23,
  );

export const LAYER_COUNT = 5;

/** Architecture — five stacked planes; the layer index is exposed separately. */
const layers = (count) =>
  make(
    count,
    (i, n, rand) => {
      const layer = Math.floor((i / n) * LAYER_COUNT);
      const y = (LAYER_COUNT / 2 - 0.5 - layer) * 0.55;
      const size = 1.7;
      // 30% of points trace the outline so each plane reads as a slab.
      if (rand() < 0.3) {
        const t = rand() * 4;
        const side = Math.floor(t);
        const f = (t - side) * 2 - 1;
        const edge = [
          [f, -1],
          [1, f],
          [-f, 1],
          [-1, -f],
        ][side];
        return [edge[0] * size, y, edge[1] * size];
      }
      return [(rand() * 2 - 1) * size, y + gaussian(rand) * 0.015, (rand() * 2 - 1) * size];
    },
    37,
  );

export const layerIndex = (count) => {
  const out = new Float32Array(count);
  for (let i = 0; i < count; i++) out[i] = Math.floor((i / count) * LAYER_COUNT);
  return out;
};

/** Experience — a double helix timeline with rungs. */
const helix = (count) =>
  make(
    count,
    (i, n, rand) => {
      const t = rand();
      const x = (t - 0.5) * 11;
      const turn = t * TAU * 3.2;
      if (rand() < 0.16) {
        const q = Math.round(t * 48) / 48;
        const qt = q * TAU * 3.2;
        const k = rand() * 2 - 1;
        return [(q - 0.5) * 11, Math.cos(qt) * 1.1 * k, Math.sin(qt) * 1.1 * k];
      }
      const strand = i % 2 ? Math.PI : 0;
      const r = 1.1 + gaussian(rand) * 0.05;
      return [x, Math.cos(turn + strand) * r, Math.sin(turn + strand) * r];
    },
    41,
  );

/** Skills — a three-armed spiral galaxy. */
const galaxy = (count) =>
  make(
    count,
    (i, n, rand) => {
      const r = rand() ** 0.7 * 3.2;
      const arm = (i % 3) * (TAU / 3);
      const a = arm + r * 1.35 + gaussian(rand) * 0.25 * (1 - r / 4);
      const spread = 0.25 * (1 - r / 4);
      return [Math.cos(a) * r + gaussian(rand) * spread, gaussian(rand) * 0.08 * (3.4 - r), Math.sin(a) * r + gaussian(rand) * spread];
    },
    53,
  );

/** Projects — a rippled grid surface. */
const wave = (count) =>
  make(
    count,
    (i, n, rand) => {
      const cols = Math.ceil(Math.sqrt(n * 2));
      const rows = Math.ceil(n / cols);
      const x = ((i % cols) / (cols - 1) - 0.5) * 12 + (rand() - 0.5) * 0.03;
      const z = (Math.floor(i / cols) / (rows - 1) - 0.5) * 6;
      const y = Math.sin(x * 0.7) * Math.cos(z * 0.9) * 0.45 + Math.sin(x * 0.25 + z * 0.5) * 0.3;
      return [x, y, z];
    },
    67,
  );

/** Contact — the monogram, sampled from text drawn on a 2D canvas. */
const monogram = (count, text) => {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 220px Bricolage, system-ui, sans-serif';
  ctx.fillText(text, w / 2, h / 2 + 10);

  const pixels = ctx.getImageData(0, 0, w, h).data;
  const filled = [];
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (pixels[(y * w + x) * 4 + 3] > 128) filled.push(x, y);
    }
  }
  const scale = 5.4 / w;
  return make(
    count,
    (i, n, rand) => {
      const k = Math.floor(rand() * (filled.length / 2)) * 2;
      return [
        (filled[k] - w / 2 + rand() * 2) * scale,
        -(filled[k + 1] - h / 2 + rand() * 2) * scale,
        gaussian(rand) * 0.12,
      ];
    },
    79,
  );
};

const generators = { sphere, rings, layers, helix, galaxy, wave, monogram };

/** Build the positions for every section shape, in section order. */
export const buildShapes = (names, count, { monogramText = 'FR' } = {}) =>
  names.map((name) => (name === 'monogram' ? monogram(count, monogramText) : generators[name](count)));

// x/y offset, uniform scale, rotation (rad), spin speed (rad/s) and particle opacity.
const POSES = {
  sphere: { desktop: { x: 2.3, y: 0.1, s: 1, rx: 0, ry: 0, spin: 0.12, a: 1 }, mobile: { x: 0, y: 1.2, s: 0.8, rx: 0, ry: 0, spin: 0.12, a: 0.8 } },
  rings: { desktop: { x: 3.3, y: 0.5, s: 0.85, rx: 0.3, ry: 0, spin: 0.25, a: 0.9 }, mobile: { x: 0, y: 0.6, s: 0.75, rx: 0.3, ry: 0, spin: 0.25, a: 0.45 } },
  layers: { desktop: { x: 2.5, y: 0, s: 1, rx: 0.55, ry: 0.75, spin: 0, a: 1 }, mobile: { x: 0, y: 2.2, s: 0.7, rx: 0.55, ry: 0.75, spin: 0, a: 0.6 } },
  helix: { desktop: { x: 0, y: -0.2, s: 1, rx: 0, ry: -0.25, spin: 0.2, a: 0.5 }, mobile: { x: 0, y: 0, s: 0.6, rx: 0, ry: 0, spin: 0.2, a: 0.4 } },
  galaxy: { desktop: { x: 2.6, y: -0.2, s: 0.9, rx: 1.05, ry: 0, spin: 0.08, a: 0.55 }, mobile: { x: 0, y: 0, s: 0.8, rx: 0.9, ry: 0, spin: 0.08, a: 0.45 } },
  wave: { desktop: { x: 0, y: -1.8, s: 1, rx: 0.45, ry: 0, spin: 0, a: 0.6 }, mobile: { x: 0, y: -1.5, s: 0.6, rx: 0.5, ry: 0, spin: 0, a: 0.4 } },
  monogram: { desktop: { x: 3.1, y: 0.2, s: 0.9, rx: 0, ry: -0.2, spin: 0, a: 1 }, mobile: { x: 0, y: 2.3, s: 0.6, rx: 0, ry: 0, spin: 0, a: 0.55 } },
};

export const posesFor = (names, mobile) => names.map((n) => POSES[n][mobile ? 'mobile' : 'desktop']);
