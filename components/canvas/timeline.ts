/**
 * The scroll "timeline" — maps the continuous stage value (0 … 5) to every
 * animated property in the scene, so all choreography lives in one place.
 *
 *  0 Liquid   — intact chrome orb, orbiting droplets
 *  1 Fracture — orb burns away, released particles drift into a nebula
 *  2 Orbit    — nebula collapses into a spiral galaxy (camera rises)
 *  3 Vortex   — galaxy is wound into a torus knot
 *  4 Portal   — knot unrolls into the entry portal ring
 *  5 Reform   — the cloud condenses back into the orb
 */

export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function orbDissolve(stage: number) {
  return stage < 2.5 ? smooth(0.04, 0.95, stage) : 1 - smooth(4.2, 4.95, stage);
}

export function dropletPresence(stage: number) {
  return stage < 2.5 ? 1 - smooth(0.05, 0.55, stage) : smooth(4.55, 5.0, stage);
}

type Key = { p: [number, number, number]; l: [number, number, number]; fov: number };

export const CAMERA_KEYS: Key[] = [
  { p: [0, -0.1, 5.3], l: [0, -0.5, 0], fov: 40 },
  { p: [0.2, 0.35, 3.7], l: [0, 0, 0], fov: 46 },
  { p: [0, 4.4, 3.9], l: [0, -0.4, 0], fov: 44 },
  { p: [3.9, 1.1, 3.4], l: [0, 0, 0], fov: 42 },
  { p: [0, 0, 6.3], l: [0, 0, 0], fov: 40 },
  { p: [1.75, -0.2, 5.8], l: [1.75, -0.2, 0], fov: 40 },
];

/** Background tint per stage: [r, g, b] glow added to the void. */
export const BACKDROP_TINTS: [number, number, number][] = [
  [0.9, 1.0, 0.0],
  [1.0, 0.37, 0.12],
  [0.55, 0.45, 1.0],
  [1.0, 0.37, 0.12],
  [0.9, 1.0, 0.0],
  [0.9, 1.0, 0.0],
];
