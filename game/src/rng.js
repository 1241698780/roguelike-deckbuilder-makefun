// EMBERFALL — deterministic seeded randomness.
// Every run is reproducible from a single seed. The generator is a
// mulberry32-style PRNG: small, fast, and stable across engines.

// Turn any string or number into a uint32 seed. FNV-1a plus a final
// avalanche, so "ember" and "ember " produce very different streams.
export function hashSeed(value) {
  const text = String(value);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

export function createRng(seed) {
  let state = hashSeed(seed);

  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1) >>> 0;
    t ^= (t + Math.imul(t ^ (t >>> 7), t | 61)) >>> 0;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function int(min, max) {
    const lo = Math.ceil(Math.min(min, max));
    const hi = Math.floor(Math.max(min, max));
    if (hi < lo) return lo;
    return lo + Math.floor(next() * (hi - lo + 1));
  }

  function pick(array) {
    if (!Array.isArray(array) || array.length === 0) return undefined;
    return array[int(0, array.length - 1)];
  }

  // Fisher-Yates on a copy; the input array is never mutated.
  function shuffle(array) {
    const copy = Array.isArray(array) ? array.slice() : [];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = int(0, i);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function chance(p) {
    return next() < p;
  }

  // Weighted choice over [value, weight] pairs. Non-positive weights are
  // ignored. Returns undefined only when nothing has a positive weight.
  function weighted(pairs) {
    if (!Array.isArray(pairs) || pairs.length === 0) return undefined;
    let total = 0;
    for (const pair of pairs) {
      if (pair && Number.isFinite(pair[1]) && pair[1] > 0) total += pair[1];
    }
    if (total <= 0) return undefined;
    let roll = next() * total;
    for (const pair of pairs) {
      if (!pair || !Number.isFinite(pair[1]) || pair[1] <= 0) continue;
      roll -= pair[1];
      if (roll < 0) return pair[0];
    }
    // Floating-point dust: fall back to the last positive-weight value.
    for (let i = pairs.length - 1; i >= 0; i -= 1) {
      const pair = pairs[i];
      if (pair && Number.isFinite(pair[1]) && pair[1] > 0) return pair[0];
    }
    return undefined;
  }

  return { next, int, pick, shuffle, chance, weighted };
}
