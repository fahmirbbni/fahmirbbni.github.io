uniform vec3 uAccent;
uniform vec3 uBase;
uniform float uOpacity;
uniform float uDimOthers; // 1 while a layer is highlighted

varying float vAlpha;
varying float vHighlight;
varying float vLayerWeight;
varying float vTint;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float alpha = smoothstep(0.5, 0.05, d);
  if (alpha < 0.01) discard;

  // Roughly 45% of particles carry the section accent; the highlighted layer glows.
  vec3 color = mix(uBase, uAccent, step(0.55, vTint));
  color = mix(color, uAccent * 1.5, vHighlight);

  // While a layer is highlighted, fade the others back.
  float dim = 1.0 - uDimOthers * vLayerWeight * (1.0 - vHighlight) * 0.65;
  gl_FragColor = vec4(color, alpha * vAlpha * uOpacity * dim);
}
