/**
 * Target formations for the morphing particle field.
 * Each formation is a Float32Array of xyz positions, one per particle.
 * Index order matches the scroll "stages":
 *   0 sphere (molten orb shell)  1 nebula  2 galaxy  3 torus knot  4 portal ring
 * Stage 5 re-uses the sphere so the cloud condenses back into the orb.
 */

export type Formations = {
  sphere: Float32Array;
  nebula: Float32Array;
  galaxy: Float32Array;
  knot: Float32Array;
  ring: Float32Array;
  random: Float32Array; // vec4 per particle: stagger, size, color, speed
};

// Small deterministic PRNG so the formations are identical between renders.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export function createFormations(count: number, seed = 7): Formations {
  const rand = mulberry32(seed);
  const sphere = new Float32Array(count * 3);
  const nebula = new Float32Array(count * 3);
  const galaxy = new Float32Array(count * 3);
  const knot = new Float32Array(count * 3);
  const ring = new Float32Array(count * 3);
  const random = new Float32Array(count * 4);

  // Nebula cluster centres
  const clusters = Array.from({ length: 7 }, () => {
    const th = rand() * Math.PI * 2;
    const ph = Math.acos(2 * rand() - 1);
    const r = 0.9 + rand() * 1.4;
    return [
      Math.sin(ph) * Math.cos(th) * r,
      Math.cos(ph) * r * 0.7,
      Math.sin(ph) * Math.sin(th) * r,
      0.35 + rand() * 0.6,
    ];
  });

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;

    // --- Sphere shell (matches the chrome orb, radius ~1) -------------------
    {
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const r = 1.0 + Math.abs(gaussian(rand)) * 0.012;
      sphere[i3] = s * Math.cos(th) * r;
      sphere[i3 + 1] = u * r;
      sphere[i3 + 2] = s * Math.sin(th) * r;
    }

    // --- Nebula: clumpy volumetric haze --------------------------------------
    {
      if (rand() < 0.62) {
        const c = clusters[Math.floor(rand() * clusters.length)];
        nebula[i3] = c[0] + gaussian(rand) * c[3];
        nebula[i3 + 1] = c[1] + gaussian(rand) * c[3] * 0.8;
        nebula[i3 + 2] = c[2] + gaussian(rand) * c[3];
      } else {
        const u = rand() * 2 - 1;
        const th = rand() * Math.PI * 2;
        const s = Math.sqrt(1 - u * u);
        const r = 0.6 + Math.pow(rand(), 0.6) * 3.0;
        nebula[i3] = s * Math.cos(th) * r;
        nebula[i3 + 1] = u * r * 0.75;
        nebula[i3 + 2] = s * Math.sin(th) * r;
      }
    }

    // --- Galaxy: 4-arm logarithmic spiral with a hot core ---------------------
    {
      const arms = 4;
      const arm = Math.floor(rand() * arms);
      const r = Math.pow(rand(), 1.7) * 3.4 + 0.05;
      const spin = r * 1.45;
      const angle = (arm / arms) * Math.PI * 2 + spin;
      const spread = 0.08 + r * 0.16;
      galaxy[i3] = Math.cos(angle) * r + gaussian(rand) * spread;
      galaxy[i3 + 1] = gaussian(rand) * (0.05 + 0.18 * Math.exp(-r * 1.4));
      galaxy[i3 + 2] = Math.sin(angle) * r + gaussian(rand) * spread;
    }

    // --- Torus knot (p=2, q=3) with a fuzzy tube ------------------------------
    {
      const t = rand() * Math.PI * 2;
      const p = 2;
      const q = 3;
      const R = 1.25;
      const tube = 0.2;
      const pos = (tt: number) => {
        const cq = Math.cos(q * tt);
        const rr = R + 0.5 * cq;
        return [rr * Math.cos(p * tt), 0.5 * Math.sin(q * tt) * 1.6, rr * Math.sin(p * tt)];
      };
      const a = pos(t);
      const b = pos(t + 0.001);
      // Build a frame around the tangent
      const T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const tl = Math.hypot(T[0], T[1], T[2]) || 1;
      T[0] /= tl; T[1] /= tl; T[2] /= tl;
      let N = [-T[2], 0, T[0]];
      const nl = Math.hypot(N[0], N[1], N[2]) || 1;
      N = [N[0] / nl, N[1] / nl, N[2] / nl];
      const B = [
        T[1] * N[2] - T[2] * N[1],
        T[2] * N[0] - T[0] * N[2],
        T[0] * N[1] - T[1] * N[0],
      ];
      const ang = rand() * Math.PI * 2;
      const rad = tube * Math.sqrt(rand()) * (0.55 + 0.45 * rand());
      knot[i3] = a[0] + (N[0] * Math.cos(ang) + B[0] * Math.sin(ang)) * rad;
      knot[i3 + 1] = a[1] + (N[1] * Math.cos(ang) + B[1] * Math.sin(ang)) * rad;
      knot[i3 + 2] = a[2] + (N[2] * Math.cos(ang) + B[2] * Math.sin(ang)) * rad;
    }

    // --- Portal: bright ring + swirling event-horizon disc ------------------
    {
      const th = rand() * Math.PI * 2;
      if (rand() < 0.72) {
        const r = 2.05 + gaussian(rand) * 0.055;
        ring[i3] = Math.cos(th) * r + gaussian(rand) * 0.03;
        ring[i3 + 1] = Math.sin(th) * r + gaussian(rand) * 0.03;
        ring[i3 + 2] = gaussian(rand) * 0.06;
      } else {
        const r = 0.15 + Math.pow(rand(), 0.55) * 1.85;
        ring[i3] = Math.cos(th) * r;
        ring[i3 + 1] = Math.sin(th) * r;
        ring[i3 + 2] = gaussian(rand) * 0.03 - (2.0 - r) * 0.35;
      }
    }

    random[i * 4] = rand();
    random[i * 4 + 1] = rand();
    random[i * 4 + 2] = rand();
    random[i * 4 + 3] = rand();
  }

  return { sphere, nebula, galaxy, knot, ring, random };
}
