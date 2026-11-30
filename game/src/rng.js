// Small seeded random source so staged scenes repeat exactly.
export function mulberry32(seed) {
  let state = (seed >>> 0) || 1;
  return function nextValue() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Rng {
  constructor(seed = 12345) {
    this.next = mulberry32(seed);
    this.seed = seed;
  }
  range(lo, hi) {
    return lo + this.next() * (hi - lo);
  }
  int(lo, hi) {
    return Math.floor(this.range(lo, hi + 1));
  }
  chance(p) {
    return this.next() < p;
  }
  pick(list) {
    return list[Math.floor(this.next() * list.length) % list.length];
  }
  sign() {
    return this.next() < 0.5 ? -1 : 1;
  }
}
