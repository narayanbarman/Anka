// Deterministic seeded PRNG utilities (zero API calls, 100% reproducible)

export function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createRng(seed: number | string): () => number {
  let a = typeof seed === 'string' ? hashString(seed) : seed >>> 0;
  if (a === 0) a = 0x6d2b79f5;
  return function next(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randInt(rng: () => number, min: number, max: number): number {
  if (max <= min) return min;
  return min + Math.floor(rng() * (max - min + 1));
}

export function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

export function shuffle<T>(rng: () => number, items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(Math.round(a * b)) / gcd(a, b);
}

export function roundNum(val: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round((val + Number.EPSILON) * factor) / factor;
}

export function fmt(val: number, decimals = 2): string {
  const r = roundNum(val, decimals);
  if (Number.isInteger(r)) return r.toString();
  return r.toFixed(decimals).replace(/\.?0+$/, '');
}

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDaysAgoKey(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Generates 4 guaranteed unique, realistic MCQ options and returns shuffled options + correctIndex.
 */
export function buildNumericOptions(
  rng: () => number,
  answer: number,
  opts?: {
    unit?: string;
    prefix?: string;
    decimals?: number;
    allowNegative?: boolean;
    step?: number;
  }
): { options: string[]; correctIndex: number } {
  const unit = opts?.unit ?? '';
  const prefix = opts?.prefix ?? '';
  const decimals = opts?.decimals ?? 2;
  const allowNegative = opts?.allowNegative ?? false;
  const cleanAns = roundNum(answer, decimals);

  const absAns = Math.abs(cleanAns);
  const baseStep =
    opts?.step ??
    (Number.isInteger(cleanAns)
      ? absAns < 15
        ? 1
        : absAns < 60
        ? randInt(rng, 2, 5)
        : absAns < 250
        ? pick(rng, [5, 10, 12, 15, 20])
        : absAns < 1000
        ? pick(rng, [10, 20, 25, 40, 50])
        : pick(rng, [50, 100, 120, 150, 200])
      : pick(rng, [0.5, 1, 1.5, 2, 2.5]));

  const candidateNums = new Set<number>([cleanAns]);
  const offsets = shuffle(rng, [
    baseStep,
    -baseStep,
    baseStep * 2,
    -baseStep * 2,
    baseStep * 3,
    Math.max(1, Math.round(absAns * 0.1)),
    -Math.max(1, Math.round(absAns * 0.1)),
    Math.max(1, Math.round(absAns * 0.2)),
    baseStep + 1,
    baseStep + 2,
  ]);

  for (const off of offsets) {
    if (candidateNums.size >= 4) break;
    const val = roundNum(cleanAns + off, decimals);
    if (!allowNegative && val < 0) continue;
    if (val === cleanAns) continue;
    candidateNums.add(val);
  }

  let fallback = 1;
  while (candidateNums.size < 4) {
    const val = roundNum(cleanAns + fallback * (baseStep || 1), decimals);
    candidateNums.add(val);
    fallback++;
  }

  const formatted = Array.from(candidateNums).map((n) => ({
    raw: n,
    label: `${prefix}${fmt(n, decimals)}${unit}`,
  }));

  const shuffled = shuffle(rng, formatted);
  const correctIndex = shuffled.findIndex((item) => item.raw === cleanAns);

  return {
    options: shuffled.map((s) => s.label),
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
  };
}
