import { CHAPTER_MAP, getDifficultyTier } from '../data/chapters';
import type { GeneratedQuestion } from '../types/math';
import { buildNumericOptions, fmt, gcd, lcm, pick, randInt, roundNum } from './prng';

export interface RawQ {
  questionEn: string;
  questionBn: string;
  options: string[];
  correctIndex: number;
  formula: string;
  explanationBn: string;
  trickBn: string;
}

export type ChapterGeneratorFn = (rng: () => number, level: number, qIdx: number) => RawQ;

export function makeQuestion(
  chapterId: string,
  level: number,
  qIdx: number,
  raw: RawQ,
  idPrefix?: string
): GeneratedQuestion {
  const meta = CHAPTER_MAP[chapterId];
  const tier = getDifficultyTier(level);
  return {
    id: idPrefix ?? `${chapterId}-L${level}-Q${qIdx}`,
    chapterId,
    chapterNameEn: meta.nameEn,
    chapterNameBn: meta.nameBn,
    level,
    difficultyLabel: tier.nameEn,
    ...raw,
  };
}

function trailingZeros(n: number): number {
  let count = 0;
  let div = 5;
  while (div <= n) {
    count += Math.floor(n / div);
    div *= 5;
  }
  return count;
}

// 1. Number System (7 templates)
const genNumberSystem: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 9;
  if (mode === 7) {
    // AP nth term
    const a = randInt(rng, 2, 18);
    const d = randInt(rng, 2, 9);
    const n = randInt(rng, 10, 28 + Math.floor(level / 3));
    const ans = a + (n - 1) * d;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: d });
    return {
      questionEn: `Find the ${n}th term of the arithmetic progression: ${a}, ${a + d}, ${a + 2 * d}, ...`,
      questionBn: `${a}, ${a + d}, ${a + 2 * d}, ... সমান্তর প্রগতির ${n}তম পদটি কত?`,
      options,
      correctIndex,
      formula: 'T_n = a + (n − 1)d',
      explanationBn: `এখানে প্রথম পদ a = ${a}, সাধারণ অন্তর d = ${d}। তাই ${n}তম পদ = ${a} + (${n} − 1)×${d} = ${ans}।`,
      trickBn: 'প্রথম পদ + (পদ সংখ্যা − ১) × পার্থক্য।',
    };
  }
  if (mode === 8) {
    // Sum of first n odd numbers = n^2
    const n = randInt(rng, 8, 35 + Math.floor(level / 2));
    const ans = n * n;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: n });
    return {
      questionEn: `Find the sum of the first ${n} odd natural numbers.`,
      questionBn: `প্রথম ${n}টি বিজোড় স্বাভাবিক সংখ্যার যোগফল কত?`,
      options,
      correctIndex,
      formula: 'Sum of first n odd numbers = n²',
      explanationBn: `প্রথম ${n}টি বিজোড় সংখ্যার যোগফল = ${n}² = ${ans}।`,
      trickBn: 'যতগুলো বিজোড় সংখ্যা বলবে, তার সরাসরি বর্গ (n²) করুন!',
    };
  }
  if (mode === 0) {
    const n = randInt(rng, 10 + level, 30 + level * 2);
    const ans = (n * (n + 1)) / 2;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0 });
    return {
      questionEn: `Find the sum of the first ${n} natural numbers.`,
      questionBn: `প্রথম ${n}টি স্বাভাবিক সংখ্যার যোগফল কত?`,
      options,
      correctIndex,
      formula: 'Sum = n(n + 1) / 2',
      explanationBn: `সূত্র অনুযায়ী, প্রথম ${n}টি স্বাভাবিক সংখ্যার যোগফল = ${n} × (${n} + 1) / 2 = ${n} × ${n + 1} / 2 = ${ans}।`,
      trickBn: 'n এবং (n+1) এর মধ্যে যেটি জোড় তাকে ২ দিয়ে ভাগ করে অপরটি দিয়ে গুণ করুন।',
    };
  }
  if (mode === 1) {
    const base = pick(rng, [2, 3, 4, 7, 8, 9]) + randInt(rng, 0, Math.min(9, Math.floor(level / 4))) * 10;
    const exp = randInt(rng, 14 + level, 65 + level * 4);
    const last = base % 10;
    const rem = exp % 4 === 0 ? 4 : exp % 4;
    const ans = Math.pow(last, rem) % 10;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 1 });
    return {
      questionEn: `What is the unit digit of (${base})^${exp}?`,
      questionBn: `(${base})^${exp} এর এককের অঙ্কটি কত?`,
      options,
      correctIndex,
      formula: 'Unit Digit Cyclicity = 4 (divide power by 4)',
      explanationBn: `ভিত্তির এককের অঙ্ক ${last}। ঘাত ${exp}-কে ৪ দিয়ে ভাগ করলে ভাগশেষ থাকে ${exp % 4} (ভাগশেষ ০ হলে ৪ ধরা হয়)। তাই ${last}^${rem} = ${Math.pow(last, rem)}, যার এককের অঙ্ক ${ans}।`,
      trickBn: 'যেকোনো ঘাতকে ৪ দিয়ে ভাগ করুন; ভাগশেষ ০ হলে ঘাত হিসেবে ৪ বসান।',
    };
  }
  if (mode === 2) {
    const count = pick(rng, [3, 5, 7]);
    const mid = randInt(rng, 14 + level, 48 + level * 2);
    const isEven = rng() > 0.5;
    const step = isEven ? 2 : 1;
    const total = count * mid;
    const largest = mid + Math.floor(count / 2) * step;
    const startVal = mid - Math.floor(count / 2) * step;
    const parityEn = startVal % 2 === 0 ? 'even' : 'odd';
    const parityBn = startVal % 2 === 0 ? 'জোড়' : 'বিজোড়';
    const finalLabelEn = isEven ? `consecutive ${parityEn} numbers` : 'consecutive integers';
    const finalLabelBn = isEven ? `পরপর ${parityBn}` : 'পরপর স্বাভাবিক';
    const { options, correctIndex } = buildNumericOptions(rng, largest, { decimals: 0, step: isEven ? 2 : 1 });
    return {
      questionEn: `The sum of ${count} ${finalLabelEn} is ${total}. What is the largest number?`,
      questionBn: `${count}টি ${finalLabelBn} সংখ্যার যোগফল ${total} হলে বৃহত্তম সংখ্যাটি কত?`,
      options,
      correctIndex,
      formula: 'Middle Number = Sum / Count',
      explanationBn: `মাঝের সংখ্যাটি = ${total} ÷ ${count} = ${mid}। তাই বৃহত্তম সংখ্যাটি = ${mid} + ${Math.floor(count / 2) * step} = ${largest}।`,
      trickBn: 'মোট যোগফলকে সংখ্যার গণনা দিয়ে ভাগ করলেই সরাসরি মাঝের সংখ্যা পাওয়া যায়।',
    };
  }
  if (mode === 3) {
    // Missing digit divisible by 9
    const a = randInt(rng, 1, 8);
    const b = randInt(rng, 0, 9);
    const c = randInt(rng, 0, 9);
    const d = randInt(rng, 0, 9);
    const sumSoFar = a + b + c + d;
    const missing = (9 - (sumSoFar % 9)) % 9;
    const numStr = `${a}${b}*${c}${d}`;
    const { options, correctIndex } = buildNumericOptions(rng, missing, { decimals: 0, step: 1 });
    return {
      questionEn: `If the 5-digit number ${numStr} is completely divisible by 9, what is the smallest possible digit in place of *?`,
      questionBn: `${numStr} পাঁচ অঙ্কের সংখ্যাটি ৯ দ্বারা বিভাজ্য হলে * স্থানে ক্ষুদ্রতম কোন অঙ্কটি বসবে?`,
      options,
      correctIndex,
      formula: 'Divisibility by 9: Sum of digits must be divisible by 9',
      explanationBn: `প্রদত্ত অঙ্কগুলোর যোগফল = ${a} + ${b} + ${c} + ${d} = ${sumSoFar}। ৯ দ্বারা বিভাজ্য হতে আরও (${sumSoFar} + *) কে ৯-এর গুণিতক হতে হবে। তাই * = ${missing}।`,
      trickBn: 'অঙ্কগুলো যোগ করে ৯ বাদ দিতে থাকুন; যা বাকি থাকে ৯ থেকে তা বিয়োগ করুন।',
    };
  }
  if (mode === 4) {
    // Trailing zeros in n!
    const n = pick(rng, [25, 40, 50, 60, 75, 80, 100, 120, 125, 150, 200, 250]);
    const ans = trailingZeros(n);
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 2 });
    return {
      questionEn: `Find the number of trailing zeros at the end of ${n}! (factorial ${n}).`,
      questionBn: `${n}! (ফ্যাক্টোরিয়াল ${n})-এর মানের শেষে কতগুলি শূন্য (0) থাকবে?`,
      options,
      correctIndex,
      formula: 'Zeros = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + ...',
      explanationBn: `৫-এর ঘাত গণনা: ⌊${n}/5⌋ = ${Math.floor(n / 5)}, ⌊${n}/25⌋ = ${Math.floor(n / 25)}${n >= 125 ? `, ⌊${n}/125⌋ = ${Math.floor(n / 125)}` : ''}। মোট শূন্য = ${ans}টি।`,
      trickBn: 'সংখ্যাটিকে পরপর ৫ দিয়ে ভাগ করে সব ভাগফলগুলো যোগ করুন।',
    };
  }
  if (mode === 5) {
    // Sum of squares of first n natural numbers
    const n = randInt(rng, 5, 12 + Math.floor(level / 8));
    const ans = (n * (n + 1) * (2 * n + 1)) / 6;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 10 });
    return {
      questionEn: `Find the sum: 1² + 2² + 3² + ... + ${n}².`,
      questionBn: `যোগফল নির্ণয় করুন: 1² + 2² + 3² + ... + ${n}²।`,
      options,
      correctIndex,
      formula: 'Σn² = n(n + 1)(2n + 1) / 6',
      explanationBn: `সূত্র অনুযায়ী, (${n} × ${n + 1} × ${2 * n + 1}) / 6 = ${n * (n + 1) * (2 * n + 1)} / 6 = ${ans}।`,
      trickBn: 'n, পরের সংখ্যা (n+1), এবং তাদের যোগফল (2n+1) গুণ করে ৬ দিয়ে ভাগ করুন।',
    };
  }
  const d = pick(rng, [6, 7, 8, 9, 11, 12, 15, 17]);
  const r = randInt(rng, 1, d - 1);
  const k = randInt(rng, 3 + Math.floor(level / 8), 9 + Math.floor(level / 5));
  const num = d * k + r;
  const { options, correctIndex } = buildNumericOptions(rng, num, { decimals: 0, step: d });
  return {
    questionEn: `When a number is divided by ${d}, the quotient is ${k} and the remainder is ${r}. Find the number.`,
    questionBn: `একটি সংখ্যাকে ${d} দিয়ে ভাগ করলে ভাগফল ${k} এবং ভাগশেষ ${r} হয়। সংখ্যাটি কত?`,
    options,
    correctIndex,
    formula: 'Dividend = Divisor × Quotient + Remainder',
    explanationBn: `ভাজ্য = ভাজক × ভাগফল + ভাগশেষ = (${d} × ${k}) + ${r} = ${d * k} + ${r} = ${num}।`,
    trickBn: 'সরাসরি ভাজক × ভাগফল করে ভাগশেষ যোগ করলেই উত্তর মেলে।',
  };
};

// 2. HCF & LCM (5 templates)
const genHcfLcm: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 5;
  if (mode === 0) {
    const h = randInt(rng, 3, 7 + Math.floor(level / 4));
    const pairs: [number, number][] = [[2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [2, 5], [4, 7], [5, 7], [5, 9]];
    const [a, b] = pick(rng, pairs);
    const n1 = h * a;
    const n2 = h * b;
    const l = lcm(n1, n2);
    const { options, correctIndex } = buildNumericOptions(rng, n2, { decimals: 0, step: h });
    return {
      questionEn: `The HCF and LCM of two numbers are ${h} and ${l} respectively. If one number is ${n1}, find the other number.`,
      questionBn: `দুটি সংখ্যার গ.সা.গু ${h} এবং ল.সা.গু ${l}। একটি সংখ্যা ${n1} হলে অপর সংখ্যাটি কত?`,
      options,
      correctIndex,
      formula: 'HCF × LCM = First Number × Second Number',
      explanationBn: `অপর সংখ্যা = (গ.সা.গু × ল.সা.গু) ÷ একটি সংখ্যা = (${h} × ${l}) ÷ ${n1} = ${n2}।`,
      trickBn: 'গ.সা.গু × ল.সা.গু কে দেওয়া সংখ্যা দিয়ে ভাগ করুন।',
    };
  }
  if (mode === 1) {
    const h = randInt(rng, 4, 10 + Math.floor(level / 3));
    const pairs: [number, number][] = [[2, 3], [3, 4], [3, 5], [4, 5], [5, 8], [3, 7], [5, 6]];
    const [a, b] = pick(rng, pairs);
    const l = h * a * b;
    const { options, correctIndex } = buildNumericOptions(rng, l, { decimals: 0, step: h });
    return {
      questionEn: `Two numbers are in the ratio ${a}:${b}. If their HCF is ${h}, what is their LCM?`,
      questionBn: `দুটি সংখ্যার অনুপাত ${a}:${b} এবং তাদের গ.সা.গু ${h} হলে, ল.সা.গু কত?`,
      options,
      correctIndex,
      formula: 'LCM = HCF × a × b (for coprime ratio a:b)',
      explanationBn: `সংখ্যা দুটি হলো ${a * h} ও ${b * h}। ল.সা.গু = ${h} × ${a} × ${b} = ${l}।`,
      trickBn: 'সহ-মৌলিক অনুপাত হলে সরাসরি (গ.সা.গু × অনুপাতদ্বয়ের গুণফল) করুন।',
    };
  }
  if (mode === 2) {
    const sets = [[4, 6, 8], [6, 8, 12], [5, 10, 15], [10, 12, 15], [12, 15, 20], [8, 12, 16], [15, 20, 30]];
    const [a, b, c] = pick(rng, sets);
    const ans = lcm(lcm(a, b), c);
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, unit: ' sec', step: 10 });
    return {
      questionEn: `Three bells toll at intervals of ${a}, ${b}, and ${c} seconds. After how many seconds will they toll together again?`,
      questionBn: `তিনটি ঘণ্টা যথাক্রমে ${a}, ${b} ও ${c} সেকেন্ড অন্তর বাজে। একসঙ্গে বাজার কত সেকেন্ড পর তারা আবার একসঙ্গে বাজবে?`,
      options,
      correctIndex,
      formula: 'Next Meeting Time = LCM(t1, t2, t3)',
      explanationBn: `${a}, ${b} এবং ${c} এর ল.সা.গু হলো ${ans}। তাই ${ans} সেকেন্ড পর ঘণ্টা তিনটি আবার একসঙ্গে বাজবে।`,
      trickBn: 'একসঙ্গে বাজার বা দেখা হওয়ার অঙ্কে সর্বদা সময়ের ল.সা.গু বের করুন।',
    };
  }
  if (mode === 3) {
    // How many times bells toll together in T minutes
    const sets: [number, number, number, number][] = [
      [2, 4, 6, 30], // lcm 12 sec -> in 30 min (1800s) -> 1800/12 + 1 = 151
      [4, 6, 8, 24],
      [6, 10, 15, 30],
      [10, 12, 15, 60],
    ];
    const [a, b, c, mins] = pick(rng, sets);
    const l = lcm(lcm(a, b), c);
    const times = Math.floor((mins * 60) / l) + 1;
    const { options, correctIndex } = buildNumericOptions(rng, times, { decimals: 0, unit: ' times', step: 2 });
    return {
      questionEn: `Three bells toll at intervals of ${a}, ${b}, and ${c} seconds. If they toll together at the start, how many times will they toll together in ${mins} minutes?`,
      questionBn: `তিনটি ঘণ্টা যথাক্রমে ${a}, ${b} ও ${c} সেকেন্ড অন্তর বাজে। একসঙ্গে শুরু হলে ${mins} মিনিটে তারা মোট কতবার একসঙ্গে বাজবে?`,
      options,
      correctIndex,
      formula: 'Total Times = (Total Time / LCM) + 1',
      explanationBn: `ল.সা.গু = ${l} সেকেন্ড। ${mins} মিনিট = ${mins * 60} সেকেন্ড। শুরুর বারসহ মোট সংখ্যা = (${mins * 60} ÷ ${l}) + 1 = ${times} বার।`,
      trickBn: 'সবসময় ভাগফলের সাথে +১ যোগ করতে ভুলবেন না (শুরুর ১ম বার ধরতে হয়)।',
    };
  }
  const sets = [[6, 8, 12], [8, 12, 15], [10, 12, 15], [12, 15, 20], [9, 12, 15]];
  const [a, b, c] = pick(rng, sets);
  const r = randInt(rng, 2, 5);
  const ans = lcm(lcm(a, b), c) + r;
  const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 6 });
  return {
    questionEn: `Find the least number which when divided by ${a}, ${b}, and ${c} leaves a remainder of ${r} in each case.`,
    questionBn: `কোন ক্ষুদ্রতম সংখ্যাকে ${a}, ${b} ও ${c} দিয়ে ভাগ করলে প্রতি ক্ষেত্রেই ${r} ভাগশেষ থাকবে?`,
    options,
    correctIndex,
    formula: 'Required Number = LCM(a, b, c) + r',
    explanationBn: `${a}, ${b}, ${c} এর ল.সা.গু = ${ans - r}। নির্ণেয় ক্ষুদ্রতম সংখ্যা = ${ans - r} + ${r} = ${ans}।`,
    trickBn: 'ল.সা.গু বের করে তার সাথে ভাগশেষটি যোগ করুন।',
  };
};

// 3. Simplification (5 templates)
const genSimplification: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 5;
  if (mode === 0) {
    const a = randInt(rng, 10 + level, 45 + level * 2);
    const b = randInt(rng, 2, 9);
    const c = randInt(rng, 2, 9 + Math.floor(level / 8));
    const d = b * randInt(rng, 3, 14);
    const e = randInt(rng, 4, 20 + Math.floor(level / 5));
    const ans = a + (d / b) * c - e;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0 });
    return {
      questionEn: `Evaluate: ${a} + ${d} ÷ ${b} × ${c} − ${e}`,
      questionBn: `মান নির্ণয় করুন: ${a} + ${d} ÷ ${b} × ${c} − ${e}`,
      options,
      correctIndex,
      formula: 'BODMAS: B → O → D → M → A → S',
      explanationBn: `প্রথমে ভাগ: ${d} ÷ ${b} = ${d / b}। এরপর গুণ: ${d / b} × ${c} = ${(d / b) * c}। তারপর: ${a} + ${(d / b) * c} − ${e} = ${ans}।`,
      trickBn: 'সর্বদা আগে ভাগ, তারপর গুণ, শেষে যোগ ও বিয়োগ করুন।',
    };
  }
  if (mode === 1) {
    const a = randInt(rng, 45 + level, 180 + level * 2);
    const b = randInt(rng, 15, a - 10);
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0 });
    return {
      questionEn: `Find the value of (${a}² − ${b}²) ÷ (${a} − ${b})`,
      questionBn: `(${a}² − ${b}²) ÷ (${a} − ${b}) এর মান কত?`,
      options,
      correctIndex,
      formula: '(a² − b²) / (a − b) = a + b',
      explanationBn: `অভেদ অনুযায়ী (a² − b²)/(a − b) = a + b = ${a} + ${b} = ${ans}।`,
      trickBn: 'বর্গ করার দরকার নেই! নিচে বিয়োগ থাকলে সরাসরি সংখ্যা দুটি যোগ করুন।',
    };
  }
  if (mode === 2) {
    // Cube identity: (a^3 + b^3) / (a^2 - ab + b^2) = a + b
    const a = randInt(rng, 12, 48 + level);
    const b = randInt(rng, 5, 32);
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0 });
    return {
      questionEn: `Evaluate: (${a}³ + ${b}³) ÷ (${a}² − ${a}×${b} + ${b}²)`,
      questionBn: `(${a}³ + ${b}³) ÷ (${a}² − ${a}×${b} + ${b}²) এর মান কত?`,
      options,
      correctIndex,
      formula: '(a³ + b³) / (a² − ab + b²) = a + b',
      explanationBn: `ঘনের অভেদ অনুসারে লব ও হর কেটে গিয়ে উত্তর হয় সরাসরি a + b = ${a} + ${b} = ${ans}।`,
      trickBn: 'লবে a³+b³ থাকলে উত্তর সর্বদা (a+b); আর a³−b³ থাকলে উত্তর (a−b)।',
    };
  }
  if (mode === 3) {
    const p1 = pick(rng, [10, 15, 20, 25, 30, 40]);
    const n1 = pick(rng, [120, 160, 200, 240, 300, 360, 400, 500]);
    const p2 = pick(rng, [10, 20, 25, 50]);
    const n2 = pick(rng, [80, 100, 120, 160, 200, 240]);
    const ans = (p1 * n1) / 100 + (p2 * n2) / 100;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0 });
    return {
      questionEn: `Simplify: ${p1}% of ${n1} + ${p2}% of ${n2}`,
      questionBn: `সরল করুন: ${n1} এর ${p1}% + ${n2} এর ${p2}%`,
      options,
      correctIndex,
      formula: 'p% of N = (p × N) / 100',
      explanationBn: `${n1} এর ${p1}% = ${(p1 * n1) / 100} এবং ${n2} এর ${p2}% = ${(p2 * n2) / 100}। যোগফল = ${ans}।`,
      trickBn: 'শেষে থাকা দুটি শূন্য শতাংশের চিহ্নের সাথে কেটে সরাসরি গুণ করুন।',
    };
  }
  const root = randInt(rng, 10 + Math.floor(level / 3), 28 + Math.floor(level / 2));
  const sq = root * root;
  const sub = randInt(rng, 10, 60 + level);
  const ans = root + sub;
  const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0 });
  return {
    questionEn: `Find the value of √${sq} + ${sub}.`,
    questionBn: `√${sq} + ${sub} এর মান কত?`,
    options,
    correctIndex,
    formula: '√(x²) = x',
    explanationBn: `√${sq} = ${root}। সুতরাং ${root} + ${sub} = ${ans}।`,
    trickBn: 'দ্রুত সমাধানের জন্য ১ থেকে ৪০ পর্যন্ত বর্গ সংখ্যা মুখস্থ রাখুন।',
  };
};

// 4. Surds & Indices (4 templates)
const genSurdsIndices: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 4;
  if (mode === 0) {
    const base = pick(rng, [2, 3, 5]);
    const a = randInt(rng, 3, 9 + Math.floor(level / 6));
    const b = randInt(rng, 2, 8 + Math.floor(level / 6));
    const c = randInt(rng, 1, a + b - 2);
    const ans = a + b - c;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 1 });
    return {
      questionEn: `If ${base}^${a} × ${base}^${b} ÷ ${base}^${c} = ${base}^x, find the value of x.`,
      questionBn: `যদি ${base}^${a} × ${base}^${b} ÷ ${base}^${c} = ${base}^x হয়, তবে x এর মান কত?`,
      options,
      correctIndex,
      formula: 'a^m × a^n ÷ a^p = a^(m + n − p)',
      explanationBn: `ভিত্তি একই (${base}) হওয়ায় গুণে ঘাত যোগ এবং ভাগে ঘাত বিয়োগ হয়। তাই x = ${a} + ${b} − ${c} = ${ans}।`,
      trickBn: 'ভিত্তি সমান হলে গুণে যোগ (+) ও ভাগে বিয়োগ (−)।',
    };
  }
  if (mode === 1) {
    const base = pick(rng, [2, 3, 5]);
    const exp = randInt(rng, 2, 4 + Math.floor(level / 12));
    const mult = randInt(rng, 2, 6);
    const bigVal = Math.pow(base, exp);
    const ans = exp * mult;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 1 });
    return {
      questionEn: `If ${bigVal}^${mult} = ${base}^x, find x.`,
      questionBn: `যদি ${bigVal}^${mult} = ${base}^x হয়, তবে x এর মান কত?`,
      options,
      correctIndex,
      formula: '(a^m)^n = a^(m × n)',
      explanationBn: `${bigVal} = ${base}^${exp}। তাই (${base}^${exp})^${mult} = ${base}^${ans}। সুতরাং x = ${ans}।`,
      trickBn: 'বড় সংখ্যাকে ছোট ভিত্তিতে প্রকাশ করে ঘাত দুটিকে গুণ করুন।',
    };
  }
  if (mode === 2) {
    // Infinite sqrt(a * sqrt(a * ...)) = a
    const n = randInt(rng, 3, 19 + Math.floor(level / 4));
    const { options, correctIndex } = buildNumericOptions(rng, n, { decimals: 0, step: 1 });
    return {
      questionEn: `Evaluate: √(${n} · √(${n} · √(${n} · ...∞)))`,
      questionBn: `√(${n} · √(${n} · √(${n} · ...∞))) এর মান কত?`,
      options,
      correctIndex,
      formula: '√(a√(a√(a...∞))) = a',
      explanationBn: `গুণ আকারে অসীম পর্যন্ত চলমান করণীর মান সর্বদা ভেতরের সংখ্যাটিই হয়। তাই উত্তর = ${n}।`,
      trickBn: 'ভেতরে (+) বা (−) না থেকে শুধু গুণ চিহ্ন থাকলে উত্তর সেই সংখ্যাটিই!',
    };
  }
  const n = randInt(rng, 2, 10 + Math.floor(level / 5));
  const val = n * (n + 1);
  const isPlus = rng() > 0.4;
  const ans = isPlus ? n + 1 : n;
  const sign = isPlus ? '+' : '−';
  const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 1 });
  return {
    questionEn: `Find the value of √(${val} ${sign} √(${val} ${sign} √(${val} ${sign} ...∞)))`,
    questionBn: `√(${val} ${sign} √(${val} ${sign} √(${val} ${sign} ...∞))) এর মান কত?`,
    options,
    correctIndex,
    formula: 'If k = n(n+1): (+) gives n+1, (−) gives n',
    explanationBn: `${val} = ${n} × ${n + 1}। চিহ্নটি '${sign}' হওয়ায় উত্তর হবে ${ans}।`,
    trickBn: 'পরপর দুটি উৎপাদকে ভাঙুন: (+) থাকলে বড়টি, (−) থাকলে ছোটটি উত্তর।',
  };
};

// 5. Average (5 templates)
const genAverage: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 5;
  if (mode === 0) {
    const n = randInt(rng, 5, 14 + Math.floor(level / 4));
    const oldAvg = randInt(rng, 18, 45);
    const inc = randInt(rng, 1, 4);
    const newPerson = oldAvg + (n + 1) * inc;
    const { options, correctIndex } = buildNumericOptions(rng, newPerson, { decimals: 0, unit: ' yrs' });
    return {
      questionEn: `The average age of ${n} students is ${oldAvg} years. When a teacher joins, the average increases by ${inc} year(s). Find the teacher's age.`,
      questionBn: `${n} জন ছাত্রের গড় বয়স ${oldAvg} বছর। একজন শিক্ষক যোগ দেওয়ায় গড় বয়স ${inc} বছর বেড়ে গেল। শিক্ষকের বয়স কত?`,
      options,
      correctIndex,
      formula: 'New Age = Old Avg + (New Count × Increase)',
      explanationBn: `${n + 1} জনের মোট বয়স − ${n} জনের মোট বয়স = ${(n + 1) * (oldAvg + inc)} − ${n * oldAvg} = ${newPerson} বছর।`,
      trickBn: 'পুরানো গড় + (নতুন মোট সংখ্যা × গড় বৃদ্ধি)।',
    };
  }
  if (mode === 1) {
    const n = randInt(rng, 6, 15);
    const oldW = randInt(rng, 45, 72);
    const inc = roundNum(pick(rng, [1, 1.5, 2, 2.5]), 1);
    const ans = oldW + n * inc;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 1, unit: ' kg' });
    return {
      questionEn: `The average weight of ${n} persons increases by ${inc} kg when a new person replaces one weighing ${oldW} kg. Find the weight of the new person.`,
      questionBn: `${n} জন ব্যক্তির মধ্যে ${oldW} কেজি ওজনের একজন চলে গিয়ে নতুন একজন আসায় গড় ওজন ${inc} কেজি বেড়ে যায়। নতুন ব্যক্তির ওজন কত?`,
      options,
      correctIndex,
      formula: 'New Weight = Replaced Weight + (n × Avg Increase)',
      explanationBn: `মোট ওজন বৃদ্ধি = ${n} × ${inc} = ${n * inc} কেজি। নতুন ব্যক্তির ওজন = ${oldW} + ${n * inc} = ${ans} কেজি।`,
      trickBn: 'চলে যাওয়া ব্যক্তির ওজন + (মোট ব্যক্তি × গড় বৃদ্ধি)।',
    };
  }
  if (mode === 2) {
    const n = randInt(rng, 10 + level, 40 + level * 2);
    const isOdd = rng() > 0.5;
    const ans = isOdd ? n : n + 1;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 1 });
    return {
      questionEn: `What is the average of the first ${n} ${isOdd ? 'odd' : 'even'} natural numbers?`,
      questionBn: `প্রথম ${n}টি ${isOdd ? 'বিজোড়' : 'জোড়'} স্বাভাবিক সংখ্যার গড় কত?`,
      options,
      correctIndex,
      formula: isOdd ? 'Avg of first n odd = n' : 'Avg of first n even = n + 1',
      explanationBn: `প্রথম ${n}টি ${isOdd ? `বিজোড় সংখ্যার গড় = ${n}` : `জোড় সংখ্যার গড় = ${n} + 1 = ${n + 1}`}।`,
      trickBn: 'প্রথম n টি বিজোড় সংখ্যার গড় = n, আর জোড় সংখ্যার গড় = n + 1।',
    };
  }
  if (mode === 3) {
    // Error correction in average
    const n = pick(rng, [10, 20, 25, 40, 50]);
    const oldAvg = randInt(rng, 40, 75);
    const wrongVal = randInt(rng, 20, 45);
    const delta = pick(rng, [10, 20, 25, 40, 50]);
    const trueVal = wrongVal + delta;
    const newAvg = roundNum(oldAvg + delta / n, 2);
    const { options, correctIndex } = buildNumericOptions(rng, newAvg, { decimals: 2 });
    return {
      questionEn: `The average of ${n} observations is ${oldAvg}. Later it was found that ${trueVal} was misread as ${wrongVal}. Find the correct average.`,
      questionBn: `${n}টি সংখ্যার গড় ${oldAvg}। পরে দেখা গেল ${trueVal} এর পরিবর্তে ভুল করে ${wrongVal} লেখা হয়েছিল। সঠিক গড় কত?`,
      options,
      correctIndex,
      formula: 'Correct Avg = Old Avg + (True − Wrong) / n',
      explanationBn: `ভুলের পার্থক্য = ${trueVal} − ${wrongVal} = +${delta}। গড় বৃদ্ধি = ${delta}/${n} = ${delta / n}। সঠিক গড় = ${newAvg}।`,
      trickBn: '(সঠিক মান − ভুল মান) ÷ মোট সংখ্যা করে পুরানো গড়ে যোগ করুন।',
    };
  }
  const matches = randInt(rng, 8, 18 + Math.floor(level / 5));
  const newAvg = randInt(rng, 32, 62);
  const inc = randInt(rng, 2, 5);
  const oldAvg = newAvg - inc;
  const exactScore = newAvg * (matches + 1) - oldAvg * matches;
  const { options, correctIndex } = buildNumericOptions(rng, exactScore, { decimals: 0 });
  return {
    questionEn: `A batsman has an average of ${oldAvg} runs in ${matches} innings. How many runs must he score in the ${matches + 1}th innings to raise his average to ${newAvg}?`,
    questionBn: `একজন ব্যাটসম্যানের ${matches}টি ইনিংসের গড় রান ${oldAvg}। ${matches + 1}তম ইনিংসে কত রান করলে তার গড় বেড়ে ${newAvg} হবে?`,
    options,
    correctIndex,
    formula: 'Runs Needed = Old Avg + (New Innings × Increase)',
    explanationBn: `প্রয়োজনীয় রান = ${oldAvg} + (${matches + 1} × ${inc}) = ${exactScore} রান।`,
    trickBn: 'পুরানো গড় + (নতুন ইনিংস সংখ্যা × গড় বৃদ্ধি)।',
  };
};

// 6. Percentage (6 templates)
const genPercentage: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 6;
  if (mode === 0) {
    const a = pick(rng, [10, 15, 20, 25, 30, 40]);
    const b = pick(rng, [-10, -15, -20, 10, 15, 20, 25]);
    const net = roundNum(a + b + (a * b) / 100, 2);
    const dirEn = net >= 0 ? 'increase' : 'decrease';
    const dirBn = net >= 0 ? 'বৃদ্ধি' : 'হ্রাস';
    const { options, correctIndex } = buildNumericOptions(rng, Math.abs(net), {
      decimals: 2,
      unit: `% ${dirEn}`,
    });
    return {
      questionEn: `A number is first increased by ${a}% and then ${b >= 0 ? `increased by ${b}%` : `decreased by ${Math.abs(b)}%`}. What is the net percentage change?`,
      questionBn: `একটি সংখ্যাকে প্রথমে ${a}% বাড়িয়ে পরে ${b >= 0 ? `${b}% বাড়ানো` : `${Math.abs(b)}% কমানো`} হলো। মোটের ওপর শতকরা পরিবর্তন কত?`,
      options,
      correctIndex,
      formula: 'Net % = x + y + (xy / 100)',
      explanationBn: `মোট পরিবর্তন = ${a} + (${b}) + (${a} × ${b})/100 = ${net}%। অর্থাৎ ${Math.abs(net)}% ${dirBn}।`,
      trickBn: 'AB সূত্র: x + y + (xy/100); বৃদ্ধিতে (+) এবং হ্রাসে (−)।',
    };
  }
  if (mode === 1) {
    const pairs: [number, number][] = [
      [25, 20], [20, 16.67], [50, 33.33], [10, 9.09], [100, 50], [60, 37.5], [40, 28.57],
    ];
    const [more, less] = pick(rng, pairs);
    const { options, correctIndex } = buildNumericOptions(rng, less, { decimals: 2, unit: '%' });
    return {
      questionEn: `If the price of sugar rises by ${more}%, by what percent must a family reduce consumption to keep expenditure unchanged?`,
      questionBn: `চিনির দাম ${more}% বৃদ্ধি পেলে খরচ অপরিবর্তিত রাখতে ব্যবহার শতকরা কত কমাতে হবে?`,
      options,
      correctIndex,
      formula: 'Reduction % = [R / (100 + R)] × 100',
      explanationBn: `হ্রাসের হার = [${more} / (100 + ${more})] × 100 = ${less}%।`,
      trickBn: 'দাম বাড়লে হরে (100 + R) এবং দাম কমলে হরে (100 − R) বসান।',
    };
  }
  if (mode === 2) {
    const p1 = pick(rng, [25, 30, 35]);
    const p2 = p1 + pick(rng, [10, 15, 20]);
    const total = pick(rng, [200, 300, 400, 500, 600, 800]);
    const passPct = p1 + pick(rng, [5, 8, 10]);
    const passMarks = (total * passPct) / 100;
    const failBy = Math.round(passMarks - (total * p1) / 100);
    const moreThanPass = Math.round((total * p2) / 100 - passMarks);
    const { options, correctIndex } = buildNumericOptions(rng, total, { decimals: 0, step: 50 });
    return {
      questionEn: `In an exam, a student scores ${p1}% and fails by ${failBy} marks. Another scores ${p2}% and gets ${moreThanPass} marks more than the pass mark. Find the total marks.`,
      questionBn: `একটি পরীক্ষায় একজন ছাত্র ${p1}% নম্বর পেয়ে ${failBy} নম্বরের জন্য ফেল করে। অন্য একজন ${p2}% পেয়ে পাস নম্বরের চেয়ে ${moreThanPass} নম্বর বেশি পায়। মোট নম্বর কত?`,
      options,
      correctIndex,
      formula: 'Total = [(Fail + Excess) / (p2 − p1)] × 100',
      explanationBn: `শতাংশের পার্থক্য = ${p2 - p1}%। নম্বরের যোগফল = ${failBy + moreThanPass}। মোট নম্বর = (${failBy + moreThanPass}/${p2 - p1}) × 100 = ${total}।`,
      trickBn: '(ফেল নম্বর + অতিরিক্ত নম্বর) ÷ শতাংশের পার্থক্য × ১০০।',
    };
  }
  if (mode === 3) {
    // Election between two candidates
    const winnerPct = pick(rng, [54, 55, 56, 58, 60, 62, 65]);
    const loserPct = 100 - winnerPct;
    const diffPct = winnerPct - loserPct;
    const unit = pick(rng, [20, 40, 50, 100, 150, 200]);
    const margin = diffPct * unit;
    const totalVotes = 100 * unit;
    const { options, correctIndex } = buildNumericOptions(rng, totalVotes, { decimals: 0, step: 200 });
    return {
      questionEn: `In an election between two candidates, the winner gets ${winnerPct}% of the total votes and wins by a majority of ${margin} votes. Find the total number of votes polled.`,
      questionBn: `দুই প্রার্থীর একটি নির্বাচনে বিজয়ী প্রার্থী মোট ভোটের ${winnerPct}% পেয়ে ${margin} ভোটে জয়ী হন। মোট প্রদত্ত ভোটের সংখ্যা কত?`,
      options,
      correctIndex,
      formula: 'Total Votes = [Margin / (W% − L%)] × 100',
      explanationBn: `পরাজিত প্রার্থী পেয়েছে ${loserPct}%। ভোটের পার্থক্য = ${winnerPct}% − ${loserPct}% = ${diffPct}% = ${margin}। তাই 100% = ${totalVotes}।`,
      trickBn: 'জয়ীর শতাংশ থেকে পরাজিতের শতাংশ বিয়োগ করে সেই% = জয়ের ব্যবধান ধরুন।',
    };
  }
  if (mode === 4) {
    // Venn diagram fail in both
    const mathFail = pick(rng, [30, 35, 40, 45]);
    const engFail = pick(rng, [25, 30, 35, 40]);
    const bothFail = pick(rng, [10, 15, 20]);
    const totalFail = mathFail + engFail - bothFail;
    const bothPass = 100 - totalFail;
    const { options, correctIndex } = buildNumericOptions(rng, bothPass, { decimals: 0, unit: '%', step: 5 });
    return {
      questionEn: `In an exam, ${mathFail}% failed in Math, ${engFail}% failed in English, and ${bothFail}% failed in both subjects. What percentage passed in both subjects?`,
      questionBn: `একটি পরীক্ষায় ${mathFail}% গণিতে, ${engFail}% ইংরেজিতে এবং ${bothFail}% উভয় বিষয়ে ফেল করেছে। শতকরা কতজন উভয় বিষয়ে পাস করেছে?`,
      options,
      correctIndex,
      formula: 'Both Pass % = 100 − (A + B − Both Fail)',
      explanationBn: `অন্তত এক বিষয়ে ফেল = ${mathFail} + ${engFail} − ${bothFail} = ${totalFail}%। উভয় বিষয়ে পাস = 100 − ${totalFail} = ${bothPass}%।`,
      trickBn: 'মোট ফেল = (প্রথম + দ্বিতীয় − উভয় ফেল)। ১০০ থেকে বাদ দিন!',
    };
  }
  const P = pick(rng, [10000, 12000, 15000, 20000, 25000, 40000]);
  const r = pick(rng, [5, 10, 20]);
  const finalP = Math.round(P * Math.pow(1 + r / 100, 2));
  const { options, correctIndex } = buildNumericOptions(rng, finalP, { decimals: 0, step: 100 });
  return {
    questionEn: `The population of a town is ${P}. It increases by ${r}% every year. What will be its population after 2 years?`,
    questionBn: `একটি শহরের বর্তমান জনসংখ্যা ${P}। প্রতি বছর ${r}% হারে বাড়লে ২ বছর পর জনসংখ্যা কত হবে?`,
    options,
    correctIndex,
    formula: 'Future = P × (1 + r/100)^n',
    explanationBn: `২ বছর পর জনসংখ্যা = ${P} × (1 + ${r}/100)² = ${finalP}।`,
    trickBn: '২ বছরের সমতুল্য হার = 2r + r²/100% সরাসরি যোগ করুন।',
  };
};

// 7. Profit & Loss (6 templates)
const genProfitLoss: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 6;
  if (mode === 0) {
    const cp = pick(rng, [400, 500, 600, 750, 800, 1000, 1200, 1500, 2000]);
    const pPct = pick(rng, [10, 12, 15, 20, 25, 30]);
    const sp = roundNum(cp * (1 + pPct / 100), 2);
    const { options, correctIndex } = buildNumericOptions(rng, sp, { decimals: 0, prefix: '₹' });
    return {
      questionEn: `An article bought for ₹${cp} is sold at a profit of ${pPct}%. Find its selling price.`,
      questionBn: `একটি দ্রব্য ₹${cp} টাকায় কিনে ${pPct}% লাভে বিক্রি করা হলো। বিক্রয়মূল্য কত?`,
      options,
      correctIndex,
      formula: 'SP = CP × (100 + P%) / 100',
      explanationBn: `বিক্রয়মূল্য = ${cp} × ${100 + pPct}/100 = ₹${sp}।`,
      trickBn: `ক্রয়মূল্যের সাথে সরাসরি তার ${pPct}% যোগ করুন।`,
    };
  }
  if (mode === 1) {
    const pairs: [number, number][] = [[12, 10], [15, 12], [20, 16], [25, 20], [10, 8], [30, 25], [16, 12]];
    const [cpCount, spCount] = pick(rng, pairs);
    const pct = roundNum(((cpCount - spCount) / spCount) * 100, 2);
    const { options, correctIndex } = buildNumericOptions(rng, pct, { decimals: 2, unit: '% profit' });
    return {
      questionEn: `If the cost price of ${cpCount} articles equals the selling price of ${spCount} articles, find the profit percentage.`,
      questionBn: `যদি ${cpCount}টি দ্রব্যের ক্রয়মূল্য ${spCount}টি দ্রব্যের বিক্রয়মূল্যের সমান হয়, তবে শতকরা লাভের হার কত?`,
      options,
      correctIndex,
      formula: 'Profit % = [(x − y) / y] × 100',
      explanationBn: `শতকরা লাভ = [(${cpCount} − ${spCount}) / ${spCount}] × 100 = ${pct}%।`,
      trickBn: 'লাভ = (পার্থক্য ÷ বিক্রিত দ্রব্যের সংখ্যা) × ১০০।',
    };
  }
  if (mode === 2) {
    const cp = pick(rng, [500, 600, 800, 1000, 1200, 1500, 2000]);
    const lossPct = pick(rng, [10, 15, 20, 25]);
    const sp = roundNum(cp * (1 - lossPct / 100), 2);
    const { options, correctIndex } = buildNumericOptions(rng, cp, { decimals: 0, prefix: '₹' });
    return {
      questionEn: `By selling an item for ₹${sp}, a shopkeeper incurs a loss of ${lossPct}%. Find its cost price.`,
      questionBn: `একটি দ্রব্য ₹${sp} টাকায় বিক্রি করলে ${lossPct}% ক্ষতি হয়। দ্রব্যটির ক্রয়মূল্য কত?`,
      options,
      correctIndex,
      formula: 'CP = SP × 100 / (100 − L%)',
      explanationBn: `ক্রয়মূল্য = (${sp} × 100) / ${100 - lossPct} = ₹${cp}।`,
      trickBn: `${100 - lossPct}% = ₹${sp} ধরে 100% এর মান বের করুন।`,
    };
  }
  if (mode === 3) {
    // Two articles sold at SAME SP: one at x% gain, one at x% loss -> always x^2/100 % loss
    const x = pick(rng, [10, 15, 20, 25, 30, 40]);
    const loss = roundNum((x * x) / 100, 2);
    const sp = pick(rng, [990, 1200, 1800, 2400, 4800]);
    const { options, correctIndex } = buildNumericOptions(rng, loss, { decimals: 2, unit: '% loss' });
    return {
      questionEn: `A shopkeeper sells two articles at ₹${sp} each. On one he gains ${x}% and on the other he loses ${x}%. Find his overall loss percentage.`,
      questionBn: `একজন ব্যক্তি দুটি দ্রব্য প্রতিটি ₹${sp} টাকায় বিক্রি করেন। একটিতে ${x}% লাভ এবং অন্যটিতে ${x}% ক্ষতি হলে মোটের ওপর শতকরা ক্ষতি কত?`,
      options,
      correctIndex,
      formula: 'Same SP & same ±x% ⇒ Always Loss = x² / 100 %',
      explanationBn: `বিক্রয়মূল্য সমান এবং লাভ ও ক্ষতির হার একই (${x}%) হলে সর্বদা ক্ষতি হয় = (${x}²)/100 = ${loss}%।`,
      trickBn: 'বিক্রয়মূল্যের কোনো কাজ নেই! সরাসরি x² ÷ ১০০% ক্ষতি হবে।',
    };
  }
  if (mode === 4) {
    // Successive sale A -> B -> C
    const aCp = pick(rng, [500, 800, 1000, 1200, 2000]);
    const g1 = pick(rng, [10, 20, 25]);
    const g2 = pick(rng, [10, 20, 25]);
    const cCp = roundNum(aCp * (1 + g1 / 100) * (1 + g2 / 100), 2);
    const { options, correctIndex } = buildNumericOptions(rng, cCp, { decimals: 0, prefix: '₹' });
    return {
      questionEn: `A sells a cycle to B at a profit of ${g1}%, and B sells it to C at a profit of ${g2}%. If A bought it for ₹${aCp}, how much did C pay?`,
      questionBn: `A একটি সাইকেল B-কে ${g1}% লাভে এবং B তা C-কে ${g2}% লাভে বিক্রি করে। A সাইকেলটি ₹${aCp} টাকায় কিনলে C কত টাকা দিয়েছে?`,
      options,
      correctIndex,
      formula: 'C pays = A × (1 + g1/100) × (1 + g2/100)',
      explanationBn: `C-এর ক্রয়মূল্য = ${aCp} × (${100 + g1}/100) × (${100 + g2}/100) = ₹${cCp}।`,
      trickBn: 'একে একে শতাংশ বৃদ্ধি গুণ করে যান—এক লাইনেই উত্তর!',
    };
  }
  const used = pick(rng, [750, 800, 900, 950, 960]);
  const profit = roundNum(((1000 - used) / used) * 100, 2);
  const { options, correctIndex } = buildNumericOptions(rng, profit, { decimals: 2, unit: '%' });
  return {
    questionEn: `A dishonest shopkeeper sells goods at cost price but uses a weight of ${used} g instead of 1 kg. Find his profit percentage.`,
    questionBn: `একজন অসাধু ব্যবসায়ী ক্রয়মূল্যে দ্রব্য বিক্রি করেন কিন্তু ১ কেজির পরিবর্তে ${used} গ্রামের বাটখারা ব্যবহার করেন। তার শতকরা লাভ কত?`,
    options,
    correctIndex,
    formula: 'Gain % = [Error / (True − Error)] × 100',
    explanationBn: `কম দেওয়া ওজন = ${1000 - used} গ্রাম। লাভ = (${1000 - used}/${used}) × 100 = ${profit}%।`,
    trickBn: '(যত গ্রাম কম দেন ÷ প্রকৃত যত গ্রাম দেন) × ১০০।',
  };
};

// 8. Discount & Marked Price (4 templates)
const genDiscount: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 4;
  if (mode === 0) {
    const d1 = pick(rng, [10, 15, 20, 25, 30]);
    const d2 = pick(rng, [5, 10, 15, 20]);
    const eq = roundNum(d1 + d2 - (d1 * d2) / 100, 2);
    const { options, correctIndex } = buildNumericOptions(rng, eq, { decimals: 2, unit: '%' });
    return {
      questionEn: `Find the single equivalent discount for two successive discounts of ${d1}% and ${d2}%.`,
      questionBn: `${d1}% এবং ${d2}% পরপর দুটি ছাড়ের সমতুল্য একক ছাড় কত?`,
      options,
      correctIndex,
      formula: 'D = d1 + d2 − (d1 × d2) / 100',
      explanationBn: `সমতুল্য ছাড় = ${d1} + ${d2} − (${d1} × ${d2})/100 = ${eq}%।`,
      trickBn: 'দুটি ছাড় যোগ করে তাদের গুণফল/১০০ বিয়োগ করুন।',
    };
  }
  if (mode === 1) {
    const mp = pick(rng, [500, 800, 1000, 1200, 1500, 2000, 2500]);
    const d = pick(rng, [10, 12, 15, 20, 25]);
    const sp = mp - (mp * d) / 100;
    const { options, correctIndex } = buildNumericOptions(rng, sp, { decimals: 0, prefix: '₹' });
    return {
      questionEn: `The marked price of a book is ₹${mp}. If a discount of ${d}% is given, find the selling price.`,
      questionBn: `একটি বইয়ের ধার্যমূল্য ₹${mp} টাকা। ${d}% ছাড় দেওয়া হলে বিক্রয়মূল্য কত হবে?`,
      options,
      correctIndex,
      formula: 'SP = MP × (100 − D%) / 100',
      explanationBn: `বিক্রয়মূল্য = ${mp} × ${100 - d}/100 = ₹${sp}।`,
      trickBn: 'ধার্যমূল্যকে সরাসরি (100 − D)/100 দিয়ে গুণ করুন।',
    };
  }
  if (mode === 2) {
    // Buy x get y free equivalent discount %
    const buy = pick(rng, [3, 4, 5, 7, 8, 9]);
    const free = pick(rng, [1, 2, 3]);
    const eq = roundNum((free / (buy + free)) * 100, 2);
    const { options, correctIndex } = buildNumericOptions(rng, eq, { decimals: 2, unit: '%' });
    return {
      questionEn: `A store offers "Buy ${buy}, Get ${free} Free". What is the effective discount percentage?`,
      questionBn: `একটি দোকানে "${buy}টি কিনলে ${free}টি ফ্রি" অফার চলছে। প্রকৃত শতকরা ছাড়ের হার কত?`,
      options,
      correctIndex,
      formula: 'Discount % = [Free / (Buy + Free)] × 100',
      explanationBn: `মোট দ্রব্য = ${buy} + ${free} = ${buy + free}। ছাড় = (${free}/${buy + free}) × 100 = ${eq}%।`,
      trickBn: 'ফ্রি সংখ্যা ÷ মোট প্রাপ্ত সংখ্যা × ১০০।',
    };
  }
  const markup = pick(rng, [20, 25, 30, 40, 50]);
  const disc = pick(rng, [10, 15, 20]);
  const net = roundNum(markup - disc - (markup * disc) / 100, 2);
  const { options, correctIndex } = buildNumericOptions(rng, net, { decimals: 2, unit: '%' });
  return {
    questionEn: `A trader marks his goods ${markup}% above cost price and allows a discount of ${disc}%. Find his profit percentage.`,
    questionBn: `একজন ব্যবসায়ী ক্রয়মূল্যের ওপর ${markup}% বাড়িয়ে ধার্যমূল্য স্থির করেন এবং ${disc}% ছাড় দেন। তার লাভের হার কত?`,
    options,
    correctIndex,
    formula: 'Profit % = M − D − (M × D) / 100',
    explanationBn: `লাভের হার = ${markup} − ${disc} − (${markup} × ${disc})/100 = ${net}%।`,
    trickBn: 'বাড়িয়ে লেখা% − ছাড়% − (উভয়ের গুণফল/১০০)।',
  };
};

// 9. Simple Interest (5 templates)
const genSimpleInterest: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 5;
  if (mode === 0) {
    const p = pick(rng, [1200, 1500, 2000, 2500, 3000, 4000, 5000, 8000]);
    const r = pick(rng, [4, 5, 6, 8, 10, 12]);
    const t = randInt(rng, 2, 5 + Math.floor(level / 12));
    const si = (p * r * t) / 100;
    const { options, correctIndex } = buildNumericOptions(rng, si, { decimals: 0, prefix: '₹' });
    return {
      questionEn: `Find the simple interest on ₹${p} at ${r}% per annum for ${t} years.`,
      questionBn: `বার্ষিক ${r}% সরল সুদের হারে ₹${p} টাকার ${t} বছরের সরল সুদ কত?`,
      options,
      correctIndex,
      formula: 'SI = (P × R × T) / 100',
      explanationBn: `SI = (${p} × ${r} × ${t}) / 100 = ₹${si}।`,
      trickBn: 'মোট সুদের হার = R × T%; আসলের ওপর সরাসরি বের করুন।',
    };
  }
  if (mode === 1) {
    const mult = pick(rng, [2, 3, 4]);
    const t = pick(rng, [4, 5, 8, 10, 12, 16, 20, 25]);
    const r = roundNum(((mult - 1) * 100) / t, 2);
    const { options, correctIndex } = buildNumericOptions(rng, r, { decimals: 2, unit: '%' });
    return {
      questionEn: `A sum of money becomes ${mult} times itself in ${t} years at simple interest. Find the annual rate of interest.`,
      questionBn: `কোনো আসল সরল সুদে ${t} বছরে সুদে-আসলে ${mult} গুণ হলে বার্ষিক সুদের হার কত?`,
      options,
      correctIndex,
      formula: 'R = [(n − 1) × 100] / T',
      explanationBn: `বার্ষিক সুদের হার R = [(${mult} − 1) × 100] / ${t} = ${r}%।`,
      trickBn: 'যত গুণ হয় তা থেকে ১ বিয়োগ × ১০০ ÷ সময়।',
    };
  }
  if (mode === 2) {
    // n1 times in t1 years -> n2 times in t2 years
    const t1 = pick(rng, [4, 5, 6, 8, 10]);
    const n1 = pick(rng, [2, 3]);
    const n2 = n1 + pick(rng, [1, 2, 3]);
    const t2 = roundNum(((n2 - 1) / (n1 - 1)) * t1, 1);
    const { options, correctIndex } = buildNumericOptions(rng, t2, { decimals: 1, unit: ' yrs', step: 2 });
    return {
      questionEn: `At simple interest, a sum becomes ${n1} times itself in ${t1} years. In how many years will it become ${n2} times itself at the same rate?`,
      questionBn: `সরল সুদে কোনো আসল ${t1} বছরে ${n1} গুণ হলে, একই সুদের হারে কত বছরে তা ${n2} গুণ হবে?`,
      options,
      correctIndex,
      formula: 'T2 = [(n2 − 1) / (n1 − 1)] × T1',
      explanationBn: `T2 = [(${n2} − 1) / (${n1} − 1)] × ${t1} = (${n2 - 1}/${n1 - 1}) × ${t1} = ${t2} বছর।`,
      trickBn: 'সুদ = (গুণ − ১) ধরে ঐকিক নিয়মে সময় বের করুন।',
    };
  }
  if (mode === 3) {
    const p = pick(rng, [2000, 2500, 4000, 5000, 6000]);
    const r = pick(rng, [5, 6, 8, 10]);
    const t = randInt(rng, 2, 6);
    const si = (p * r * t) / 100;
    const { options, correctIndex } = buildNumericOptions(rng, t, { decimals: 0, unit: ' yrs', step: 1 });
    return {
      questionEn: `In how many years will ₹${p} earn a simple interest of ₹${si} at ${r}% per annum?`,
      questionBn: `বার্ষিক ${r}% সরল সুদের হারে ₹${p} টাকার সুদ কত বছরে ₹${si} টাকা হবে?`,
      options,
      correctIndex,
      formula: 'T = (SI × 100) / (P × R)',
      explanationBn: `সময় T = (${si} × 100) / (${p} × ${r}) = ${t} বছর।`,
      trickBn: '১ বছরের সুদ বের করে মোট সুদকে তা দিয়ে ভাগ করুন।',
    };
  }
  const r = pick(rng, [5, 6, 8, 10]);
  const t = pick(rng, [2, 3, 4, 5]);
  const p = pick(rng, [1000, 1500, 2000, 2500, 3000, 4000, 5000]);
  const amt = p + (p * r * t) / 100;
  const { options, correctIndex } = buildNumericOptions(rng, p, { decimals: 0, prefix: '₹', step: 200 });
  return {
    questionEn: `What principal will amount to ₹${amt} in ${t} years at ${r}% per annum simple interest?`,
    questionBn: `বার্ষিক ${r}% সরল সুদে কোন আসল ${t} বছরে সুদে-আসলে ₹${amt} টাকা হবে?`,
    options,
    correctIndex,
    formula: 'P = (A × 100) / (100 + R × T)',
    explanationBn: `আসল P = (${amt} × 100) / (100 + ${r * t}) = ₹${p}।`,
    trickBn: 'সুদে-আসল = (100 + RT)% ধরে 100% এর মান বের করুন।',
  };
};

// 10. Compound Interest (5 templates)
const genCompoundInterest: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 5;
  if (mode === 0) {
    const p = pick(rng, [2000, 4000, 5000, 8000, 10000, 12000, 20000]);
    const r = pick(rng, [5, 10, 20]);
    const ci = roundNum(p * Math.pow(1 + r / 100, 2) - p, 2);
    const { options, correctIndex } = buildNumericOptions(rng, ci, { decimals: 0, prefix: '₹' });
    return {
      questionEn: `Find the compound interest on ₹${p} for 2 years at ${r}% per annum compounded annually.`,
      questionBn: `বার্ষিক ${r}% চক্রবৃদ্ধি সুদের হারে ₹${p} টাকার ২ বছরের চক্রবৃদ্ধি সুদ কত?`,
      options,
      correctIndex,
      formula: 'CI = P × [(1 + R/100)² − 1]',
      explanationBn: `সমূল চক্রবৃদ্ধি = ₹${p + ci}। চক্রবৃদ্ধি সুদ = ${p + ci} − ${p} = ₹${ci}।`,
      trickBn: '২ বছরের কার্যকর হার = 2R + R²/100% (যেমন ১০% হারে ২১%)।',
    };
  }
  if (mode === 1) {
    const p = pick(rng, [2500, 4000, 5000, 8000, 10000, 15000, 20000]);
    const r = pick(rng, [4, 5, 8, 10, 12, 20]);
    const diff = roundNum((p * r * r) / 10000, 2);
    const { options, correctIndex } = buildNumericOptions(rng, diff, { decimals: 2, prefix: '₹' });
    return {
      questionEn: `Find the difference between compound interest and simple interest on ₹${p} for 2 years at ${r}% per annum.`,
      questionBn: `বার্ষিক ${r}% সুদের হারে ₹${p} টাকার ২ বছরের চক্রবৃদ্ধি ও সরল সুদের পার্থক্য কত?`,
      options,
      correctIndex,
      formula: 'CI − SI (2 yrs) = P × (R / 100)²',
      explanationBn: `পার্থক্য = ${p} × (${r}/100)² = ₹${diff}।`,
      trickBn: '২ বছরের পার্থক্য = P × R² ÷ ১০০০০।',
    };
  }
  if (mode === 2) {
    // 3-year CI - SI difference!
    const p = pick(rng, [10000, 20000, 25000, 40000, 50000]);
    const r = pick(rng, [5, 10]);
    const diff = roundNum((p * r * r * (300 + r)) / 1000000, 2);
    const { options, correctIndex } = buildNumericOptions(rng, diff, { decimals: 2, prefix: '₹', step: 25 });
    return {
      questionEn: `Find the difference between CI and SI on ₹${p} for 3 years at ${r}% per annum.`,
      questionBn: `বার্ষিক ${r}% সুদের হারে ₹${p} টাকার ৩ বছরের চক্রবৃদ্ধি ও সরল সুদের পার্থক্য কত?`,
      options,
      correctIndex,
      formula: 'CI − SI (3 yrs) = P(R/100)² × (3 + R/100)',
      explanationBn: `পার্থক্য = ${p} × (${r}/100)² × (300 + ${r})/100 = ₹${diff}।`,
      trickBn: '১০% হারে ৩ বছরের CI − SI সর্বদা ৩.১% (২ বছরে ১%)।',
    };
  }
  if (mode === 3) {
    // Sum becomes k times in t years -> k^m times in m*t years
    const k = pick(rng, [2, 3]);
    const t = pick(rng, [3, 4, 5, 6, 7]);
    const m = pick(rng, [2, 3, 4]);
    const target = Math.pow(k, m);
    const ans = t * m;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, unit: ' yrs', step: t });
    return {
      questionEn: `At compound interest, a sum becomes ${k} times itself in ${t} years. In how many years will it become ${target} times itself?`,
      questionBn: `চক্রবৃদ্ধি সুদে কোনো আসল ${t} বছরে ${k} গুণ হলে, কত বছরে তা ${target} গুণ হবে?`,
      options,
      correctIndex,
      formula: 'If k^1 in t yrs, then k^m in m × t yrs',
      explanationBn: `${target} = ${k}^${m}। তাই প্রয়োজনীয় সময় = ${m} × ${t} = ${ans} বছর।`,
      trickBn: 'লক্ষ্য গুণকে ভিত্তিতে ঘাত (k^m) আকারে লিখে ঘাত × সময় করুন।',
    };
  }
  const p = pick(rng, [4000, 5000, 8000, 10000, 16000, 20000, 25000]);
  const r = pick(rng, [5, 10, 20]);
  const diff = (p * r * r) / 10000;
  const { options, correctIndex } = buildNumericOptions(rng, p, { decimals: 0, prefix: '₹', step: 500 });
  return {
    questionEn: `The difference between CI and SI on a sum for 2 years at ${r}% p.a. is ₹${diff}. Find the sum.`,
    questionBn: `বার্ষিক ${r}% হারে কোনো আসলের ২ বছরের চক্রবৃদ্ধি ও সরল সুদের পার্থক্য ₹${diff} হলে আসল কত?`,
    options,
    correctIndex,
    formula: 'P = (CI − SI) × (100 / R)²',
    explanationBn: `আসল P = ${diff} × (100 / ${r})² = ₹${p}।`,
    trickBn: 'পার্থক্য × (১০০/R)² = আসল।',
  };
};

// 11. Ratio & Proportion (5 templates)
const genRatioProportion: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 5;
  if (mode === 0) {
    const pairs: [number, number, number][] = [
      [4, 9, 6], [4, 16, 8], [9, 16, 12], [9, 25, 15], [16, 25, 20],
      [8, 18, 12], [12, 27, 18], [4, 25, 10], [16, 36, 24], [9, 49, 21],
    ];
    const [a, b, ans] = pick(rng, pairs);
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 2 });
    return {
      questionEn: `Find the mean proportional between ${a} and ${b}.`,
      questionBn: `${a} এবং ${b} এর মধ্য সমানুপাতী কত?`,
      options,
      correctIndex,
      formula: 'Mean Proportional = √(a × b)',
      explanationBn: `মধ্য সমানুপাতী = √(${a} × ${b}) = √${a * b} = ${ans}।`,
      trickBn: 'দুটি সংখ্যার গুণফলের বর্গমূল বের করুন।',
    };
  }
  if (mode === 1) {
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, a + 1, 9);
    const unit = pick(rng, [50, 80, 100, 120, 150, 200, 250]);
    const total = (a + b) * unit;
    const shareA = a * unit;
    const { options, correctIndex } = buildNumericOptions(rng, shareA, { decimals: 0, prefix: '₹', step: unit / 2 });
    return {
      questionEn: `₹${total} is divided between A and B in the ratio ${a}:${b}. Find A's share.`,
      questionBn: `₹${total} টাকা A ও B-এর মধ্যে ${a}:${b} অনুপাতে ভাগ করলে A কত টাকা পাবে?`,
      options,
      correctIndex,
      formula: "A's Share = Total × [a / (a + b)]",
      explanationBn: `A-এর অংশ = ${total} × (${a}/${a + b}) = ₹${shareA}।`,
      trickBn: 'মোট টাকাকে অনুপাতের যোগফল দিয়ে ভাগ × A-এর অনুপাত।',
    };
  }
  if (mode === 2) {
    const triples: [number, number, number][] = [
      [4, 6, 9], [6, 12, 24], [8, 12, 18], [9, 12, 16], [4, 8, 16],
      [10, 20, 40], [12, 18, 27], [16, 24, 36], [5, 10, 20],
    ];
    const [a, b, ans] = pick(rng, triples);
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 2 });
    return {
      questionEn: `Find the third proportional to ${a} and ${b}.`,
      questionBn: `${a} এবং ${b} এর তৃতীয় সমানুপাতী কত?`,
      options,
      correctIndex,
      formula: 'Third Proportional = b² / a',
      explanationBn: `তৃতীয় সমানুপাতী = (${b}²) / ${a} = ${ans}।`,
      trickBn: 'দ্বিতীয় সংখ্যাটির বর্গকে প্রথম সংখ্যা দিয়ে ভাগ করুন।',
    };
  }
  if (mode === 3) {
    // Coin bag problem (1 Rs, 50p, 25p)
    const r1 = randInt(rng, 2, 5);
    const r2 = randInt(rng, 2, 6);
    const r3 = randInt(rng, 4, 8);
    // value ratio in quarters (4:2:1)
    const totalQuarters = r1 * 4 + r2 * 2 + r3;
    const unit = pick(rng, [4, 8, 12, 16, 20]);
    const totalRs = (totalQuarters * unit) / 4;
    const count50p = r2 * unit;
    const { options, correctIndex } = buildNumericOptions(rng, count50p, { decimals: 0, unit: ' coins', step: 8 });
    return {
      questionEn: `A bag contains ₹1, 50p, and 25p coins in the ratio ${r1}:${r2}:${r3}. If the total value is ₹${totalRs}, find the number of 50p coins.`,
      questionBn: `একটি ব্যাগে ১ টাকা, ৫০ পয়সা ও ২৫ পয়সার মুদ্রার সংখ্যার অনুপাত ${r1}:${r2}:${r3}। মোট মূল্য ₹${totalRs} টাকা হলে ৫০ পয়সার মুদ্রার সংখ্যা কত?`,
      options,
      correctIndex,
      formula: 'Convert coin count ratio to Rupee value ratio',
      explanationBn: `১ ইউনিটে মূল্য = ₹${r1} + ₹${r2 * 0.5} + ₹${r3 * 0.25} = ₹${totalQuarters / 4}। মোট ইউনিট = ${totalRs} ÷ ${totalQuarters / 4} = ${unit}। ৫০ পয়সার মুদ্রা = ${r2} × ${unit} = ${count50p}টি।`,
      trickBn: 'সব মুদ্রাকে টাকায় রূপান্তর করে মোট টাকাকে ভাগ করলেই ১ ইউনিট বেরোয়।',
    };
  }
  const x1 = randInt(rng, 2, 5);
  const y1 = randInt(rng, 2, 5);
  const x2 = randInt(rng, 2, 5);
  const y2 = randInt(rng, 2, 5);
  const g = gcd(x1 * x2, y1 * y2);
  const ac1 = (x1 * x2) / g;
  const ac2 = (y1 * y2) / g;
  const correctStr = `${ac1}:${ac2}`;
  const set = new Set<string>([correctStr, `${ac2}:${ac1}`, `${ac1 + 1}:${ac2}`, `${ac1}:${ac2 + 1}`]);
  while (set.size < 4) set.add(`${ac1 + set.size}:${ac2 + 2}`);
  const opts = Array.from(set).sort(() => rng() - 0.5);
  return {
    questionEn: `If A:B = ${x1}:${y1} and B:C = ${x2}:${y2}, find A:C.`,
    questionBn: `যদি A:B = ${x1}:${y1} এবং B:C = ${x2}:${y2} হয়, তবে A:C কত?`,
    options: opts,
    correctIndex: opts.indexOf(correctStr),
    formula: 'A/C = (A/B) × (B/C)',
    explanationBn: `A/C = (${x1}/${y1}) × (${x2}/${y2}) = ${ac1}/${ac2} = ${correctStr}।`,
    trickBn: 'দুটি অনুপাতকে ভগ্নাংশ হিসেবে গুণ করে লঘিষ্ঠ আকারে প্রকাশ করুন।',
  };
};

// 12. Partnership (3 templates)
const genPartnership: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 3;
  if (mode === 0) {
    const a = pick(rng, [2000, 3000, 4000, 5000, 6000]);
    const b = pick(rng, [3000, 4000, 5000, 6000, 8000]);
    const g = gcd(a, b);
    const ra = a / g;
    const rb = b / g;
    const unit = pick(rng, [200, 300, 400, 500, 600]);
    const totalProfit = (ra + rb) * unit;
    const shareB = rb * unit;
    const { options, correctIndex } = buildNumericOptions(rng, shareB, { decimals: 0, prefix: '₹', step: unit / 2 });
    return {
      questionEn: `A and B invest ₹${a} and ₹${b} respectively in a business for 1 year. If the total profit is ₹${totalProfit}, find B's share.`,
      questionBn: `A ও B একটি ব্যবসায় যথাক্রমে ₹${a} ও ₹${b} টাকা ১ বছরের জন্য বিনিয়োগ করেন। মোট লাভ ₹${totalProfit} হলে B কত টাকা পাবে?`,
      options,
      correctIndex,
      formula: 'Profit Ratio = Capital A : Capital B',
      explanationBn: `মূলধনের অনুপাত = ${ra}:${rb}। B-এর লভ্যাংশ = ${totalProfit} × (${rb}/${ra + rb}) = ₹${shareB}।`,
      trickBn: 'সময় সমান হলে মূলধনের অনুপাতেই লভ্যাংশ ভাগ হয়।',
    };
  }
  if (mode === 1) {
    // 3 partners equal time
    const r = pick(rng, [[2, 3, 5], [3, 4, 5], [1, 2, 3], [2, 3, 4], [3, 5, 7]]);
    const unit = pick(rng, [200, 300, 400, 500]);
    const sum = r[0] + r[1] + r[2];
    const total = sum * unit;
    const ans = r[2] * unit;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, prefix: '₹', step: unit / 2 });
    return {
      questionEn: `A, B, and C invest in the ratio ${r[0]}:${r[1]}:${r[2]} for a year. Out of a total profit of ₹${total}, find C's share.`,
      questionBn: `A, B ও C একটি ব্যবসায় ${r[0]}:${r[1]}:${r[2]} অনুপাতে মূলধন বিনিয়োগ করেন। মোট লাভ ₹${total} টাকা হলে C কত টাকা পাবে?`,
      options,
      correctIndex,
      formula: "Share = Total Profit × [Ratio / Sum of Ratios]",
      explanationBn: `মোট অনুপাত = ${sum}। C-এর অংশ = ${total} × (${r[2]}/${sum}) = ₹${ans}।`,
      trickBn: 'মোট লাভ ÷ অনুপাতের যোগফল × যার অংশ বের করবেন।',
    };
  }
  const c1 = pick(rng, [2000, 3000, 4000, 5000]);
  const t1 = pick(rng, [6, 8, 9, 12]);
  const c2 = pick(rng, [3000, 4000, 6000, 8000]);
  const t2 = pick(rng, [4, 6, 8, 12]);
  const p1 = c1 * t1;
  const p2 = c2 * t2;
  const g = gcd(p1, p2);
  const r1 = p1 / g;
  const r2 = p2 / g;
  const unit = pick(rng, [100, 200, 250, 300]);
  const totalProfit = (r1 + r2) * unit;
  const shareA = r1 * unit;
  const { options, correctIndex } = buildNumericOptions(rng, shareA, { decimals: 0, prefix: '₹', step: unit });
  return {
    questionEn: `A invests ₹${c1} for ${t1} months and B invests ₹${c2} for ${t2} months. Out of a profit of ₹${totalProfit}, what is A's share?`,
    questionBn: `A ₹${c1} টাকা ${t1} মাসের জন্য এবং B ₹${c2} টাকা ${t2} মাসের জন্য বিনিয়োগ করেন। মোট ₹${totalProfit} টাকা লাভ হলে A কত পাবে?`,
    options,
    correctIndex,
    formula: 'Profit Ratio = (C1 × T1) : (C2 × T2)',
    explanationBn: `লভ্যাংশের অনুপাত = (${c1}×${t1}) : (${c2}×${t2}) = ${r1}:${r2}। A-এর অংশ = ₹${shareA}।`,
    trickBn: 'মূলধন × সময় বের করে তার অনুপাতে মোট লাভ ভাগ করুন।',
  };
};

export const GENERATORS_PART_A: Record<string, ChapterGeneratorFn> = {
  'number-system': genNumberSystem,
  'hcf-lcm': genHcfLcm,
  simplification: genSimplification,
  'surds-indices': genSurdsIndices,
  average: genAverage,
  percentage: genPercentage,
  'profit-loss': genProfitLoss,
  discount: genDiscount,
  'simple-interest': genSimpleInterest,
  'compound-interest': genCompoundInterest,
  'ratio-proportion': genRatioProportion,
  partnership: genPartnership,
};
