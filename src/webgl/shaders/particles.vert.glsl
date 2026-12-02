// Morphs every particle from shape A (aFrom) to shape B (aTo), then applies
// pointer repulsion and click shockwaves in world space.

uniform float uTime;
uniform float uMorph;        // 0..1 between aFrom and aTo
uniform float uSpinFrom;     // rad/s spin of shape A around its Y axis
uniform float uSpinTo;
uniform float uLayersFrom;   // 1 when shape A is the architecture layers
uniform float uLayersTo;
uniform float uLayerSpread;  // extra gap between layers
uniform float uActiveLayer;  // highlighted layer, -1 = none
uniform vec3  uMouse;        // pointer projected onto the z=0 plane
uniform float uMouseForce;
uniform vec4  uPulse;        // xyz origin, w age in seconds
uniform float uSize;
uniform float uPixelRatio;
uniform float uMotion;       // 0 with reduced motion
uniform float uCameraZ;      // camera distance, so fading and sizing hold on any aspect ratio

attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec3 aRandom;
attribute float aLayer;

varying float vAlpha;
varying float vHighlight;
varying float vLayerWeight;
varying float vTint;

vec3 rotateY(vec3 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
}

void main() {
  vec3 a = rotateY(aFrom, uTime * uSpinFrom);
  vec3 b = rotateY(aTo, uTime * uSpinTo);

  float lift = (2.0 - aLayer) * uLayerSpread * 0.45;
  a.y += lift * uLayersFrom;
  b.y += lift * uLayersTo;

  // Stagger the morph per particle, and scatter them mid-flight.
  float t = clamp((uMorph - aRandom.x * 0.35) / 0.65, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 p = mix(a, b, t);
  p += (aRandom - 0.5) * 2.4 * sin(t * 3.14159) * uMotion;

  // Idle breathing.
  p += 0.035 * vec3(
    sin(uTime * 0.9 + aRandom.y * 40.0),
    cos(uTime * 0.7 + aRandom.z * 40.0),
    sin(uTime * 0.8 + aRandom.x * 40.0)
  ) * uMotion;

  vec4 world = modelMatrix * vec4(p, 1.0);

  // Pointer repulsion.
  vec3 away = world.xyz - uMouse;
  float d = length(away.xy);
  float push = smoothstep(1.6, 0.0, d) * uMouseForce;
  world.xy += normalize(away.xy + 0.0001) * push * 0.9;
  world.z += push * 0.9;

  // Shockwave ring expanding from the pulse origin.
  vec3 fromPulse = world.xyz - uPulse.xyz;
  float pd = length(fromPulse);
  float ring = exp(-pow((pd - uPulse.w * 7.0) * 1.6, 2.0)) * exp(-uPulse.w * 1.4);
  world.xyz += normalize(fromPulse + 0.0001) * ring * 0.9;

  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;

  float layerWeight = mix(uLayersFrom, uLayersTo, t);
  vLayerWeight = layerWeight;
  vHighlight = step(abs(aLayer - uActiveLayer), 0.5) * layerWeight;
  vTint = aRandom.z;
  vAlpha = smoothstep(uCameraZ + 9.0, uCameraZ - 5.0, -mv.z) * (0.55 + aRandom.y * 0.45) + ring * 0.6 + push * 0.4;

  gl_PointSize = uSize * uPixelRatio * (0.55 + aRandom.y * 0.9) * (1.0 + vHighlight * 0.6 + ring) * (uCameraZ / 9.0) / -mv.z;
}
