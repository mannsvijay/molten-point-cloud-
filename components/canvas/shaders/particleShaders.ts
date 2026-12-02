import { simplexNoise } from "./noise";

/**
 * Morphing particle field.
 * Every particle carries five target positions (sphere, nebula, galaxy, knot,
 * ring). The vertex shader blends between the two formations around the
 * current stage with per-particle staggering and mid-flight turbulence.
 */
export const particleVertexShader = /* glsl */ `
uniform float uTime;
uniform float uStage;
uniform float uDissolve;
uniform float uOrbRotation;
uniform float uPixelRatio;
uniform float uSize;
uniform vec3 uMouse;
uniform float uMouseStrength;
uniform float uTurb;
uniform float uAudio;
uniform float uKick;

attribute vec3 aNebula;
attribute vec3 aGalaxy;
attribute vec3 aKnot;
attribute vec3 aRing;
attribute vec4 aRandom;

varying vec3 vColor;
varying float vAlpha;

${simplexNoise}

const vec3 SUL = vec3(0.894, 1.0, 0.0);
const vec3 SAF = vec3(1.0, 0.373, 0.122);
const vec3 WHT = vec3(1.0, 0.96, 0.88);
const vec3 EMB = vec3(1.0, 0.12, 0.03);
const vec3 ION = vec3(0.55, 0.5, 1.0);

vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 rotX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
vec2 rot2(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }

vec3 shapePos(int i) {
  float t = uTime;
  if (i == 0 || i == 5) {
    return rotY(position * 1.015, uOrbRotation);
  }
  if (i == 1) {
    vec3 p = rotY(aNebula, t * 0.04);
    vec3 q = p * 0.55 + vec3(t * 0.06);
    p += vec3(snoise(q), snoise(q + 7.1), snoise(q + 13.7)) * 0.22;
    return p;
  }
  if (i == 2) {
    float r = length(aGalaxy.xz);
    return rotY(aGalaxy, t * (0.42 / (r + 0.55)));
  }
  if (i == 3) {
    return rotY(rotX(aKnot, 0.45), t * 0.16);
  }
  vec3 p = aRing;
  float r = length(p.xy);
  float spin = r < 1.98 ? t * (0.9 / (r + 0.25)) : t * 0.1;
  p.xy = rot2(p.xy, spin);
  return p;
}

vec3 shapeColor(int i, vec3 p, float n) {
  if (i == 0 || i == 5) return mix(SAF, SUL, n);
  if (i == 1) return mix(mix(EMB, SAF, aRandom.z), WHT, step(0.93, aRandom.z));
  if (i == 2) {
    float r = length(p.xz);
    vec3 c = mix(WHT, SAF, smoothstep(0.0, 1.1, r));
    c = mix(c, ION, smoothstep(1.6, 3.2, r) * step(0.55, aRandom.z));
    return mix(c, SUL, smoothstep(2.4, 3.4, r) * step(aRandom.z, 0.55));
  }
  if (i == 3) {
    float a = atan(p.z, p.x);
    return mix(SUL, SAF, 0.5 + 0.5 * sin(a * 3.0 + uTime * 1.2 + p.y * 2.0));
  }
  float r = length(p.xy);
  return r > 1.9 ? mix(SUL, WHT, step(0.8, aRandom.z)) : mix(EMB, SAF, r / 2.0);
}

void main() {
  float s = clamp(uStage, 0.0, 5.0);
  int i0 = int(floor(s));
  int i1 = min(i0 + 1, 5);
  float f = s - float(i0);
  if (i0 >= 5) { i0 = 5; i1 = 5; f = 0.0; }

  // Release order shared with the orb's burn pattern.
  float n = dissolveField(normalize(position));
  float burn = clamp((dissolveThreshold(uDissolve) - n) / 0.3, 0.0, 1.0);

  float ff;
  float alpha = 1.0;
  if (i0 == 0) {
    ff = smoothstep(0.0, 1.0, burn);
    alpha = smoothstep(0.0, 0.1, burn);
  } else if (i0 >= 4) {
    ff = i0 == 5 ? 1.0 : 1.0 - smoothstep(0.0, 1.0, burn);
    alpha = smoothstep(0.0, 0.1, burn);
  } else {
    float st = aRandom.x * 0.45;
    ff = smoothstep(st, st + 0.55, f);
  }

  vec3 a = shapePos(i0);
  vec3 b = shapePos(i1);
  vec3 p = mix(a, b, ff);

  // Mid-flight turbulence — particles swirl while travelling.
  float mid = sin(ff * 3.14159);
  vec3 np = p * 0.6 + vec3(uTime * 0.12, -uTime * 0.08, uTime * 0.1);
  vec3 turb = vec3(snoise(np), snoise(np + 17.3), snoise(np + 31.7));
  p += turb * (mid * 0.6 + uTurb);

  // Cursor repulsion field.
  vec3 d = p - uMouse;
  float dl = length(d);
  float push = smoothstep(1.2, 0.0, dl) * uMouseStrength;
  p += (d / max(dl, 1e-3)) * push * 0.55;

  // Audio pulse.
  p *= 1.0 + uKick * 0.05 * (0.4 + aRandom.w);

  vec3 col = mix(shapeColor(i0, a, n), shapeColor(i1, b, n), ff);
  float bright = 1.6 + mid * 1.2 + uKick * 0.9 + push * 1.5;
  vColor = col * bright;
  vAlpha = alpha;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float base = mix(0.55, 2.1, pow(aRandom.y, 4.0));
  float twinkle = 0.72 + 0.28 * sin(uTime * (1.5 + aRandom.w * 3.0) + aRandom.z * 40.0);
  gl_PointSize = alpha < 0.002 ? 0.0 : uSize * base * twinkle * uPixelRatio / max(-mv.z, 0.1);
}
`;

export const particleFragmentShader = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float glow = pow(1.0 - d * 2.0, 2.2);
  float core = smoothstep(0.16, 0.0, d);
  gl_FragColor = vec4(vColor * (glow + core * 1.6), glow * vAlpha);
}
`;
