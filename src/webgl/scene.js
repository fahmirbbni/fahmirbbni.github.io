/**
 * The persistent 3D layer behind every section: one Points mesh whose
 * particles morph from shape to shape as `state.stage` changes.
 *
 * Loaded with a dynamic import after first paint, so three.js never blocks
 * the page from rendering.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import vertexShader from './shaders/particles.vert.glsl?raw';
import fragmentShader from './shaders/particles.frag.glsl?raw';
import { buildShapes, layerIndex, posesFor } from './shapes.js';
import { onFrame } from '../core/loop.js';
import { pointer } from '../core/pointer.js';
import { state } from '../core/state.js';
import { damp, lerp } from '../core/math.js';

const CAMERA_Z = 9;

export const createScene = async ({ container, shapeNames, env, monogramText }) => {
  const count = env.isSmall ? 6000 : env.lowPower ? 9000 : 14000;

  // Make sure the display font is ready before sampling the monogram from it.
  await document.fonts?.load('800 100px Bricolage').catch(() => {});

  const renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  container.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 50);
  camera.position.set(0, 0, CAMERA_Z);

  // --- Geometry: every shape becomes a reusable BufferAttribute we can swap in.
  const shapes = buildShapes(shapeNames, count, { monogramText }).map((arr) => new BufferAttribute(arr, 3));
  const layersIndex = shapeNames.indexOf('layers');

  const random = new Float32Array(count * 3);
  for (let i = 0; i < random.length; i++) random[i] = Math.random();

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', shapes[0]);
  geometry.setAttribute('aFrom', shapes[0]);
  geometry.setAttribute('aTo', shapes[1] ?? shapes[0]);
  geometry.setAttribute('aRandom', new BufferAttribute(random, 3));
  geometry.setAttribute('aLayer', new BufferAttribute(layerIndex(count), 1));

  const uniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uSpinFrom: { value: 0 },
    uSpinTo: { value: 0 },
    uLayersFrom: { value: 0 },
    uLayersTo: { value: 0 },
    uLayerSpread: { value: 0 },
    uActiveLayer: { value: -1 },
    uDimOthers: { value: 0 },
    uMouse: { value: new Vector3(99, 99, 0) },
    uMouseForce: { value: 0 },
    uPulse: { value: [0, 0, 0, 99] },
    uSize: { value: env.isSmall ? 22 : 28 },
    uPixelRatio: { value: 1 },
    uMotion: { value: env.reducedMotion ? 0 : 1 },
    uCameraZ: { value: CAMERA_Z },
    uAccent: { value: new Color() },
    uBase: { value: new Color('#dfe6ee') },
    uOpacity: { value: 1 },
  };

  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  // --- Sizing & adaptive quality
  let poses = posesFor(shapeNames, env.isSmall);
  let maxDpr = Math.min(window.devicePixelRatio || 1, env.isSmall ? 1.5 : 1.75);

  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    renderer.setPixelRatio(maxDpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Pull back on tall (portrait) screens so shapes still fit, but only partly — they double as a backdrop there.
    camera.position.z = CAMERA_Z * Math.sqrt(Math.max(1, 0.9 / camera.aspect));
    camera.updateProjectionMatrix();
    uniforms.uCameraZ.value = camera.position.z;
    uniforms.uPixelRatio.value = renderer.getPixelRatio();
    poses = posesFor(shapeNames, env.isSmall);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // --- Helpers
  const ray = new Vector3();
  const toWorld = (nx, ny, out) => {
    ray.set(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
    const dist = -camera.position.z / ray.z;
    return out.copy(camera.position).addScaledVector(ray, dist);
  };
  const pulseOrigin = new Vector3();

  let fromIndex = -1;
  let toIndex = -1;
  let stage = state.stage;
  let tiltX = 0;
  let tiltY = 0;
  let frames = 0;
  let slowFrames = 0;

  onFrame((time, dt) => {
    // Adaptive quality: if the first ~2s run slow, drop the pixel ratio once.
    if (frames < 120) {
      frames++;
      if (dt > 1 / 40) slowFrames++;
      if (frames === 120 && slowFrames > 50 && maxDpr > 1) {
        maxDpr = 1;
        resize();
      }
    }

    stage = damp(stage, state.stage, 5, dt);
    const i = Math.min(Math.floor(stage), shapes.length - 1);
    const j = Math.min(i + 1, shapes.length - 1);
    const t = stage - i;

    if (i !== fromIndex || j !== toIndex) {
      fromIndex = i;
      toIndex = j;
      geometry.setAttribute('aFrom', shapes[i]);
      geometry.setAttribute('aTo', shapes[j]);
      uniforms.uLayersFrom.value = i === layersIndex ? 1 : 0;
      uniforms.uLayersTo.value = j === layersIndex ? 1 : 0;
    }

    const a = poses[i];
    const b = poses[j];
    uniforms.uTime.value = time;
    uniforms.uMorph.value = t;
    uniforms.uSpinFrom.value = env.reducedMotion ? 0 : a.spin;
    uniforms.uSpinTo.value = env.reducedMotion ? 0 : b.spin;
    uniforms.uOpacity.value = lerp(a.a, b.a, t);
    uniforms.uLayerSpread.value = state.layerSpread;
    uniforms.uActiveLayer.value = state.activeLayer;
    uniforms.uDimOthers.value = damp(uniforms.uDimOthers.value, state.activeLayer >= 0 ? 1 : 0, 6, dt);
    uniforms.uAccent.value.setRGB(...state.accent);

    // Pose + pointer parallax
    const motion = env.reducedMotion ? 0 : 1;
    tiltX = damp(tiltX, -pointer.ny * 0.18 * motion, 3, dt);
    tiltY = damp(tiltY, pointer.nx * 0.25 * motion, 3, dt);
    points.position.set(lerp(a.x, b.x, t), lerp(a.y, b.y, t), 0);
    points.scale.setScalar(lerp(a.s, b.s, t));
    points.rotation.set(lerp(a.rx, b.rx, t) + tiltX, lerp(a.ry, b.ry, t) + tiltY, 0);

    // Pointer repulsion fades out when the pointer rests.
    const recent = pointer.active && performance.now() - pointer.lastMove < 1200;
    uniforms.uMouseForce.value = damp(uniforms.uMouseForce.value, recent ? motion : 0, 4, dt);
    toWorld(pointer.nx, pointer.ny, uniforms.uMouse.value);

    // Shockwaves
    const pulse = state.pulses.pop();
    if (pulse) {
      state.pulses.length = 0;
      toWorld((pulse.x / window.innerWidth) * 2 - 1, -((pulse.y / window.innerHeight) * 2 - 1), pulseOrigin);
      uniforms.uPulse.value = [pulseOrigin.x, pulseOrigin.y, 0, 0];
    } else {
      uniforms.uPulse.value[3] += dt;
    }

    renderer.render(scene, camera);
  });

  container.classList.add('is-ready');
};
