// Seeded randomness: one stream per run, so a seed always deals the same route.

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Rng {
  constructor(seedText) {
    this.state = hashSeed(String(seedText)) || 1;
  }
  next() {
    // mulberry32
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(lo, hi) { // inclusive both ends
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }
  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }
  chance(p) {
    return this.next() < p;
  }
  shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
}

export function randomSeedText(rng) {
  const words = ['amber', 'brisk', 'cedar', 'dawn', 'ember', 'fable', 'gale', 'harbor',
    'ivory', 'juniper', 'kite', 'lumen', 'meadow', 'north', 'opal', 'postmark',
    'quill', 'ridge', 'saffron', 'tide', 'umber', 'velvet', 'willow', 'yonder'];
  return `${rng.pick(words)}-${rng.pick(words)}-${rng.int(10, 99)}`;
}
