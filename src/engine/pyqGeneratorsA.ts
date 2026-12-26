import type { ChapterGeneratorFn } from './generatorsPartA';
import { buildNumericOptions, gcd, lcm, pick, randInt, roundNum } from './prng';

function getPyqTag(level: number): string {
  if (level <= 70) return 'WBP & KP PYQ Pattern';
  if (level <= 80) return 'RRB NTPC / Group D PYQ';
  if (level <= 90) return 'SSC CGL / CHSL / GD PYQ';
  return 'WBCS & Bank PYQ Pattern';
}

function pyqOpts(rng: () => number, answer: number, label = '', allowNegative = false) {
  const isRupeePrefix = label === '₹';
  return buildNumericOptions(rng, answer, {
    prefix: isRupeePrefix ? '₹' : '',
    unit: isRupeePrefix ? '' : label,
    allowNegative,
  });
}


// Chapter 1: Number System — Previous 5 Years Exam Patterns
const pyqNumberSystem: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 6;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Classic remainder of (a^n + k) / (a - 1)
    const a = pick(rng, [7, 8, 9, 13, 17, 19, 23, 25]);
    const exp = pick(rng, [17, 19, 23, 29, 31, 37, 41, 49, 67]);
    const k = randInt(rng, 2, a - 2);
    const ans = (1 + k) % (a - 1);
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `What is the remainder when (${a}^${exp} + ${k}) is divided by ${a - 1}? [${tag}]`,
      questionBn: `(${a}^${exp} + ${k})-কে ${a - 1} দিয়ে ভাগ করলে ভাগশেষ কত হবে?`,
      options,
      correctIndex,
      formula: `a ≡ 1 (mod a − 1) ⇒ (aⁿ + k) ≡ (1 + k) (mod a − 1)`,
      explanationBn: `${a}-কে ${a - 1} দিয়ে ভাগ করলে ভাগশেষ 1। তাই ${a}^${exp} এর ভাগশেষ = 1^${exp} = 1। মোট = 1 + ${k} = ${1 + k}। ${a - 1} দিয়ে ভাগ করলে ভাগশেষ = ${ans}।`,
      trickBn: `ভাজক (a−1) হলে সবসময় a = 1 বসিয়ে দিন: (1 + ${k}) mod ${a - 1} = ${ans}!`,
    };
  }

  if (mode === 1) {
    // Total number of positive divisors (SSC/RRB classic)
    const pairs: [number, number, number][] = [
      [2, 3, 12], [2, 3, 16], [2, 3, 18], [2, 5, 16], [3, 5, 12],
      [2, 7, 12], [2, 3, 20], [2, 5, 12], [3, 7, 9],
    ];
    const [p1, p2] = pick(rng, pairs);
    const e1 = randInt(rng, 2, 4);
    const e2 = randInt(rng, 1, 3);
    const n = Math.pow(p1, e1) * Math.pow(p2, e2);
    const ans = (e1 + 1) * (e2 + 1);
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `Find the total number of positive factors (divisors) of ${n}. [${tag}]`,
      questionBn: `${n} সংখ্যাটির মোট কতগুলি ধনাত্মক গুণনীয়ক (উৎপাদক) আছে?`,
      options,
      correctIndex,
      formula: `If N = pᵃ × qᵇ, Total Factors = (a + 1)(b + 1)`,
      explanationBn: `মৌলিক উৎপাদকে বিশ্লেষণ: ${n} = ${p1}^${e1} × ${p2}^${e2}। মোট গুণনীয়ক = (${e1} + 1)(${e2} + 1) = ${e1 + 1} × ${e2 + 1} = ${ans}।`,
      trickBn: `ঘাতগুলির সঙ্গে 1 যোগ করে গুণ করুন—(a+1)(b+1) = ${ans}টি।`,
    };
  }

  if (mode === 2) {
    // Divisibility by 9/11 missing digit (SSC CGL/CHSL #1 PYQ)
    const d1 = randInt(rng, 2, 8);
    const d2 = randInt(rng, 1, 9);
    const d3 = randInt(rng, 0, 8);
    const d4 = randInt(rng, 1, 9);
    const partial = d1 + d2 + d3 + d4;
    const star = (9 - (partial % 9)) % 9;
    const { options, correctIndex } = pyqOpts(rng, star, '', false);
    return {
      questionEn: `If the 5-digit number ${d1}${d2}*${d3}${d4} is completely divisible by 9, what is the value of *? [${tag}]`,
      questionBn: `${d1}${d2}*${d3}${d4} সংখ্যাটি 9 দ্বারা সম্পূর্ণ বিভাজ্য হলে * চিহ্নের মান কত?`,
      options,
      correctIndex,
      formula: `Divisible by 9 ⇔ Sum of digits is a multiple of 9`,
      explanationBn: `অঙ্কগুলির যোগফল = ${d1} + ${d2} + * + ${d3} + ${d4} = ${partial} + *। ${partial}-এর পর 9-এর নিকটতম গুণিতক ${partial + star}। তাই * = ${star}।`,
      trickBn: `অঙ্কগুলি যোগ করে দেখুন 9-এর গুণিতক হতে আর কত কম পড়ছে—উত্তর ${star}।`,
    };
  }

  if (mode === 3) {
    // Two-stage remainder problem (WBP/KP classic!)
    const k = randInt(rng, 2, 4);
    const d2 = pick(rng, [7, 9, 11, 12, 13, 15]);
    const d1 = d2 * k;
    const r1 = randInt(rng, d2 + 2, d1 - 2);
    const ans = r1 % d2;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `A number when divided by ${d1} leaves remainder ${r1}. What remainder will it leave when divided by ${d2}? [${tag}]`,
      questionBn: `একটি সংখ্যাকে ${d1} দিয়ে ভাগ করলে ভাগশেষ ${r1} থাকে। ওই সংখ্যাকে ${d2} দিয়ে ভাগ করলে ভাগশেষ কত থাকবে?`,
      options,
      correctIndex,
      formula: `Since ${d2} divides ${d1}, required remainder = r₁ mod d₂`,
      explanationBn: `যেহেতু ${d2} দিয়ে ${d1} সম্পূর্ণ বিভাজ্য, তাই সরাসরি প্রথম ভাগশেষ ${r1}-কে ${d2} দিয়ে ভাগ করুন। ${r1} ÷ ${d2} করলে ভাগশেষ = ${ans}।`,
      trickBn: `প্রথম ভাজক দ্বিতীয়টির গুণিতক হলে কেবল ভাগশেষকে ভাগ করুন: ${r1} mod ${d2} = ${ans}।`,
    };
  }

  if (mode === 4) {
    // Divisibility by 11 missing digit (RRB/SSC/WBCS)
    const a = randInt(rng, 2, 8);
    const c = randInt(rng, 1, 8);
    const e = randInt(rng, 1, 7);
    const b = randInt(rng, 1, 6);
    const oddSum = a + c + e;
    // Choose x so (oddSum - (b + x)) is 0 or 11
    let x = oddSum - b;
    if (x > 9) x -= 11;
    if (x < 0) x += 11;
    const { options, correctIndex } = pyqOpts(rng, x, '', false);
    return {
      questionEn: `Find the digit x if ${a}${b}${c}x${e} is divisible by 11. [${tag}]`,
      questionBn: `${a}${b}${c}x${e} সংখ্যাটি 11 দ্বারা বিভাজ্য হলে x-এর মান কত?`,
      options,
      correctIndex,
      formula: `(Sum of odd-place digits) − (Sum of even-place digits) = 0 or multiple of 11`,
      explanationBn: `বিজোড় স্থানের যোগফল = ${a}+${c}+${e} = ${oddSum}। জোড় স্থানের যোগফল = ${b}+x। পার্থক্য 0 বা 11 হতে x = ${x}।`,
      trickBn: `একান্তর অঙ্কগুলোর যোগফলের পার্থক্য 0 বা 11 বানান → x = ${x}।`,
    };
  }

  // Unit digit difference/sum cyclicity
  const base = pick(rng, [3, 7, 8, 9]);
  const e1 = randInt(rng, 15, 79);
  const b2 = pick(rng, [2, 4, 6]);
  const e2 = randInt(rng, 12, 65);
  const lastDigitPow = (b: number, e: number) => {
    const r = e % 4 === 0 ? 4 : e % 4;
    return Math.pow(b % 10, r) % 10;
  };
  const ans = (lastDigitPow(base, e1) + lastDigitPow(b2, e2)) % 10;
  const { options, correctIndex } = pyqOpts(rng, ans, '', false);
  return {
    questionEn: `What is the unit digit of (${base}^${e1} + ${b2}^${e2})? [${tag}]`,
    questionBn: `(${base}^${e1} + ${b2}^${e2})-এর এককের অঙ্ক কত?`,
    options,
    correctIndex,
    formula: `Divide exponent by 4; remainder r (take 4 if 0) determines cycle digit`,
    explanationBn: `${base}^${e1}-এর এককের অঙ্ক = ${lastDigitPow(base, e1)} এবং ${b2}^${e2}-এর এককের অঙ্ক = ${lastDigitPow(b2, e2)}। যোগ করে এককের অঙ্ক = ${ans}।`,
    trickBn: `ঘাতকে 4 দিয়ে ভাগ করে শেষ অঙ্ক বের করুন ও যোগ করুন → ${ans}!`,
  };
};

// Chapter 2: HCF & LCM — Previous 5 Years Exam Patterns
const pyqHcfLcm: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 5;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Smallest number leaving constant remainder r
    const triples: [number, number, number][] = [
      [12, 15, 20], [8, 12, 15], [10, 15, 20], [12, 18, 24], [15, 20, 25], [9, 12, 15],
    ];
    const [a, b, c] = pick(rng, triples);
    const r = randInt(rng, 2, 7);
    const L = lcm(lcm(a, b), c);
    const ans = L + r;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `Find the least number which when divided by ${a}, ${b}, and ${c} leaves remainder ${r} in each case. [${tag}]`,
      questionBn: `কোন ক্ষুদ্রতম সংখ্যাকে ${a}, ${b} ও ${c} দিয়ে ভাগ করলে প্রতি ক্ষেত্রে ভাগশেষ ${r} থাকে?`,
      options,
      correctIndex,
      formula: `Required number = LCM(a, b, c) + r`,
      explanationBn: `${a}, ${b}, ${c}-এর ল.সা.গু = ${L}। প্রতি ক্ষেত্রে ${r} ভাগশেষ রাখতে সংখ্যাটি = ${L} + ${r} = ${ans}।`,
      trickBn: `একই ভাগশেষ r থাকলে ল.সা.গু + r করুন: ${L} + ${r} = ${ans}।`,
    };
  }

  if (mode === 1) {
    // Bells tolling together (classic WBP/KP/RRB +1 trap!)
    const sets: [number, number, number][] = [[4, 6, 8], [6, 8, 12], [5, 10, 15], [3, 4, 6], [6, 9, 12]];
    const [a, b, c] = pick(rng, sets);
    const L = lcm(lcm(a, b), c);
    const totalMin = pick(rng, [12, 18, 24, 30, 36]);
    const ans = Math.floor((totalMin * 60) / L) + 1;
    const { options, correctIndex } = pyqOpts(rng, ans, ' times', false);
    return {
      questionEn: `Three bells toll at intervals of ${a}, ${b}, and ${c} seconds. If they toll together at the start, how many times will they toll together in ${totalMin} minutes? [${tag}]`,
      questionBn: `তিনটি ঘণ্টা যথাক্রমে ${a}, ${b} ও ${c} সেকেন্ড অন্তর বাজে। শুরুতে একসাথে বাজার পর ${totalMin} মিনিটে মোট কতবার একসাথে বাজবে?`,
      options,
      correctIndex,
      formula: `Times = ⌊Total time ÷ LCM⌋ + 1`,
      explanationBn: `ল.সা.গু = ${L} সেকেন্ড। ${totalMin} মিনিট = ${totalMin * 60} সেকেন্ড। মোট একসাথে বাজবে = (${totalMin * 60} ÷ ${L}) + 1 = ${ans} বার।`,
      trickBn: `শুরুর বারটি (+1) ভুলবেন না! ${totalMin * 60}÷${L} + 1 = ${ans}।`,
    };
  }

  if (mode === 2) {
    // Same remainder HCF of pairwise differences (SSC/WBCS classic)
    const d = pick(rng, [7, 9, 11, 12, 13, 15, 18]);
    const r = randInt(rng, 2, d - 1);
    const k1 = randInt(rng, 3, 6);
    const k2 = k1 + randInt(rng, 2, 4);
    const k3 = k2 + randInt(rng, 1, 3);
    const x = d * k1 + r;
    const y = d * k2 + r;
    const z = d * k3 + r;
    const ans = gcd(gcd(y - x, z - y), z - x);
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `Find the greatest number that divides ${x}, ${y}, and ${z} leaving the same remainder in each case. [${tag}]`,
      questionBn: `কোন বৃহত্তম সংখ্যা দিয়ে ${x}, ${y} এবং ${z}-কে ভাগ করলে প্রতি ক্ষেত্রে একই ভাগশেষ থাকবে?`,
      options,
      correctIndex,
      formula: `Greatest divisor = HCF(|y − x|, |z − y|, |z − x|)`,
      explanationBn: `বিয়োগফল: ${y}−${x} = ${y - x}, ${z}−${y} = ${z - y}। এদের গ.সা.গু = ${ans}।`,
      trickBn: `সংখ্যাগুলির বিয়োগফলের গ.সা.গু বের করুন → ${ans}।`,
    };
  }

  if (mode === 3) {
    // Ratio and LCM -> find sum (WBP/KP classic)
    const [p, q] = pick(rng, [[2, 3], [3, 4], [3, 5], [4, 5], [5, 6]]);
    const h = randInt(rng, 4, 14);
    const L = p * q * h;
    const ans = (p + q) * h;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `Two numbers are in the ratio ${p}:${q} and their LCM is ${L}. Find the sum of the two numbers. [${tag}]`,
      questionBn: `দুটি সংখ্যার অনুপাত ${p}:${q} এবং তাদের ল.সা.গু ${L} হলে সংখ্যা দুটির যোগফল কত?`,
      options,
      correctIndex,
      formula: `HCF = LCM ÷ (p × q); Sum = (p + q) × HCF`,
      explanationBn: `গ.সা.গু = ${L} ÷ (${p} × ${q}) = ${h}। তাই সংখ্যা দুটির যোগফল = (${p} + ${q}) × ${h} = ${ans}।`,
      trickBn: `ল.সা.গু কে অনুপাতের গুণফল দিয়ে ভাগ করলেই গ.সা.গু (${h}) পাবেন!`,
    };
  }

  // Different remainders with constant difference k
  const [a, b, c] = pick(rng, [[10, 12, 15], [12, 15, 18], [8, 12, 16], [15, 20, 24]]);
  const k = randInt(rng, 2, 5);
  const L = lcm(lcm(a, b), c);
  const ans = L - k;
  const { options, correctIndex } = pyqOpts(rng, ans, '', false);
  return {
    questionEn: `Find the least number which when divided by ${a}, ${b}, ${c} leaves remainders ${a - k}, ${b - k}, ${c - k} respectively. [${tag}]`,
    questionBn: `কোন ক্ষুদ্রতম সংখ্যাকে ${a}, ${b}, ${c} দিয়ে ভাগ করলে যথাক্রমে ${a - k}, ${b - k}, ${c - k} ভাগশেষ থাকবে?`,
    options,
    correctIndex,
    formula: `Common diff k = d − r; Answer = LCM(a, b, c) − k`,
    explanationBn: `প্রতিটি ক্ষেত্রে পার্থক্য সমান = ${k}। ল.সা.গু = ${L}। উত্তর = ${L} − ${k} = ${ans}।`,
    trickBn: `ভাজক − ভাগশেষ সব ক্ষেত্রেই ${k}, তাই সরাসরি LCM − ${k} = ${ans}!`,
  };
};

// Chapter 3: Simplification — Previous 5 Years Exam Patterns
const pyqSimplification: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 4;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // (a^3 + b^3)/(a^2 - ab + b^2) = a + b
    const a = randInt(rng, 125, 480);
    const b = randInt(rng, 110, 390);
    const ans = a + b;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `Evaluate: (${a}³ + ${b}³) / (${a}² − ${a}×${b} + ${b}²) [${tag}]`,
      questionBn: `মান নির্ণয় করুন: (${a}³ + ${b}³) ÷ (${a}² − ${a}×${b} + ${b}²)`,
      options,
      correctIndex,
      formula: `(a³ + b³) / (a² − ab + b²) = a + b`,
      explanationBn: `বীজগাণিতিক অভেদ অনুযায়ী ওপরের রাশি (a+b)(a²−ab+b²)। নিচের অংশ কেটে গেলে উত্তর কেবল a + b = ${a} + ${b} = ${ans}।`,
      trickBn: `লবে '+' চিহ্ন থাকলে সরাসরি দুটি সংখ্যা যোগ করুন: ${a} + ${b} = ${ans}!`,
    };
  }

  if (mode === 1) {
    // (a^3 - b^3)/(a^2 + ab + b^2) = a - b
    const b = randInt(rng, 120, 350);
    const a = b + randInt(rng, 85, 290);
    const ans = a - b;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `Evaluate: (${a}³ − ${b}³) / (${a}² + ${a}×${b} + ${b}²) [${tag}]`,
      questionBn: `মান নির্ণয় করুন: (${a}³ − ${b}³) ÷ (${a}² + ${a}×${b} + ${b}²)`,
      options,
      correctIndex,
      formula: `(a³ − b³) / (a² + ab + b²) = a − b`,
      explanationBn: `অভেদ অনুযায়ী ফলাফল সরাসরি a − b = ${a} − ${b} = ${ans}।`,
      trickBn: `লবে '−' চিহ্ন থাকলে সরাসরি বিয়োগ করুন: ${a} − ${b} = ${ans}!`,
    };
  }

  if (mode === 2) {
    // Recurring decimal to lowest fraction numerator + denominator
    const digit = pick(rng, [1, 2, 4, 5, 7, 8]);
    const val = digit;
    const d = gcd(val, 9);
    const num = val / d;
    const den = 9 / d;
    const ans = num + den;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `Express 0.${digit}${digit}${digit}... as a fraction p/q in lowest form. What is p + q? [${tag}]`,
      questionBn: `0.${digit}${digit}${digit}... (আবৃত্ত দশমিক) কে লঘিষ্ঠ ভগ্নাংশ p/q আকারে প্রকাশ করলে p + q কত?`,
      options,
      correctIndex,
      formula: `0.ā = a / 9`,
      explanationBn: `0.${digit}̄ = ${digit}/9 = ${num}/${den} (লঘিষ্ঠ)। তাই p + q = ${num} + ${den} = ${ans}।`,
      trickBn: `পুনরাবৃত্ত অঙ্কের নিচে 9 বসান, কাটাকাটি করে যোগ করুন → ${ans}।`,
    };
  }

  // Continued fraction 1 + 1/(1 + 1/x)
  const x = pick(rng, [2, 3, 4, 5]);
  const num = 2 * x + 1;
  const den = x + 1;
  const g = gcd(num, den);
  const ans = `${num / g}/${den / g}`;
  const wrongs = [`${(num + 1) / gcd(num + 1, den)}/${den / gcd(num + 1, den)}`, `${num / g + 1}/${den / g}`, `${den / g}/${num / g}`];
  const opts = [ans, ...wrongs.filter((w, i, arr) => w !== ans && arr.indexOf(w) === i)].slice(0, 4);
  while (opts.length < 4) opts.push(`${num + opts.length}/${den}`);
  const finalOpts = [...opts].sort(() => rng() - 0.5);
  return {
    questionEn: `Simplify the continued fraction: 1 + 1 / (1 + 1/${x}) [${tag}]`,
    questionBn: `সিঁড়ি ভগ্নাংশটির মান নির্ণয় করুন: 1 + 1 / (1 + 1/${x})`,
    options: finalOpts,
    correctIndex: finalOpts.indexOf(ans),
    formula: `1 + 1/(1 + 1/x) = 1 + x/(x+1) = (2x+1)/(x+1)`,
    explanationBn: `নিচ থেকে শুরু: 1 + 1/${x} = ${x + 1}/${x}। উল্টে দিলে ${x}/${x + 1}। আবার 1 যোগ করলে = (${x + 1}+${x})/${x + 1} = ${ans}।`,
    trickBn: `সিঁড়ি ভগ্নাংশে সবসময় নিচের ধাপ থেকে ওপরে হিসাব করুন → ${ans}।`,
  };
};

// Chapter 4: Surds & Indices — Previous 5 Years Exam Patterns
const pyqSurdsIndices: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 4;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Nested infinite sqrt(k + sqrt(k + ...))
    const n = randInt(rng, 2, 11);
    const k = n * (n + 1);
    const ans = n + 1;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `Find the value of √(${k} + √(${k} + √(${k} + ... ∞))). [${tag}]`,
      questionBn: `√(${k} + √(${k} + √(${k} + ... ∞)))-এর মান কত?`,
      options,
      correctIndex,
      formula: `If k = n(n+1), then √(k + √(k + ...)) = n + 1`,
      explanationBn: `${k}-কে পরপর দুটি সংখ্যার গুণফল আকারে লিখুন: ${n} × ${n + 1}। ভেতরে '+' চিহ্ন থাকায় বড় সংখ্যাটি উত্তর = ${ans}।`,
      trickBn: `${k} = ${n} × ${n + 1}; '+' থাকলে বড়টি (${ans}) উত্তর!`,
    };
  }

  if (mode === 1) {
    // Nested infinite minus sqrt(k - sqrt(k - ...))
    const n = randInt(rng, 2, 10);
    const k = n * (n + 1);
    const ans = n;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `Find the value of √(${k} − √(${k} − √(${k} − ... ∞))). [${tag}]`,
      questionBn: `√(${k} − √(${k} − √(${k} − ... ∞)))-এর মান কত?`,
      options,
      correctIndex,
      formula: `If k = n(n+1), then √(k − √(k − ...)) = n`,
      explanationBn: `${k} = ${n} × ${n + 1}। ভেতরে '−' চিহ্ন থাকায় ছোট সংখ্যাটি উত্তর = ${ans}।`,
      trickBn: `'−' চিহ্ন থাকলে ছোট উৎপাদকটিই উত্তর: ${ans}!`,
    };
  }

  if (mode === 2) {
    // Exponential equation 2^(x+a) = 2^b
    const base = pick(rng, [2, 3, 5]);
    const x = randInt(rng, 2, 7);
    const a = randInt(rng, 1, 3);
    const rhs = Math.pow(base, x + a);
    const { options, correctIndex } = pyqOpts(rng, x, '', false);
    return {
      questionEn: `If ${base}^(x + ${a}) = ${rhs}, find the value of x. [${tag}]`,
      questionBn: `যদি ${base}^(x + ${a}) = ${rhs} হয়, তবে x-এর মান কত?`,
      options,
      correctIndex,
      formula: `aᵐ = aⁿ ⇒ m = n`,
      explanationBn: `${rhs} = ${base}^${x + a}। তাই x + ${a} = ${x + a} ⇒ x = ${x}।`,
      trickBn: `দুই পাশের নিধান (base) সমান করুন, তারপর ঘাত সমান লিখুন → x = ${x}।`,
    };
  }

  // Infinite nested product sqrt(a sqrt(a sqrt(a ...))) = a
  const a = pick(rng, [3, 5, 6, 7, 11, 13, 17, 19]);
  const { options, correctIndex } = pyqOpts(rng, a, '', false);
  return {
    questionEn: `Find the value of √(${a}√(${a}√(${a}... ∞))). [${tag}]`,
    questionBn: `√(${a}√(${a}√(${a}... ∞)))-এর মান কত?`,
    options,
    correctIndex,
    formula: `√(a√(a√(a... ∞))) = a`,
    explanationBn: `ধরি x = √(${a}x) ⇒ x² = ${a}x ⇒ x = ${a}।`,
    trickBn: `অসীম গুণফল বর্গমূলের উত্তর ভেতরের সংখ্যাটিই (${a}) হয়!`,
  };
};

// Chapter 5: Average — Previous 5 Years Exam Patterns
const pyqAverage: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 4;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Batsman's nth innings raises average
    const n = randInt(rng, 11, 19);
    const oldAvg = randInt(rng, 25, 45);
    const inc = pick(rng, [2, 3, 4]);
    const score = oldAvg + inc * n;
    const ans = oldAvg + inc;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `A batsman scores ${score} runs in his ${n}th innings and thereby increases his average by ${inc}. What is his new average? [${tag}]`,
      questionBn: `একজন ব্যাটসম্যান ${n}-তম ইনিংসে ${score} রান করায় তার গড় রান ${inc} বেড়ে গেল। তার নতুন গড় কত?`,
      options,
      correctIndex,
      formula: `Old Avg = Score − (Increase × n); New Avg = Old Avg + Increase`,
      explanationBn: `আগের গড় = ${score} − (${inc} × ${n}) = ${oldAvg}। নতুন গড় = ${oldAvg} + ${inc} = ${ans}।`,
      trickBn: `পুরানো গড় = নতুন স্কোর − (বৃদ্ধি × মোট ইনিংস) = ${oldAvg}; নতুন গড় = ${ans}!`,
    };
  }

  if (mode === 1) {
    // Wrongly copied observation corrected
    const n = pick(rng, [10, 15, 20, 25]);
    const avg = randInt(rng, 40, 70);
    const wrong = randInt(rng, 25, 65);
    const diff = n * randInt(rng, 1, 3);
    const right = wrong + diff;
    const ans = roundNum(avg + diff / n, 2);
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `The average of ${n} numbers is ${avg}. Later it was found that ${right} was wrongly read as ${wrong}. Find the correct average. [${tag}]`,
      questionBn: `${n}টি সংখ্যার গড় ${avg}। পরে দেখা গেল ${right}-এর বদলে ভুল করে ${wrong} ধরা হয়েছিল। সঠিক গড় কত?`,
      options,
      correctIndex,
      formula: `Correct Avg = Old Avg + (Right − Wrong) / N`,
      explanationBn: `পার্থক্য = ${right} − ${wrong} = +${diff}। গড় বাড়বে = ${diff} ÷ ${n} = ${diff / n}। সঠিক গড় = ${ans}।`,
      trickBn: `সঠিক−ভুলকে মোট সংখ্যা দিয়ে ভাগ করে আগের গড়ের সাথে যোগ করুন → ${ans}।`,
    };
  }

  if (mode === 2) {
    // Replacement changes average weight
    const n = pick(rng, [6, 8, 10, 12]);
    const oldWt = randInt(rng, 45, 72);
    const inc = pick(rng, [1.5, 2, 2.5, 3]);
    const ans = roundNum(oldWt + n * inc, 1);
    const { options, correctIndex } = pyqOpts(rng, ans, ' kg', false);
    return {
      questionEn: `The average weight of ${n} persons increases by ${inc} kg when a new person replaces one weighing ${oldWt} kg. Find the weight of the new person. [${tag}]`,
      questionBn: `${n} জনের দলের একজনের (${oldWt} কেজি) পরিবর্তে নতুন একজন আসায় গড় ওজন ${inc} কেজি বেড়ে গেল। নতুন ব্যক্তির ওজন কত?`,
      options,
      correctIndex,
      formula: `New Weight = Replaced Weight + (N × Increase)`,
      explanationBn: `মোট ওজন বৃদ্ধি = ${n} × ${inc} = ${n * inc} কেজি। নতুন ব্যক্তির ওজন = ${oldWt} + ${n * inc} = ${ans} কেজি।`,
      trickBn: `নতুন ওজন = পুরানো ওজন + (সদস্য সংখ্যা × গড় বৃদ্ধি) = ${ans} কেজি!`,
    };
  }

  // Average of first n multiples of k
  const k = pick(rng, [3, 4, 5, 6, 7, 8, 9, 11]);
  const n = pick(rng, [7, 9, 11, 13, 15]);
  const ans = (k * (n + 1)) / 2;
  const { options, correctIndex } = pyqOpts(rng, ans, '', false);
  return {
    questionEn: `Find the average of the first ${n} multiples of ${k}. [${tag}]`,
    questionBn: `${k}-এর প্রথম ${n}টি গুণিতকের গড় কত?`,
    options,
    correctIndex,
    formula: `Avg = k × (n + 1) / 2`,
    explanationBn: `প্রথম গুণিতক ${k}, শেষ গুণিতক ${k * n}। গড় = (${k} + ${k * n}) ÷ 2 = ${ans}।`,
    trickBn: `মাঝের পদটিই গড় = ${k} × (${n}+1)/2 = ${ans}!`,
  };
};

// Chapter 6: Percentage — Previous 5 Years Exam Patterns
const pyqPercentage: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 4;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Price increase x%, reduce consumption %
    const x = pick(rng, [10, 20, 25, 50, 60]);
    const ans = roundNum((x * 100) / (100 + x), 2);
    const { options, correctIndex } = pyqOpts(rng, ans, '%', false);
    return {
      questionEn: `If the price of sugar increases by ${x}%, by how much percent must a family reduce consumption so expenditure remains unchanged? [${tag}]`,
      questionBn: `চিনির দাম ${x}% বেড়ে গেলে খরচ অপরিবর্তিত রাখতে ব্যবহার শতকরা কত কমাতে হবে?`,
      options,
      correctIndex,
      formula: `Reduction % = [x / (100 + x)] × 100%`,
      explanationBn: `শতকরা কমানো = (${x} / ${100 + x}) × 100 = ${ans}%।`,
      trickBn: `দাম বাড়লে নিচে যোগ করুন: ${x}/(100+${x}) × 100 = ${ans}%!`,
    };
  }

  if (mode === 1) {
    // Pass/fail marks equation (WBP/WBCS classic)
    const p1 = pick(rng, [25, 30, 32]);
    const p2 = pick(rng, [40, 45, 50]);
    const maxMarks = pick(rng, [200, 300, 400, 500, 600]);
    const passMark = Math.round(((p1 + p2) / 200) * maxMarks);
    const failBy = passMark - Math.round((p1 / 100) * maxMarks);
    const passBy = Math.round((p2 / 100) * maxMarks) - passMark;
    const { options, correctIndex } = pyqOpts(rng, maxMarks, '', false);
    return {
      questionEn: `A student scores ${p1}% and fails by ${failBy} marks. Another scores ${p2}% and gets ${passBy} marks more than passing marks. Find total marks. [${tag}]`,
      questionBn: `একজন ছাত্র ${p1}% নম্বর পেয়ে ${failBy} নম্বরের জন্য ফেল করল। অন্যজন ${p2}% পেয়ে পাশের চেয়ে ${passBy} নম্বর বেশি পেল। মোট নম্বর কত?`,
      options,
      correctIndex,
      formula: `(${p2}% − ${p1}%) = (${failBy} + ${passBy})`,
      explanationBn: `নম্বরের পার্থক্য = ${failBy} + ${passBy} = ${failBy + passBy} এবং শতাংশের পার্থক্য = ${p2 - p1}%। তাই 100% = (${failBy + passBy}/${p2 - p1}) × 100 = ${maxMarks}।`,
      trickBn: `ফেল ও বেশি নম্বর যোগ করে শতকরা পার্থক্য দিয়ে ভাগ করুন → ${maxMarks}!`,
    };
  }

  if (mode === 2) {
    // Price drops x%, buy k kg more (SSC/RRB classic)
    const x = pick(rng, [10, 20, 25]);
    const money = pick(rng, [200, 300, 400, 600, 800]);
    const extraKg = pick(rng, [2, 4, 5]);
    const reducedPrice = roundNum(((x / 100) * money) / extraKg, 2);
    const { options, correctIndex } = pyqOpts(rng, reducedPrice, ' ₹/kg', false);
    return {
      questionEn: `A ${x}% reduction in the price of rice enables a buyer to get ${extraKg} kg more for ₹${money}. Find the reduced price per kg. [${tag}]`,
      questionBn: `চালের দাম ${x}% কমায় ₹${money}-এ ${extraKg} কেজি চাল বেশি পাওয়া যায়। চালের হ্রাসপ্রাপ্ত দাম প্রতি কেজি কত?`,
      options,
      correctIndex,
      formula: `Reduced price = (x% of Money) ÷ Extra kg`,
      explanationBn: `₹${money}-এর ${x}% = ₹${(x / 100) * money}। এই টাকায় ${extraKg} কেজি বেশি পাওয়া যায়। তাই নতুন দাম = ₹${reducedPrice}/কেজি।`,
      trickBn: `সরাসরি টাকার ${x}% কে বাড়তি কেজি দিয়ে ভাগ করুন → ₹${reducedPrice}!`,
    };
  }

  // Election majority votes
  const winnerPct = pick(rng, [54, 56, 58, 60, 62, 65]);
  const totalVotes = pick(rng, [2000, 4000, 5000, 8000, 10000]);
  const margin = Math.round(((2 * winnerPct - 100) / 100) * totalVotes);
  const { options, correctIndex } = pyqOpts(rng, totalVotes, '', false);
  return {
    questionEn: `In an election between two candidates, the winner gets ${winnerPct}% of total votes and wins by ${margin} votes. Find the total number of votes. [${tag}]`,
    questionBn: `দুজন প্রার্থীর নির্বাচনে বিজয়ী মোট ভোটের ${winnerPct}% পেয়ে ${margin} ভোটে জয়ী হন। মোট ভোটের সংখ্যা কত?`,
    options,
    correctIndex,
    formula: `(Winner% − Loser%) = Majority Votes`,
    explanationBn: `বিজয়ী ${winnerPct}%, পরাজিত ${100 - winnerPct}%। পার্থক্য = ${2 * winnerPct - 100}% = ${margin}। তাই 100% = ${totalVotes}।`,
    trickBn: `শতাংশ পার্থক্য (${2 * winnerPct - 100}%) = ${margin} ⇒ মোট ভোট = ${totalVotes}!`,
  };
};

// Chapter 7: Profit & Loss — Previous 5 Years Exam Patterns
const pyqProfitLoss: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 4;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // CP of a = SP of b
    const a = pick(rng, [12, 15, 18, 20, 24, 25, 30]);
    const b = pick(rng, [8, 10, 12, 15, 16, 20].filter((v) => v < a));
    const ans = roundNum(((a - b) / b) * 100, 2);
    const { options, correctIndex } = pyqOpts(rng, ans, '%', false);
    return {
      questionEn: `If the cost price of ${a} articles equals the selling price of ${b} articles, find the profit percentage. [${tag}]`,
      questionBn: `${a}টি দ্রব্যের ক্রয়মূল্য ${b}টি দ্রব্যের বিক্রয়মূল্যের সমান হলে শতকরা লাভ কত?`,
      options,
      correctIndex,
      formula: `Profit % = [(CP count − SP count) / SP count] × 100%`,
      explanationBn: `লাভ = ${a} − ${b} = ${a - b}। লাভের হার = (${a - b}/${b}) × 100 = ${ans}%।`,
      trickBn: `উভয়ের পার্থক্যকে বিক্রয়ের সংখ্যা (${b}) দিয়ে ভাগ করে 100 গুণ করুন → ${ans}%!`,
    };
  }

  if (mode === 1) {
    // Profit at SP1 equals Loss at SP2 -> CP = (SP1 + SP2)/2
    const cp = pick(rng, [450, 600, 750, 840, 960, 1200, 1500]);
    const diff = pick(rng, [75, 120, 150, 180, 240]);
    const sp1 = cp + diff;
    const sp2 = cp - diff;
    const { options, correctIndex } = pyqOpts(rng, cp, '₹', false);
    return {
      questionEn: `The profit earned by selling an article for ₹${sp1} is equal to the loss incurred by selling it for ₹${sp2}. Find the cost price. [${tag}]`,
      questionBn: `একটি দ্রব্য ₹${sp1}-এ বিক্রি করলে যে লাভ হয়, ₹${sp2}-এ বিক্রি করলে সমপরিমাণ ক্ষতি হয়। ক্রয়মূল্য কত?`,
      options,
      correctIndex,
      formula: `CP = (SP₁ + SP₂) / 2`,
      explanationBn: `সমান লাভ ও সমান ক্ষতির ক্ষেত্রে ক্রয়মূল্য = (${sp1} + ${sp2}) ÷ 2 = ₹${cp}।`,
      trickBn: `সরাসরি দুটি বিক্রয়মূল্যের গড় নিন: (${sp1}+${sp2})/2 = ₹${cp}!`,
    };
  }

  if (mode === 2) {
    // False weight dishonest dealer
    const w = pick(rng, [800, 750, 900, 950, 960]);
    const ans = roundNum(((1000 - w) / w) * 100, 2);
    const { options, correctIndex } = pyqOpts(rng, ans, '%', false);
    return {
      questionEn: `A dishonest shopkeeper sells goods at cost price but uses a weight of ${w} g instead of 1 kg. Find his gain percentage. [${tag}]`,
      questionBn: `এক অসাধু ব্যবসায়ী ক্রয়মূল্যেই মাল বিক্রি করে, কিন্তু 1 কেজির বদলে ${w} গ্রাম বাটখারা ব্যবহার করে। তার লাভের হার কত?`,
      options,
      correctIndex,
      formula: `Gain % = [(1000 − w) / w] × 100%`,
      explanationBn: `ওজন কম দিয়েছে = 1000 − ${w} = ${1000 - w} গ্রাম। লাভ% = (${1000 - w}/${w}) × 100 = ${ans}%।`,
      trickBn: `ভুল ওজন (${1000 - w}) ÷ দেওয়া ওজন (${w}) × 100 = ${ans}%!`,
    };
  }

  // Same SP one x% gain and one x% loss -> net loss x^2/100 %
  const x = pick(rng, [10, 15, 20, 25, 30]);
  const ans = roundNum((x * x) / 100, 2);
  const { options, correctIndex } = pyqOpts(rng, ans, '% loss', false);
  return {
    questionEn: `A man sells two items at the same price, gaining ${x}% on one and losing ${x}% on the other. Find his overall result. [${tag}]`,
    questionBn: `একজন ব্যক্তি দুটি জিনিস একই দামে বিক্রি করে একটিতে ${x}% লাভ ও অপরটিতে ${x}% ক্ষতি করলেন। মোটের ওপর তার শতকরা কী হলো?`,
    options,
    correctIndex,
    formula: `Net Loss % = (x² / 100)% (always a loss!)`,
    explanationBn: `সর্বদা ক্ষতি হয় = (${x} × ${x}) ÷ 100 = ${ans}% ক্ষতি।`,
    trickBn: `একই বিক্রয়মূল্যে সমান % লাভ-ক্ষতি হলে সর্বদা x²/100 = ${ans}% ক্ষতি!`,
  };
};

// Chapter 8: Discount — Previous 5 Years Exam Patterns
const pyqDiscount: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 3;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Buy x Get y Free
    const x = pick(rng, [3, 4, 5, 6, 7, 8]);
    const y = pick(rng, [1, 2, 3]);
    const ans = roundNum((y / (x + y)) * 100, 2);
    const { options, correctIndex } = pyqOpts(rng, ans, '%', false);
    return {
      questionEn: `In a festive offer: "Buy ${x}, Get ${y} Free". What is the effective discount percentage? [${tag}]`,
      questionBn: `একটি অফারে "${x}টি কিনলে ${y}টি ফ্রি"। কার্যকরী ছাড়ের শতকরা হার কত?`,
      options,
      correctIndex,
      formula: `Discount % = [Free / (Paid + Free)] × 100%`,
      explanationBn: `মোট দ্রব্য = ${x} + ${y} = ${x + y}। ছাড় = (${y}/${x + y}) × 100 = ${ans}%।`,
      trickBn: `ফ্রি ÷ মোট দ্রব্য × 100 = ${y}/${x + y} × 100 = ${ans}%!`,
    };
  }

  if (mode === 1) {
    // Markup % to allow d% discount and still earn p%
    const d = pick(rng, [10, 20, 25]);
    const p = pick(rng, [8, 12, 16, 20, 25, 30]);
    const ans = roundNum(((p + d) / (100 - d)) * 100, 2);
    const { options, correctIndex } = pyqOpts(rng, ans, '%', false);
    return {
      questionEn: `How much percent above cost price should a trader mark his goods so that after giving ${d}% discount he still gains ${p}%? [${tag}]`,
      questionBn: `ক্রয়মূল্যের চেয়ে শতকরা কত বেশি ধার্যমূল্য রাখলে ${d}% ছাড় দেওয়ার পরও ${p}% লাভ হবে?`,
      options,
      correctIndex,
      formula: `Markup % = [(p + d) / (100 − d)] × 100%`,
      explanationBn: `অতিরিক্ত % = (${p} + ${d}) ÷ (100 − ${d}) × 100 = ${ans}%।`,
      trickBn: `সরাসরি (লাভ + ছাড়) ÷ (100 − ছাড়) × 100 = ${ans}%!`,
    };
  }

  // Successive equivalent discount
  const d1 = pick(rng, [10, 15, 20, 25, 30]);
  const d2 = pick(rng, [10, 20, 25, 30]);
  const ans = roundNum(d1 + d2 - (d1 * d2) / 100, 2);
  const { options, correctIndex } = pyqOpts(rng, ans, '%', false);
  return {
    questionEn: `Find the single equivalent discount for two successive discounts of ${d1}% and ${d2}%. [${tag}]`,
    questionBn: `${d1}% ও ${d2}%-এর পরপর দুটি ছাড়ের সমতুল্য একক ছাড় কত?`,
    options,
    correctIndex,
    formula: `Net Discount = a + b − (ab / 100)`,
    explanationBn: `সমতুল্য ছাড় = ${d1} + ${d2} − (${d1}×${d2})/100 = ${ans}%।`,
    trickBn: `যোগফল থেকে গুণফল/100 বাদ দিন → ${ans}%!`,
  };
};

// Chapter 9: Simple Interest — Previous 5 Years Exam Patterns
const pyqSimpleInterest: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 3;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Sum becomes m times in T1 yrs -> n times in ? yrs
    const m = pick(rng, [2, 3]);
    const n = m + pick(rng, [1, 2, 3, 4]);
    const t1 = pick(rng, [4, 5, 6, 8, 10]);
    const ans = roundNum(((n - 1) / (m - 1)) * t1, 1);
    const { options, correctIndex } = pyqOpts(rng, ans, ' yrs', false);
    return {
      questionEn: `At simple interest, a sum becomes ${m} times itself in ${t1} years. In how many years will it become ${n} times? [${tag}]`,
      questionBn: `সরল সুদে কোনো আসল ${t1} বছরে ${m} গুণ হয়। কত বছরে সেটি ${n} গুণ হবে?`,
      options,
      correctIndex,
      formula: `T₂ = [(n − 1) / (m − 1)] × T₁`,
      explanationBn: `প্রয়োজনীয় সময় = (${n}−1)/(${m}−1) × ${t1} = ${ans} বছর।`,
      trickBn: `গুণ থেকে 1 বাদ দিয়ে অনুপাত করুন: (${n - 1}/${m - 1}) × ${t1} = ${ans} বছর!`,
    };
  }

  if (mode === 1) {
    // Amounts to A1 in T1 yrs and A2 in T2 yrs -> find Principal
    const p = pick(rng, [1000, 1200, 1500, 2000, 2500, 3000]);
    const si1 = pick(rng, [120, 150, 200, 240, 300]);
    const t1 = pick(rng, [2, 3]);
    const t2 = t1 + pick(rng, [2, 3]);
    const a1 = p + si1 * t1;
    const a2 = p + si1 * t2;
    const { options, correctIndex } = pyqOpts(rng, p, '₹', false);
    return {
      questionEn: `A sum at SI amounts to ₹${a1} in ${t1} years and ₹${a2} in ${t2} years. Find the principal. [${tag}]`,
      questionBn: `সরল সুদে একটি আসল ${t1} বছরে ₹${a1} এবং ${t2} বছরে ₹${a2} হয়। আসল টাকা কত?`,
      options,
      correctIndex,
      formula: `1-yr SI = (A₂ − A₁)/(T₂ − T₁); P = A₁ − T₁×SI`,
      explanationBn: `1 বছরের সুদ = (${a2}−${a1})÷(${t2}−${t1}) = ₹${si1}। তাই আসল = ${a1} − ${t1}×${si1} = ₹${p}।`,
      trickBn: `পার্থক্য দিয়ে 1 বছরের সুদ বের করুন, তারপর A₁ থেকে বিয়োগ করুন → ₹${p}!`,
    };
  }

  // Rate increase gives extra interest D
  const p = pick(rng, [1500, 2000, 2500, 3000, 4000, 5000]);
  const rInc = pick(rng, [2, 3, 4, 5]);
  const t = pick(rng, [2, 3, 4]);
  const extra = (p * rInc * t) / 100;
  const { options, correctIndex } = pyqOpts(rng, p, '₹', false);
  return {
    questionEn: `If the SI rate increases by ${rInc}% per annum, a sum yields ₹${extra} more interest in ${t} years. Find the principal. [${tag}]`,
    questionBn: `বার্ষিক সরল সুদের হার ${rInc}% বাড়লে কোনো আসলের ${t} বছরে ₹${extra} সুদ বেশি পাওয়া যায়। আসল কত?`,
    options,
    correctIndex,
    formula: `P = (Extra SI × 100) / (ΔR × T)`,
    explanationBn: `আসল = (${extra} × 100) ÷ (${rInc} × ${t}) = ₹${p}।`,
    trickBn: `মোট বাড়তি % = ${rInc * t}% = ₹${extra} ⇒ 100% = ₹${p}!`,
  };
};

// Chapter 10: Compound Interest — Previous 5 Years Exam Patterns
const pyqCompoundInterest: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 3;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Sum doubles/triples in T yrs -> k-th power in kT yrs
    const base = pick(rng, [2, 3]);
    const t = pick(rng, [3, 4, 5, 6, 7]);
    const k = pick(rng, [2, 3, 4]);
    const ans = t * k;
    const { options, correctIndex } = pyqOpts(rng, ans, ' yrs', false);
    return {
      questionEn: `At compound interest, a sum becomes ${base} times itself in ${t} years. In how many years will it become ${Math.pow(base, k)} times? [${tag}]`,
      questionBn: `চক্রবৃদ্ধি সুদে কোনো আসল ${t} বছরে ${base} গুণ হয়। কত বছরে সেটি ${Math.pow(base, k)} গুণ হবে?`,
      options,
      correctIndex,
      formula: `If sum becomes m times in T yrs, it becomes mᵏ times in k × T yrs`,
      explanationBn: `${Math.pow(base, k)} = ${base}^${k}। তাই সময় = ${k} × ${t} = ${ans} বছর।`,
      trickBn: `ঘাত (k = ${k}) দিয়ে সময়কে গুণ করুন: ${k} × ${t} = ${ans} বছর!`,
    };
  }

  if (mode === 1) {
    // 2-year CI - SI difference find Principal
    const r = pick(rng, [5, 10, 20]);
    const d = r === 5 ? pick(rng, [25, 50, 75]) : r === 10 ? pick(rng, [40, 50, 80, 120]) : pick(rng, [160, 200, 240]);
    const p = Math.round((d * 10000) / (r * r));
    const { options, correctIndex } = pyqOpts(rng, p, '₹', false);
    return {
      questionEn: `The difference between CI and SI on a sum for 2 years at ${r}% per annum is ₹${d}. Find the principal. [${tag}]`,
      questionBn: `বার্ষিক ${r}% হারে 2 বছরের চক্রবৃদ্ধি সুদ ও সরল সুদের পার্থক্য ₹${d} হলে আসল কত?`,
      options,
      correctIndex,
      formula: `2-yr Diff = P × (R / 100)²`,
      explanationBn: `আসল = (${d} × 100 × 100) ÷ (${r} × ${r}) = ₹${p}।`,
      trickBn: `P = পার্থক্য × (100/R)² = ₹${p}!`,
    };
  }

  // Half-yearly compounding effective annual rate
  const r = pick(rng, [8, 10, 12, 16, 20]);
  const half = r / 2;
  const eff = roundNum(2 * half + (half * half) / 100, 2);
  const { options, correctIndex } = pyqOpts(rng, eff, '%', false);
  return {
    questionEn: `What is the effective annual rate of interest corresponding to ${r}% p.a. compounded half-yearly? [${tag}]`,
    questionBn: `বার্ষিক ${r}% সুদ ষাণ্মাসিক (অর্ধ-বার্ষিক) চক্রবৃদ্ধিতে হলে কার্যকরী বার্ষিক সুদের হার কত?`,
    options,
    correctIndex,
    formula: `Effective R = a + a + a²/100 (where a = R/2)`,
    explanationBn: `অর্ধ-বার্ষিক হার a = ${half}%। কার্যকরী হার = ${half} + ${half} + (${half}×${half})/100 = ${eff}%।`,
    trickBn: `অর্ধেক হার (${half}%) কে ধারাবাহিক বৃদ্ধিতে বসান → ${eff}%!`,
  };
};

// Chapter 11: Ratio & Proportion — Previous 5 Years Exam Patterns
const pyqRatioProportion: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 3;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Third proportional b^2 / a
    const pairs: [number, number][] = [[4, 8], [6, 12], [9, 12], [8, 12], [12, 18], [16, 24], [5, 10]];
    const [a, b] = pick(rng, pairs);
    const ans = (b * b) / a;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `Find the third proportional to ${a} and ${b}. [${tag}]`,
      questionBn: `${a} ও ${b}-এর তৃতীয় সমানুপাতী নির্ণয় করুন।`,
      options,
      correctIndex,
      formula: `Third proportional = b² / a`,
      explanationBn: `তৃতীয় সমানুপাতী = (${b} × ${b}) ÷ ${a} = ${ans}।`,
      trickBn: `দ্বিতীয় সংখ্যাটির বর্গকে প্রথমটি দিয়ে ভাগ করুন → ${ans}!`,
    };
  }

  if (mode === 1) {
    // Coin bag ₹1, 50p, 25p (WBP/KP/RRB classic)
    const r1 = randInt(rng, 2, 5);
    const r2 = randInt(rng, 2, 6);
    const r3 = pick(rng, [4, 8]);
    const k = pick(rng, [5, 8, 10, 12, 15, 20]);
    const total = k * (r1 + r2 * 0.5 + r3 * 0.25);
    const ans = r2 * k;
    const { options, correctIndex } = pyqOpts(rng, ans, ' coins', false);
    return {
      questionEn: `A bag contains ₹1, 50p, and 25p coins in the ratio ${r1}:${r2}:${r3}. If the total value is ₹${total}, find the number of 50p coins. [${tag}]`,
      questionBn: `একটি ব্যাগে ₹1, 50 পয়সা ও 25 পয়সার মুদ্রার অনুপাত ${r1}:${r2}:${r3}। মোট মূল্য ₹${total} হলে 50 পয়সার মুদ্রা কয়টি আছে?`,
      options,
      correctIndex,
      formula: `1 unit value = r₁(1) + r₂(0.5) + r₃(0.25)`,
      explanationBn: `1 ইউনিট মূল্য = ₹${r1 + r2 * 0.5 + r3 * 0.25}। তাই 1 ইউনিট = ${total} ÷ ${r1 + r2 * 0.5 + r3 * 0.25} = ${k}। 50 পয়সার সংখ্যা = ${r2} × ${k} = ${ans}।`,
      trickBn: `সব মুদ্রাকে টাকায় বদলে 1 ইউনিটের মান বের করুন → উত্তর ${ans}!`,
    };
  }

  // Mean proportional sqrt(ab)
  const [a, b] = pick(rng, [[4, 9], [4, 16], [9, 16], [8, 18], [12, 27], [16, 25], [9, 25], [6, 24]]);
  const ans = Math.round(Math.sqrt(a * b));
  const { options, correctIndex } = pyqOpts(rng, ans, '', false);
  return {
    questionEn: `Find the mean proportional between ${a} and ${b}. [${tag}]`,
    questionBn: `${a} ও ${b}-এর মধ্য সমানুপাতী কত?`,
    options,
    correctIndex,
    formula: `Mean proportional = √(a × b)`,
    explanationBn: `মধ্য সমানুপাতী = √(${a} × ${b}) = √${a * b} = ${ans}।`,
    trickBn: `গুণফলের বর্গমূল নিন → ${ans}!`,
  };
};

// Chapter 12: Partnership — Previous 5 Years Exam Patterns
const pyqPartnership: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 2;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Late joining partner
    const c1 = pick(rng, [2000, 3000, 4000, 5000]);
    const c2 = c1 + pick(rng, [1000, 2000]);
    const joinAfter = pick(rng, [3, 4, 6]);
    const p1 = c1 * 12;
    const p2 = c2 * (12 - joinAfter);
    const totalProfit = (p1 + p2) / 1000 * pick(rng, [1, 2]);
    const ans = Math.round((p2 / (p1 + p2)) * totalProfit);
    const { options, correctIndex } = pyqOpts(rng, ans, '₹', false);
    return {
      questionEn: `A starts a business with ₹${c1}. After ${joinAfter} months, B joins with ₹${c2}. Out of a year-end profit of ₹${totalProfit}, what is B's share? [${tag}]`,
      questionBn: `A ₹${c1} নিয়ে ব্যবসা শুরু করল। ${joinAfter} মাস পর B ₹${c2} নিয়ে যোগ দিল। বছরের শেষে মোট লাভ ₹${totalProfit} হলে B-এর লভ্যাংশ কত?`,
      options,
      correctIndex,
      formula: `Profit ratio = (C₁ × 12) : (C₂ × (12 − m))`,
      explanationBn: `A : B = (${c1}×12) : (${c2}×${12 - joinAfter}) = ${p1} : ${p2}। B-এর অংশ = ₹${ans}।`,
      trickBn: `মূলধন × মাস অনুপাতে লাভ ভাগ করুন → ₹${ans}!`,
    };
  }

  // Capital ratio from equal profit time inverse
  const [p, q] = pick(rng, [[2, 3], [3, 4], [4, 5], [5, 6]]);
  const t1 = pick(rng, [6, 8, 9]);
  const t2 = pick(rng, [4, 6, 12].filter((v) => v !== t1));
  const a = p * t2;
  const b = q * t1;
  const g = gcd(a, b);
  const ans = `${a / g}:${b / g}`;
  const wrongs = [`${b / g}:${a / g}`, `${p}:${q}`, `${a / g + 1}:${b / g}`];
  const opts = [ans, ...wrongs.filter((w, i, arr) => w !== ans && arr.indexOf(w) === i)].slice(0, 4);
  let pad = 1;
  while (opts.length < 4) {
    const extra = `${a / g + pad}:${b / g + pad + 1}`;
    if (!opts.includes(extra)) opts.push(extra);
    pad++;
  }
  const finalOpts = [...opts].sort(() => rng() - 0.5);
  return {
    questionEn: `A and B invested for ${t1} and ${t2} months respectively and shared profits in ratio ${p}:${q}. Find the ratio of their capitals. [${tag}]`,
    questionBn: `A ও B যথাক্রমে ${t1} ও ${t2} মাসের জন্য টাকা খাটিয়ে ${p}:${q} অনুপাতে লাভ ভাগ করলে তাদের মূলধনের অনুপাত কত?`,
    options: finalOpts,
    correctIndex: finalOpts.indexOf(ans),
    formula: `Capital ratio = (Profit₁ / Time₁) : (Profit₂ / Time₂)`,
    explanationBn: `মূলধনের অনুপাত = (${p}/${t1}) : (${q}/${t2}) = ${a} : ${b} = ${ans}।`,
    trickBn: `লাভ ÷ সময় অনুপাত করুন (কোণাকুণি গুণ) → ${ans}!`,
  };
};

export const PYQ_GENERATORS_PART_A: Record<string, ChapterGeneratorFn> = {
  'number-system': pyqNumberSystem,
  'hcf-lcm': pyqHcfLcm,
  simplification: pyqSimplification,
  'surds-indices': pyqSurdsIndices,
  average: pyqAverage,
  percentage: pyqPercentage,
  'profit-loss': pyqProfitLoss,
  discount: pyqDiscount,
  'simple-interest': pyqSimpleInterest,
  'compound-interest': pyqCompoundInterest,
  'ratio-proportion': pyqRatioProportion,
  partnership: pyqPartnership,
};
