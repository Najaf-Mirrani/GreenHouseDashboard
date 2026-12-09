/**
 * Deterministic value noise. The same (seed, t) always gives the same value, so the
 * 24-hour history is stable across reloads while still looking like real sensor data.
 */

/** 32-bit integer hash → float in [-1, 1). */
function hash(seed: number, i: number): number {
  let h = (seed * 374761393 + i * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return ((h >>> 0) / 4294967296) * 2 - 1;
}

/** Smooth noise: cosine-interpolated between random values placed every `period` units. */
export function smoothNoise(seed: number, t: number, period: number): number {
  const x = t / period;
  const i = Math.floor(x);
  const f = x - i;
  const w = (1 - Math.cos(f * Math.PI)) / 2;
  return hash(seed, i) * (1 - w) + hash(seed, i + 1) * w;
}

/** Two octaves of smooth noise, roughly in [-1, 1]. */
export function sensorNoise(seed: number, t: number, period: number): number {
  return 0.7 * smoothNoise(seed, t, period) + 0.3 * smoothNoise(seed + 101, t, period / 4);
}

/** Stable string → number seed. */
export function seedFrom(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
