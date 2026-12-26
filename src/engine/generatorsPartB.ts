import type { ChapterGeneratorFn } from './generatorsPartA';
import { buildNumericOptions, pick, randInt, roundNum } from './prng';

// 13. Mixture & Alligation (4 templates)
const genMixture: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 4;
  if (mode === 0) {
    const m = randInt(rng, 2, 5);
    const w = randInt(rng, 1, 4);
    const unit = pick(rng, [4, 5, 6, 8, 10, 12]);
    const total = (m + w) * unit;
    const milk = m * unit;
    const { options, correctIndex } = buildNumericOptions(rng, milk, { decimals: 0, unit: ' L' });
    return {
      questionEn: `A mixture of ${total} litres contains milk and water in the ratio ${m}:${w}. How many litres of milk are there?`,
      questionBn: `${total} লিটার মিশ্রণে দুধ ও জলের অনুপাত ${m}:${w}। ওই মিশ্রণে দুধের পরিমাণ কত লিটার?`,
      options,
      correctIndex,
      formula: 'Milk = Total × [m / (m + w)]',
      explanationBn: `মোট অনুপাত = ${m + w}। দুধ = ${total} × (${m}/${m + w}) = ${milk} লিটার।`,
      trickBn: 'মোট পরিমাণ ÷ অনুপাতের যোগফল × দুধের অনুপাত।',
    };
  }
  if (mode === 1) {
    const low = pick(rng, [20, 24, 30, 35, 40]);
    const high = low + pick(rng, [10, 15, 20, 25, 30]);
    const diff1 = randInt(rng, 2, 8);
    const mean = low + diff1;
    if (mean >= high) return genMixture(rng, level, qIdx + 1);
    const r1 = high - mean;
    const r2 = mean - low;
    const correctStr = `${r1}:${r2}`;
    const optsSet = new Set([correctStr, `${r2}:${r1}`, `${r1 + 1}:${r2}`, `${r1}:${r2 + 2}`]);
    while (optsSet.size < 4) optsSet.add(`${r1 + optsSet.size}:${r2 + 1}`);
    const options = Array.from(optsSet).sort(() => rng() - 0.5);
    return {
      questionEn: `In what ratio must rice at ₹${low}/kg be mixed with rice at ₹${high}/kg to obtain a mixture worth ₹${mean}/kg?`,
      questionBn: `₹${low}/কেজি এবং ₹${high}/কেজি দরের চাল কী অনুপাতে মেশালে মিশ্রণের দাম ₹${mean}/কেজি হবে?`,
      options,
      correctIndex: options.indexOf(correctStr),
      formula: 'Ratio = (High − Mean) : (Mean − Low)',
      explanationBn: `ক্রস নিয়ম অনুযায়ী: (${high} − ${mean}) : (${mean} − ${low}) = ${r1}:${r2}।`,
      trickBn: 'ক্রস বিয়োগ: (বড় − গড়) : (গড় − ছোট)।',
    };
  }
  if (mode === 2) {
    // Milk replacement formula: Final Milk = V * (1 - x/V)^2
    const V = pick(rng, [40, 50, 60, 80, 100]);
    const x = V / 10;
    const finalMilk = roundNum(V * Math.pow(1 - x / V, 2), 2);
    const { options, correctIndex } = buildNumericOptions(rng, finalMilk, { decimals: 1, unit: ' L', step: 2 });
    return {
      questionEn: `A container has ${V} L of pure milk. ${x} L is drawn out and replaced by water. This process is repeated once more. How much milk is left?`,
      questionBn: `একটি পাত্রে ${V} লিটার খাঁটি দুধ আছে। ${x} লিটার দুধ তুলে নিয়ে সমপরিমাণ জল ঢালা হলো। এই প্রক্রিয়া আরও একবার করা হলে কত লিটার দুধ অবশিষ্ট থাকবে?`,
      options,
      correctIndex,
      formula: 'Remaining Milk = V × (1 − x/V)^n',
      explanationBn: `দুইবার করার পর অবশিষ্ট দুধ = ${V} × (1 − ${x}/${V})² = ${V} × (0.9)² = ${finalMilk} লিটার।`,
      trickBn: 'মোট × (1 − তোলা পরিমাণ / মোট)^n।',
    };
  }
  const m = randInt(rng, 3, 5);
  const w1 = randInt(rng, 1, 2);
  const w2 = w1 + randInt(rng, 1, 3);
  const unit = pick(rng, [5, 8, 10, 12]);
  const total = (m + w1) * unit;
  const waterAdded = (w2 - w1) * unit;
  const { options, correctIndex } = buildNumericOptions(rng, waterAdded, { decimals: 0, unit: ' L' });
  return {
    questionEn: `In a ${total} L mixture, the ratio of milk to water is ${m}:${w1}. How much water must be added to make the ratio ${m}:${w2}?`,
    questionBn: `${total} লিটার মিশ্রণে দুধ ও জলের অনুপাত ${m}:${w1}। আর কত লিটার জল মেশালে অনুপাত ${m}:${w2} হবে?`,
    options,
    correctIndex,
    formula: 'Milk stays constant; add (w2 − w1) × unit',
    explanationBn: `১ ইউনিট = ${unit} লিটার। নতুন জল = (${w2} − ${w1}) × ${unit} = ${waterAdded} লিটার।`,
    trickBn: 'দুধের অনুপাত সমান রেখে জলের অনুপাতের পার্থক্য × ১ ইউনিট করুন।',
  };
};

// 14. Problems on Ages (4 templates)
const genAges: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 4;
  if (mode === 0) {
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, a + 1, 8);
    const unit = randInt(rng, 4, 8 + Math.floor(level / 8));
    const sum = (a + b) * unit;
    const ans = b * unit;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, unit: ' yrs', step: 2 });
    return {
      questionEn: `The ratio of the present ages of A and B is ${a}:${b} and the sum of their ages is ${sum} years. Find B's present age.`,
      questionBn: `A ও B-এর বর্তমান বয়সের অনুপাত ${a}:${b} এবং তাদের বয়সের সমষ্টি ${sum} বছর। B-এর বর্তমান বয়স কত?`,
      options,
      correctIndex,
      formula: 'Age B = Sum × [b / (a + b)]',
      explanationBn: `১ ইউনিট = ${unit} বছর। B-এর বয়স = ${b} × ${unit} = ${ans} বছর।`,
      trickBn: 'মোট বয়স ÷ অনুপাতের যোগফল × B-এর অনুপাত।',
    };
  }
  if (mode === 1) {
    const a = randInt(rng, 3, 6);
    const b = a + pick(rng, [2, 3]);
    const unit = randInt(rng, 4, 9);
    const diff = (b - a) * unit;
    const ans = a * unit;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, unit: ' yrs', step: 2 });
    return {
      questionEn: `The ages of Ravi and Suman are in the ratio ${a}:${b}. If the difference in their ages is ${diff} years, find Ravi's age.`,
      questionBn: `রবি ও সুমনের বয়সের অনুপাত ${a}:${b}। তাদের বয়সের পার্থক্য ${diff} বছর হলে রবির বয়স কত?`,
      options,
      correctIndex,
      formula: 'Unit = Diff / (b − a)',
      explanationBn: `১ ইউনিট = ${diff} ÷ (${b} − ${a}) = ${unit}। রবির বয়স = ${a} × ${unit} = ${ans} বছর।`,
      trickBn: 'পার্থক্য ÷ অনুপাতের পার্থক্য = ১ ইউনিট।',
    };
  }
  if (mode === 2) {
    const r = randInt(rng, 2, 4);
    const k = randInt(rng, 4, 8);
    const son = randInt(rng, 8, 16);
    const father = son * r;
    const { options, correctIndex } = buildNumericOptions(rng, son, { decimals: 0, unit: ' yrs', step: 2 });
    return {
      questionEn: `A father is currently ${r} times as old as his son. After ${k} years, the sum of their ages will be ${father + son + 2 * k} years. Find the son's present age.`,
      questionBn: `বর্তমানে পিতার বয়স পুত্রের বয়সের ${r} গুণ। ${k} বছর পর তাদের বয়সের সমষ্টি হবে ${father + son + 2 * k} বছর। পুত্রের বর্তমান বয়স কত?`,
      options,
      correctIndex,
      formula: 'Present Sum = Future Sum − 2k',
      explanationBn: `বর্তমান সমষ্টি = ${father + son} বছর। পুত্রের বয়স = ${father + son} ÷ (${r} + 1) = ${son} বছর।`,
      trickBn: 'ভবিষ্যৎ সমষ্টি থেকে 2×বছর বাদ দিয়ে অনুপাতের যোগফল দিয়ে ভাগ করুন।',
    };
  }
  // Product of ages & ratio
  const a = randInt(rng, 2, 4);
  const b = a + 1;
  const u = randInt(rng, 3, 7);
  const prod = a * b * u * u;
  const sum = (a + b) * u;
  const { options, correctIndex } = buildNumericOptions(rng, sum, { decimals: 0, unit: ' yrs', step: 3 });
  return {
    questionEn: `The ages of two brothers are in the ratio ${a}:${b} and the product of their ages is ${prod}. Find the sum of their ages.`,
    questionBn: `দুই ভাইয়ের বয়সের অনুপাত ${a}:${b} এবং তাদের বয়সের গুণফল ${prod}। তাদের বয়সের সমষ্টি কত?`,
    options,
    correctIndex,
    formula: 'Unit x = √[Product / (a × b)]',
    explanationBn: `x² = ${prod} ÷ (${a}×${b}) = ${u * u} ⇒ x = ${u}। সমষ্টি = (${a} + ${b}) × ${u} = ${sum} বছর।`,
    trickBn: 'গুণফলের অঙ্কে বর্গমূল করতে ভুলবেন না: x = √(গুণফল ÷ অনুপাতের গুণফল)।',
  };
};

// 15. Time & Work (5 templates)
const genTimeWork: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 5;
  if (mode === 0) {
    const pairs: [number, number, number][] = [
      [10, 15, 6], [12, 24, 8], [15, 30, 10], [20, 30, 12], [12, 36, 9],
      [6, 12, 4], [10, 40, 8], [15, 10, 6], [30, 60, 20], [18, 36, 12],
    ];
    const [a, b, ans] = pick(rng, pairs);
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, unit: ' days', step: 1 });
    return {
      questionEn: `A can complete a work in ${a} days and B can do it in ${b} days. In how many days can they complete it together?`,
      questionBn: `A একটি কাজ ${a} দিনে এবং B ওই কাজটি ${b} দিনে করতে পারে। তারা একত্রে কাজটি কত দিনে শেষ করবে?`,
      options,
      correctIndex,
      formula: 'Together = (A × B) / (A + B)',
      explanationBn: `একত্রে সময় = (${a} × ${b}) / (${a} + ${b}) = ${ans} দিন।`,
      trickBn: 'গুণফল ÷ যোগফল: (A×B)/(A+B)।',
    };
  }
  if (mode === 1) {
    // 3 workers together (LCM sets)
    const sets: [number, number, number, number][] = [
      [10, 12, 15, 4],
      [12, 15, 20, 5],
      [6, 12, 24, 3.43],
      [15, 20, 30, 6.67],
      [10, 20, 20, 5],
      [12, 24, 24, 6],
    ];
    const [a, b, c, ans] = pick(rng, sets);
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 2, unit: ' days', step: 1 });
    return {
      questionEn: `A, B, and C can finish a job in ${a}, ${b}, and ${c} days respectively. Working together, in how many days will they finish it?`,
      questionBn: `A, B এবং C একটি কাজ যথাক্রমে ${a}, ${b} ও ${c} দিনে করতে পারে। তারা একত্রে কাজটি কত দিনে শেষ করবে?`,
      options,
      correctIndex,
      formula: '1/T = 1/A + 1/B + 1/C',
      explanationBn: `একত্রে ১ দিনের কাজ = 1/${a} + 1/${b} + 1/${c}। মোট সময় = ${ans} দিন।`,
      trickBn: 'তিনটি সংখ্যার ল.সা.গু ধরে মোট কাজ ও প্রত্যেকের ১ দিনের দক্ষতা বের করুন।',
    };
  }
  if (mode === 2) {
    const pairs: [number, number, number][] = [
      [6, 10, 15], [8, 12, 24], [10, 15, 30], [12, 20, 30], [4, 6, 12], [9, 12, 36],
    ];
    const [ab, a, b] = pick(rng, pairs);
    const { options, correctIndex } = buildNumericOptions(rng, b, { decimals: 0, unit: ' days', step: 2 });
    return {
      questionEn: `A and B together can finish a work in ${ab} days. A alone can finish it in ${a} days. In how many days can B alone do it?`,
      questionBn: `A ও B একত্রে একটি কাজ ${ab} দিনে করে। A একা কাজটি ${a} দিনে করলে B একা কত দিনে করবে?`,
      options,
      correctIndex,
      formula: 'B = (T × A) / (A − T)',
      explanationBn: `B-এর সময় = (${ab} × ${a}) / (${a} − ${ab}) = ${b} দিন।`,
      trickBn: 'গুণফল ÷ বিয়োগফল: (T×A)/(A−T)।',
    };
  }
  if (mode === 3) {
    const m1 = pick(rng, [6, 8, 10, 12, 15, 16, 20]);
    const d1 = pick(rng, [10, 12, 15, 18, 20, 24]);
    const prod = m1 * d1;
    const divisors = [4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 30].filter((x) => prod % x === 0 && x !== m1);
    const m2 = pick(rng, divisors);
    const d2 = prod / m2;
    const { options, correctIndex } = buildNumericOptions(rng, d2, { decimals: 0, unit: ' days', step: 2 });
    return {
      questionEn: `${m1} men can complete a job in ${d1} days. How many days will ${m2} men take to complete the same job?`,
      questionBn: `${m1} জন লোক একটি কাজ ${d1} দিনে শেষ করে। ওই কাজটি ${m2} জন লোক কত দিনে শেষ করবে?`,
      options,
      correctIndex,
      formula: 'M1 × D1 = M2 × D2',
      explanationBn: `D2 = (${m1} × ${d1}) / ${m2} = ${d2} দিন।`,
      trickBn: 'প্রথম জনসংখ্যা × দিন ÷ দ্বিতীয় জনসংখ্যা।',
    };
  }
  const a = randInt(rng, 6, 12);
  const b = a * 2;
  const totalWage = pick(rng, [900, 1200, 1500, 1800, 2400, 3000]);
  const shareA = (totalWage * 2) / 3;
  const { options, correctIndex } = buildNumericOptions(rng, shareA, { decimals: 0, prefix: '₹', step: 100 });
  return {
    questionEn: `A can do a work in ${a} days and B in ${b} days. They complete it together for ₹${totalWage}. Find A's share.`,
    questionBn: `A ও B একটি কাজ যথাক্রমে ${a} ও ${b} দিনে করতে পারে। তারা একত্রে ₹${totalWage} টাকায় কাজটি শেষ করলে A কত টাকা পাবে?`,
    options,
    correctIndex,
    formula: 'Wages Ratio = Efficiency Ratio = B : A',
    explanationBn: `দক্ষতার অনুপাত = 2:1। তাই A-এর মজুরি = ₹${shareA}।`,
    trickBn: 'মজুরি সর্বদা দক্ষতার অনুপাতে ভাগ হয়।',
  };
};

// 16. Pipes & Cisterns (3 templates)
const genPipes: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 3;
  if (mode === 0) {
    const pairs: [number, number, number][] = [
      [12, 24, 8], [10, 15, 6], [20, 30, 12], [15, 30, 10], [18, 36, 12], [30, 20, 12],
    ];
    const [a, b, ans] = pick(rng, pairs);
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, unit: ' hrs', step: 1 });
    return {
      questionEn: `Pipe A fills a tank in ${a} hours and Pipe B fills it in ${b} hours. If both are opened together, how long will it take to fill the tank?`,
      questionBn: `নল A একটি চৌবাচ্চা ${a} ঘণ্টায় এবং নল B ${b} ঘণ্টায় পূর্ণ করে। দুটি নল একসাথে খুলে দিলে চৌবাচ্চাটি কত ঘণ্টায় পূর্ণ হবে?`,
      options,
      correctIndex,
      formula: 'Time = (A × B) / (A + B)',
      explanationBn: `মোট সময় = (${a} × ${b}) / (${a} + ${b}) = ${ans} ঘণ্টা।`,
      trickBn: 'উভয়ই ভর্তি করলে (A×B)/(A+B)।',
    };
  }
  if (mode === 1) {
    const pairs: [number, number, number][] = [
      [10, 15, 30], [12, 18, 36], [12, 24, 24], [15, 20, 60], [8, 12, 24], [6, 12, 12],
    ];
    const [fill, empty, ans] = pick(rng, pairs);
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, unit: ' hrs', step: 4 });
    return {
      questionEn: `A pipe can fill a tank in ${fill} hours, while a leak empties it in ${empty} hours. If both operate together, in how many hours will the tank fill?`,
      questionBn: `একটি নল ${fill} ঘণ্টায় চৌবাচ্চা পূর্ণ করে এবং একটি ছিদ্র দিয়ে ${empty} ঘণ্টায় তা খালি হয়। দুটি একসাথে খোলা থাকলে চৌবাচ্চাটি কত ঘণ্টায় পূর্ণ হবে?`,
      options,
      correctIndex,
      formula: 'Time = (A × B) / (B − A)',
      explanationBn: `একসাথে পূর্ণ হতে সময় = (${fill} × ${empty}) / (${empty} − ${fill}) = ${ans} ঘণ্টা।`,
      trickBn: 'একটি পূর্ণ ও একটি খালি করলে (গুণফল ÷ বিয়োগফল)।',
    };
  }
  // 2 inlets + 1 outlet
  const sets: [number, number, number, number][] = [
    [10, 15, 30, 7.5],
    [12, 15, 20, 10],
    [12, 24, 36, 10.29],
    [10, 20, 30, 8.57],
  ];
  const [a, b, c, ans] = pick(rng, sets);
  const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 2, unit: ' hrs', step: 1 });
  return {
    questionEn: `Pipes A and B fill a tank in ${a} and ${b} hours respectively, while outlet Pipe C empties it in ${c} hours. If all three are opened together, when will it be full?`,
    questionBn: `নল A ও B একটি চৌবাচ্চা যথাক্রমে ${a} ও ${b} ঘণ্টায় পূর্ণ করে এবং নল C ${c} ঘণ্টায় খালি করে। তিনটি একসাথে খোলা থাকলে কত ঘণ্টায় পূর্ণ হবে?`,
    options,
    correctIndex,
    formula: '1/T = 1/A + 1/B − 1/C',
    explanationBn: `প্রতি ঘণ্টায় পূর্ণ অংশ = 1/${a} + 1/${b} − 1/${c}। মোট সময় = ${ans} ঘণ্টা।`,
    trickBn: 'ভর্তি করা নল (+) এবং খালি করা নল (−) ধরে ল.সা.গু পদ্ধতি ব্যবহার করুন।',
  };
};

// 17. Time, Speed & Distance (5 templates)
const genTSD: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 5;
  if (mode === 0) {
    const k = randInt(rng, 2, 8 + Math.floor(level / 8));
    const kmph = k * 18;
    const ms = k * 5;
    const { options, correctIndex } = buildNumericOptions(rng, ms, { decimals: 0, unit: ' m/s', step: 5 });
    return {
      questionEn: `Convert ${kmph} km/hr into metres per second (m/s).`,
      questionBn: `${kmph} কিমি/ঘণ্টা গতিবেগকে মিটার/সেকেন্ডে প্রকাশ করুন।`,
      options,
      correctIndex,
      formula: 'Speed (m/s) = Speed (km/hr) × 5/18',
      explanationBn: `${kmph} × 5/18 = ${ms} মিটার/সেকেন্ড।`,
      trickBn: 'km/hr থেকে m/s যেতে ৫/১৮ দিয়ে গুণ করুন।',
    };
  }
  if (mode === 1) {
    const pairs: [number, number, number][] = [
      [20, 30, 24], [30, 60, 40], [40, 60, 48], [15, 10, 12], [60, 40, 48], [12, 24, 16],
    ];
    const [x, y, ans] = pick(rng, pairs);
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, unit: ' km/h', step: 2 });
    return {
      questionEn: `A car travels to a town at ${x} km/h and returns at ${y} km/h. Find its average speed for the whole journey.`,
      questionBn: `একটি গাড়ি ${x} কিমি/ঘণ্টা বেগে গিয়ে ${y} কিমি/ঘণ্টা বেগে ফিরে আসে। সমগ্র যাত্রায় গড় গতিবেগ কত?`,
      options,
      correctIndex,
      formula: 'Average Speed = 2xy / (x + y)',
      explanationBn: `গড় গতিবেগ = (2 × ${x} × ${y}) / (${x} + ${y}) = ${ans} কিমি/ঘণ্টা।`,
      trickBn: 'সমান দূরত্ব হলে সরাসরি 2xy / (x+y) সূত্র বসান।',
    };
  }
  if (mode === 2) {
    // Late / Early distance formula!
    const pairs: [number, number, number, number][] = [
      [4, 5, 15, 5],   // 4*5 / 1 * (15/60) = 5 km
      [3, 4, 20, 4],
      [6, 8, 15, 6],
      [4, 6, 30, 6],
      [5, 6, 12, 6],
      [10, 12, 12, 12],
    ];
    const [s1, s2, diffMin, dist] = pick(rng, pairs);
    const { options, correctIndex } = buildNumericOptions(rng, dist, { decimals: 0, unit: ' km', step: 1 });
    return {
      questionEn: `Walking at ${s1} km/h instead of ${s2} km/h takes ${diffMin} minutes longer to reach school. Find the distance to school.`,
      questionBn: `ঘণ্টায় ${s1} কিমি বেগের পরিবর্তে ${s2} কিমি বেগে হাঁটলে একটি স্থানে পৌঁছাতে ${diffMin} মিনিট কম সময় লাগে। দূরত্ব কত?`,
      options,
      correctIndex,
      formula: 'Distance = [(S1 × S2) / (S2 − S1)] × (Δt / 60)',
      explanationBn: `দূরত্ব = [(${s1} × ${s2}) / (${s2} − ${s1})] × (${diffMin}/60) = ${dist} কিমি।`,
      trickBn: '(গতিদ্বয়ের গুণফল ÷ গতিদ্বয়ের পার্থক্য) × (মিনিটের পার্থক্য ÷ ৬০)।',
    };
  }
  if (mode === 3) {
    // Thief & Police chase!
    const sPolice = pick(rng, [10, 12, 14, 15, 18]);
    const sThief = sPolice - pick(rng, [2, 3, 4]);
    const rel = sPolice - sThief;
    const headStartM = rel * pick(rng, [100, 150, 200, 250]); // keep nice minutes
    const timeMin = roundNum((headStartM / (rel * 1000)) * 60, 1);
    const { options, correctIndex } = buildNumericOptions(rng, timeMin, { decimals: 1, unit: ' min', step: 1 });
    return {
      questionEn: `A policeman spots a thief ${headStartM} m ahead. They run at ${sPolice} km/h and ${sThief} km/h respectively. In how many minutes will the police catch the thief?`,
      questionBn: `একজন পুলিশ ${headStartM} মিটার দূরে থাকা একটি চোরকে দেখতে পান। পুলিশের ও চোরের গতিবেগ যথাক্রমে ${sPolice} ও ${sThief} কিমি/ঘণ্টা হলে কত মিনিটে চোর ধরা পড়বে?`,
      options,
      correctIndex,
      formula: 'Catch Time = Gap / (S_police − S_thief)',
      explanationBn: `আপেক্ষিক বেগ = ${sPolice} − ${sThief} = ${rel} কিমি/ঘণ্টা = ${rel * 1000} মি./ঘণ্টা। সময় = (${headStartM}/${rel * 1000}) × 60 = ${timeMin} মিনিট।`,
      trickBn: 'একই দিকে দৌড়ালে গতিবেগ বিয়োগ করে দূরত্বকে ভাগ করুন।',
    };
  }
  const s1 = pick(rng, [40, 45, 50, 60]);
  const s2 = pick(rng, [30, 40, 50, 60]);
  const t = randInt(rng, 2, 5);
  const dist = (s1 + s2) * t;
  const { options, correctIndex } = buildNumericOptions(rng, t, { decimals: 0, unit: ' hrs', step: 1 });
  return {
    questionEn: `Two cars ${dist} km apart move towards each other at ${s1} km/h and ${s2} km/h. After how many hours will they meet?`,
    questionBn: `দুটি গাড়ি ${dist} কিমি দূরত্ব থেকে পরস্পরের দিকে যথাক্রমে ${s1} ও ${s2} কিমি/ঘণ্টা বেগে যাত্রা শুরু করল। কত ঘণ্টা পর তারা মিলিত হবে?`,
    options,
    correctIndex,
    formula: 'Time = Distance / (S1 + S2)',
    explanationBn: `আপেক্ষিক বেগ = ${s1 + s2} কিমি/ঘণ্টা। সময় = ${dist} ÷ ${s1 + s2} = ${t} ঘণ্টা।`,
    trickBn: 'বিপরীত দিক থেকে এলে গতিবেগ দুটি যোগ করে দূরত্বকে ভাগ করুন।',
  };
};

// 18. Problems on Trains (4 templates)
const genTrains: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 4;
  if (mode === 0) {
    const k = randInt(rng, 2, 6);
    const speedKmph = k * 18;
    const speedMs = k * 5;
    const time = randInt(rng, 6, 18);
    const len = speedMs * time;
    const { options, correctIndex } = buildNumericOptions(rng, time, { decimals: 0, unit: ' sec', step: 2 });
    return {
      questionEn: `A train ${len} m long is running at ${speedKmph} km/hr. In how many seconds will it cross an electric pole?`,
      questionBn: `${len} মিটার দীর্ঘ একটি ট্রেন ${speedKmph} কিমি/ঘণ্টা বেগে চলছে। ট্রেনটি একটি বৈদ্যুতিক খুঁটি কত সেকেন্ডে অতিক্রম করবে?`,
      options,
      correctIndex,
      formula: 'Time = Train Length / Speed(m/s)',
      explanationBn: `গতিবেগ = ${speedMs} মি./সে.। সময় = ${len} ÷ ${speedMs} = ${time} সেকেন্ড।`,
      trickBn: 'খুঁটি অতিক্রমে দূরত্ব = ট্রেনের নিজের দৈর্ঘ্য।',
    };
  }
  if (mode === 1) {
    const k = randInt(rng, 2, 6);
    const speedKmph = k * 18;
    const speedMs = k * 5;
    const trainLen = pick(rng, [100, 120, 150, 180, 200, 240]);
    const platLen = pick(rng, [150, 200, 250, 300, 350]);
    const total = trainLen + platLen;
    const time = roundNum(total / speedMs, 2);
    const { options, correctIndex } = buildNumericOptions(rng, time, { decimals: 1, unit: ' sec', step: 2 });
    return {
      questionEn: `A ${trainLen} m long train running at ${speedKmph} km/h crosses a ${platLen} m long platform. Find the time taken.`,
      questionBn: `${trainLen} মিটার দীর্ঘ একটি ট্রেন ${speedKmph} কিমি/ঘণ্টা বেগে ${platLen} মিটার দীর্ঘ একটি প্ল্যাটফর্ম কত সেকেন্ডে অতিক্রম করবে?`,
      options,
      correctIndex,
      formula: 'Time = (Train + Platform) / Speed(m/s)',
      explanationBn: `মোট দূরত্ব = ${total} মি.। গতিবেগ = ${speedMs} মি./সে.। সময় = ${time} সেকেন্ড।`,
      trickBn: 'প্ল্যাটফর্ম বা সেতু অতিক্রমে উভয়ের দৈর্ঘ্য যোগ করুন।',
    };
  }
  if (mode === 2) {
    // Two trains opposite direction crossing each other
    const l1 = pick(rng, [120, 150, 180, 200]);
    const l2 = pick(rng, [120, 150, 180, 220]);
    const k1 = pick(rng, [2, 3, 4]);
    const k2 = pick(rng, [2, 3, 5]);
    const s1 = k1 * 18;
    const s2 = k2 * 18;
    const relMs = (k1 + k2) * 5;
    const time = roundNum((l1 + l2) / relMs, 1);
    const { options, correctIndex } = buildNumericOptions(rng, time, { decimals: 1, unit: ' sec', step: 2 });
    return {
      questionEn: `Two trains of lengths ${l1} m and ${l2} m run towards each other at ${s1} km/h and ${s2} km/h. In how many seconds will they cross each other?`,
      questionBn: `${l1} মি. ও ${l2} মি. দীর্ঘ দুটি ট্রেন পরস্পরের বিপরীত দিকে যথাক্রমে ${s1} ও ${s2} কিমি/ঘণ্টা বেগে চলছে। কত সেকেন্ডে তারা পরস্পরকে অতিক্রম করবে?`,
      options,
      correctIndex,
      formula: 'Time = (L1 + L2) / [(S1 + S2) × 5/18]',
      explanationBn: `মোট দৈর্ঘ্য = ${l1 + l2} মি.। আপেক্ষিক বেগ = (${s1 + s2}) × 5/18 = ${relMs} মি./সে.। সময় = ${time} সেকেন্ড।`,
      trickBn: 'দৈর্ঘ্য সর্বদা যোগ হয়; বিপরীত দিকে গতি যোগ এবং একই দিকে গতি বিয়োগ।',
    };
  }
  const k = randInt(rng, 2, 7);
  const speedKmph = k * 18;
  const speedMs = k * 5;
  const time = randInt(rng, 8, 22);
  const len = speedMs * time;
  const { options, correctIndex } = buildNumericOptions(rng, len, { decimals: 0, unit: ' m', step: 20 });
  return {
    questionEn: `A train running at ${speedKmph} km/h crosses a standing man in ${time} seconds. Find the length of the train.`,
    questionBn: `${speedKmph} কিমি/ঘণ্টা বেগে ধাবমান একটি ট্রেন একজন দাঁড়ানো মানুষকে ${time} সেকেন্ডে অতিক্রম করে। ট্রেনটির দৈর্ঘ্য কত?`,
    options,
    correctIndex,
    formula: 'Length = Speed(m/s) × Time',
    explanationBn: `গতিবেগ = ${speedMs} মি./সে.। ট্রেনের দৈর্ঘ্য = ${speedMs} × ${time} = ${len} মিটার।`,
    trickBn: 'গতিকে ৫/১৮ দিয়ে গুণ করে সময়ের সাথে গুণ করুন।',
  };
};

// 19. Boats & Streams (3 templates)
const genBoats: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 3;
  if (mode === 0) {
    const down = randInt(rng, 14, 30);
    const up = down - pick(rng, [4, 6, 8, 10]);
    const still = (down + up) / 2;
    const { options, correctIndex } = buildNumericOptions(rng, still, { decimals: 1, unit: ' km/h', step: 1 });
    return {
      questionEn: `A boat's speed downstream is ${down} km/h and upstream is ${up} km/h. Find the speed of the boat in still water.`,
      questionBn: `স্রোতের অনুকূলে নৌকার বেগ ${down} কিমি/ঘণ্টা এবং প্রতিকূলে ${up} কিমি/ঘণ্টা হলে স্থির জলে নৌকার বেগ কত?`,
      options,
      correctIndex,
      formula: 'Boat in Still Water = (Downstream + Upstream) / 2',
      explanationBn: `স্থির জলে নৌকার বেগ = (${down} + ${up}) / 2 = ${still} কিমি/ঘণ্টা।`,
      trickBn: 'স্থির জলে নৌকার বেগ = (অনুকূল + প্রতিকূল) ÷ ২।',
    };
  }
  if (mode === 1) {
    const down = randInt(rng, 12, 28);
    const up = down - pick(rng, [2, 4, 6, 8, 10]);
    const stream = (down - up) / 2;
    const { options, correctIndex } = buildNumericOptions(rng, stream, { decimals: 1, unit: ' km/h', step: 1 });
    return {
      questionEn: `If a boat travels downstream at ${down} km/h and upstream at ${up} km/h, find the speed of the stream.`,
      questionBn: `স্রোতের অনুকূলে বেগ ${down} কিমি/ঘণ্টা এবং প্রতিকূলে বেগ ${up} কিমি/ঘণ্টা হলে স্রোতের বেগ কত?`,
      options,
      correctIndex,
      formula: 'Stream Speed = (Downstream − Upstream) / 2',
      explanationBn: `স্রোতের বেগ = (${down} − ${up}) / 2 = ${stream} কিমি/ঘণ্টা।`,
      trickBn: 'স্রোতের বেগ = (অনুকূল − প্রতিকূল) ÷ ২।',
    };
  }
  const boat = randInt(rng, 10, 18);
  const stream = randInt(rng, 2, 5);
  const t = randInt(rng, 2, 5);
  const dist = (boat + stream) * t;
  const { options, correctIndex } = buildNumericOptions(rng, dist, { decimals: 0, unit: ' km', step: 6 });
  return {
    questionEn: `Speed of a boat in still water is ${boat} km/h and speed of the stream is ${stream} km/h. How far can it go downstream in ${t} hours?`,
    questionBn: `স্থির জলে নৌকার বেগ ${boat} কিমি/ঘণ্টা এবং স্রোতের বেগ ${stream} কিমি/ঘণ্টা। স্রোতের অনুকূলে ${t} ঘণ্টায় নৌকাটি কত দূর যাবে?`,
    options,
    correctIndex,
    formula: 'Downstream Distance = (Boat + Stream) × Time',
    explanationBn: `অনুকূলে বেগ = ${boat + stream} কিমি/ঘণ্টা। দূরত্ব = ${dist} কিমি।`,
    trickBn: 'অনুকূলে দুটির যোগফল × সময়।',
  };
};

// 20. Mensuration 2D (5 templates)
const genMensuration2D: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 5;
  if (mode === 0) {
    const l = randInt(rng, 10, 32 + Math.floor(level / 3));
    const w = randInt(rng, 6, l - 2);
    const ans = l * w;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, unit: ' cm²' });
    return {
      questionEn: `Find the area of a rectangle with length ${l} cm and breadth ${w} cm.`,
      questionBn: `${l} সেমি দৈর্ঘ্য ও ${w} সেমি প্রস্থ বিশিষ্ট একটি আয়তক্ষেত্রের ক্ষেত্রফল কত?`,
      options,
      correctIndex,
      formula: 'Area = Length × Breadth',
      explanationBn: `আয়তক্ষেত্রের ক্ষেত্রফল = ${l} × ${w} = ${ans} বর্গসেমি।`,
      trickBn: 'সরাসরি দৈর্ঘ্য × প্রস্থ।',
    };
  }
  if (mode === 1) {
    const r = 7 * randInt(rng, 1, 5);
    const area = (22 * r * r) / 7;
    const { options, correctIndex } = buildNumericOptions(rng, area, { decimals: 0, unit: ' cm²', step: 22 });
    return {
      questionEn: `Find the area of a circle of radius ${r} cm. (Use π = 22/7)`,
      questionBn: `${r} সেমি ব্যাসার্ধ বিশিষ্ট একটি বৃত্তের ক্ষেত্রফল কত? (π = ২২/৭ ধরুন)`,
      options,
      correctIndex,
      formula: 'Area = π r²',
      explanationBn: `ক্ষেত্রফল = (22/7) × ${r}² = ${area} বর্গসেমি।`,
      trickBn: 'r = 7k হলে ক্ষেত্রফল = 154 × k²।',
    };
  }
  if (mode === 2) {
    const d = pick(rng, [6, 8, 10, 12, 14, 16, 18, 20]);
    const area = (d * d) / 2;
    const { options, correctIndex } = buildNumericOptions(rng, area, { decimals: 0, unit: ' cm²' });
    return {
      questionEn: `The diagonal of a square is ${d} cm. Find its area.`,
      questionBn: `একটি বর্গক্ষেত্রের কর্ণের দৈর্ঘ্য ${d} সেমি হলে তার ক্ষেত্রফল কত?`,
      options,
      correctIndex,
      formula: 'Area of Square = d² / 2',
      explanationBn: `বর্গক্ষেত্রের ক্ষেত্রফল = (${d}²) / 2 = ${area} বর্গসেমি।`,
      trickBn: 'বাহু বের না করেই সরাসরি কর্ণের বর্গ ÷ ২ করুন।',
    };
  }
  if (mode === 3) {
    // % increase in radius -> % increase in area
    const p = pick(rng, [10, 20, 25, 30, 40, 50]);
    const net = roundNum(2 * p + (p * p) / 100, 2);
    const { options, correctIndex } = buildNumericOptions(rng, net, { decimals: 2, unit: '%' });
    return {
      questionEn: `If the radius of a circle (or side of a square) is increased by ${p}%, by what percentage does its area increase?`,
      questionBn: `একটি বৃত্তের ব্যাসার্ধ (বা বর্গক্ষেত্রের বাহু) ${p}% বৃদ্ধি পেলে ক্ষেত্রফল শতকরা কত বৃদ্ধি পাবে?`,
      options,
      correctIndex,
      formula: 'Area Increase % = 2x + x² / 100',
      explanationBn: `ক্ষেত্রফল বৃদ্ধি = 2(${p}) + (${p}²)/100 = ${2 * p} + ${(p * p) / 100} = ${net}%।`,
      trickBn: 'দ্বিমাত্রিক ক্ষেত্রফলের পরিবর্তনে সরাসরি 2x + x²/100 বসান।',
    };
  }
  const d1 = 2 * randInt(rng, 4, 12);
  const d2 = 2 * randInt(rng, 5, 14);
  const area = (d1 * d2) / 2;
  const { options, correctIndex } = buildNumericOptions(rng, area, { decimals: 0, unit: ' cm²' });
  return {
    questionEn: `The diagonals of a rhombus are ${d1} cm and ${d2} cm. Find its area.`,
    questionBn: `একটি রম্বসের কর্ণদুটির দৈর্ঘ্য ${d1} সেমি এবং ${d2} সেমি হলে তার ক্ষেত্রফল কত?`,
    options,
    correctIndex,
    formula: 'Area of Rhombus = (d1 × d2) / 2',
    explanationBn: `রম্বসের ক্ষেত্রফল = (${d1} × ${d2}) / 2 = ${area} বর্গসেমি।`,
    trickBn: 'কর্ণ দুটির গুণফলের অর্ধেকই রম্বসের ক্ষেত্রফল।',
  };
};

// 21. Mensuration 3D (4 templates)
const genMensuration3D: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 6;
  if (mode === 4) {
    // Cone volume: (1/3) * 22/7 * r^2 * h
    const r = 7 * randInt(rng, 1, 2);
    const h = 3 * randInt(rng, 2, 7);
    const vol = (22 * r * r * h) / (7 * 3);
    const { options, correctIndex } = buildNumericOptions(rng, vol, { decimals: 0, unit: ' cm³', step: 154 });
    return {
      questionEn: `Find the volume of a right circular cone of radius ${r} cm and height ${h} cm. (π = 22/7)`,
      questionBn: `${r} সেমি ব্যাসার্ধ ও ${h} সেমি উচ্চতা বিশিষ্ট একটি শঙ্কুর আয়তন কত? (π = ২২/৭)`,
      options,
      correctIndex,
      formula: 'Volume of Cone = (1/3) π r² h',
      explanationBn: `শঙ্কুর আয়তন = (1/3) × (22/7) × ${r}² × ${h} = ${vol} ঘনসেমি।`,
      trickBn: 'চোঙের আয়তনের ঠিক এক-তৃতীয়াংশই (÷৩) শঙ্কুর আয়তন।',
    };
  }
  if (mode === 5) {
    // Sphere surface area: 4 * 22/7 * r^2
    const r = 7 * randInt(rng, 1, 3);
    const sa = (4 * 22 * r * r) / 7;
    const { options, correctIndex } = buildNumericOptions(rng, sa, { decimals: 0, unit: ' cm²', step: 154 });
    return {
      questionEn: `Find the surface area of a sphere of radius ${r} cm. (π = 22/7)`,
      questionBn: `${r} সেমি ব্যাসার্ধ বিশিষ্ট একটি গোলকের বক্রতলের ক্ষেত্রফল কত? (π = ২২/৭)`,
      options,
      correctIndex,
      formula: 'Surface Area of Sphere = 4 π r²',
      explanationBn: `গোলকের ক্ষেত্রফল = 4 × (22/7) × ${r}² = ${sa} বর্গসেমি।`,
      trickBn: 'একই ব্যাসার্ধের বৃত্তের ক্ষেত্রফলের ঠিক ৪ গুণ হলো গোলকের ক্ষেত্রফল।',
    };
  }
  if (mode === 0) {
    const a = randInt(rng, 3, 12);
    const isVol = rng() > 0.4;
    const ans = isVol ? a * a * a : 6 * a * a;
    const { options, correctIndex } = buildNumericOptions(rng, ans, {
      decimals: 0,
      unit: isVol ? ' cm³' : ' cm²',
    });
    return {
      questionEn: isVol
        ? `Find the volume of a cube whose side is ${a} cm.`
        : `Find the total surface area of a cube of side ${a} cm.`,
      questionBn: isVol
        ? `${a} সেমি বাহুবিশিষ্ট একটি ঘনকের আয়তন কত?`
        : `${a} সেমি বাহুবিশিষ্ট একটি ঘনকের সমগ্রতলের ক্ষেত্রফল কত?`,
      options,
      correctIndex,
      formula: isVol ? 'Volume = a³' : 'TSA = 6a²',
      explanationBn: isVol ? `ঘনকের আয়তন = ${a}³ = ${ans} ঘনসেমি।` : `সমগ্রতলের ক্ষেত্রফল = 6 × ${a}² = ${ans} বর্গসেমি।`,
      trickBn: isVol ? 'বাহুর ঘন (a³) বের করুন।' : '৬টি তলের ক্ষেত্রফল = 6a²।',
    };
  }
  if (mode === 1) {
    const r = 7 * randInt(rng, 1, 2);
    const h = randInt(rng, 5, 15);
    const vol = (22 * r * r * h) / 7;
    const { options, correctIndex } = buildNumericOptions(rng, vol, { decimals: 0, unit: ' cm³', step: 154 });
    return {
      questionEn: `Find the volume of a cylinder with radius ${r} cm and height ${h} cm. (π = 22/7)`,
      questionBn: `${r} সেমি ব্যাসার্ধ ও ${h} সেমি উচ্চতা বিশিষ্ট একটি চোঙের আয়তন কত? (π = ২২/৭)`,
      options,
      correctIndex,
      formula: 'Volume = π r² h',
      explanationBn: `আয়তন = (22/7) × ${r}² × ${h} = ${vol} ঘনসেমি।`,
      trickBn: 'ভূমির ক্ষেত্রফল (πr²) × উচ্চতা (h)।',
    };
  }
  if (mode === 2) {
    // Melting big cube into small cubes
    const ratio = pick(rng, [2, 3, 4, 5]);
    const small = randInt(rng, 2, 4);
    const big = small * ratio;
    const count = ratio * ratio * ratio;
    const { options, correctIndex } = buildNumericOptions(rng, count, { decimals: 0, unit: ' cubes', step: 4 });
    return {
      questionEn: `A solid metallic cube of side ${big} cm is melted and recast into small cubes of side ${small} cm. How many small cubes are formed?`,
      questionBn: `${big} সেমি বাহুবিশিষ্ট একটি ধাতব ঘনক গলিয়ে ${small} সেমি বাহুবিশিষ্ট কয়টি ছোট ঘনক তৈরি করা যাবে?`,
      options,
      correctIndex,
      formula: 'Number = (Big Side / Small Side)³',
      explanationBn: `সংখ্যা = (${big}/${small})³ = ${ratio}³ = ${count}টি।`,
      trickBn: 'গলানোর অঙ্কে বড় বাহু ÷ ছোট বাহু করে তার ঘন (cube) নিন।',
    };
  }
  const triples: [number, number, number, number][] = [
    [3, 4, 12, 13], [6, 8, 24, 26], [2, 3, 6, 7], [4, 6, 12, 14], [1, 2, 2, 3],
  ];
  const [l, b, h, diag] = pick(rng, triples);
  const { options, correctIndex } = buildNumericOptions(rng, diag, { decimals: 0, unit: ' cm', step: 1 });
  return {
    questionEn: `Find the longest rod that can be placed in a room of dimensions ${l} cm × ${b} cm × ${h} cm.`,
    questionBn: `${l} সেমি × ${b} সেমি × ${h} সেমি মাপের একটি ঘরে সর্বাধিক কত দীর্ঘ দণ্ড রাখা যাবে?`,
    options,
    correctIndex,
    formula: 'Diagonal = √(l² + b² + h²)',
    explanationBn: `দীর্ঘতম দণ্ড (কর্ণ) = √(${l}² + ${b}² + ${h}²) = ${diag} সেমি।`,
    trickBn: 'দৈর্ঘ্য, প্রস্থ ও উচ্চতার বর্গের যোগফলের বর্গমূল।',
  };
};

// 22. Algebra (5 templates)
const genAlgebra: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 5;
  if (mode === 0) {
    const k = randInt(rng, 3, 12 + Math.floor(level / 8));
    const ans = k * k - 2;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 2 });
    return {
      questionEn: `If x + 1/x = ${k}, find the value of x² + 1/x².`,
      questionBn: `যদি x + 1/x = ${k} হয়, তবে x² + 1/x² এর মান কত?`,
      options,
      correctIndex,
      formula: 'x² + 1/x² = k² − 2',
      explanationBn: `x² + 1/x² = ${k}² − 2 = ${ans}।`,
      trickBn: 'দেওয়া মানের বর্গ করে ২ বিয়োগ করুন (k² − 2)।',
    };
  }
  if (mode === 1) {
    const k = randInt(rng, 2, 11 + Math.floor(level / 8));
    const ans = k * k + 2;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 2 });
    return {
      questionEn: `If x − 1/x = ${k}, find the value of x² + 1/x².`,
      questionBn: `যদি x − 1/x = ${k} হয়, তবে x² + 1/x² এর মান কত?`,
      options,
      correctIndex,
      formula: 'x² + 1/x² = k² + 2',
      explanationBn: `x² + 1/x² = ${k}² + 2 = ${ans}।`,
      trickBn: 'বিয়োগ চিহ্ন থাকলে বর্গ করে ২ যোগ করুন (k² + 2)।',
    };
  }
  if (mode === 2) {
    const k = randInt(rng, 2, 7 + Math.floor(level / 10));
    const ans = k * k * k - 3 * k;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 3 });
    return {
      questionEn: `If x + 1/x = ${k}, find the value of x³ + 1/x³.`,
      questionBn: `যদি x + 1/x = ${k} হয়, তবে x³ + 1/x³ এর মান কত?`,
      options,
      correctIndex,
      formula: 'x³ + 1/x³ = k³ − 3k',
      explanationBn: `x³ + 1/x³ = ${k}³ − 3(${k}) = ${ans}।`,
      trickBn: 'মানের ঘন করে তার ৩ গুণ বিয়োগ করুন (k³ − 3k)।',
    };
  }
  if (mode === 3) {
    // x - 1/x = k -> x^3 - 1/x^3 = k^3 + 3k
    const k = randInt(rng, 2, 6);
    const ans = k * k * k + 3 * k;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 3 });
    return {
      questionEn: `If x − 1/x = ${k}, find the value of x³ − 1/x³.`,
      questionBn: `যদি x − 1/x = ${k} হয়, তবে x³ − 1/x³ এর মান কত?`,
      options,
      correctIndex,
      formula: 'x³ − 1/x³ = k³ + 3k',
      explanationBn: `x³ − 1/x³ = ${k}³ + 3(${k}) = ${ans}।`,
      trickBn: 'বিয়োগের ক্ষেত্রে মানের ঘনের সাথে ৩ গুণ যোগ করুন (k³ + 3k)।',
    };
  }
  // x + 1/x = k -> x^4 + 1/x^4
  const k = pick(rng, [3, 4, 5]);
  const sq = k * k - 2;
  const ans = sq * sq - 2;
  const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 4 });
  return {
    questionEn: `If x + 1/x = ${k}, find the value of x⁴ + 1/x⁴.`,
    questionBn: `যদি x + 1/x = ${k} হয়, তবে x⁴ + 1/x⁴ এর মান কত?`,
    options,
    correctIndex,
    formula: 'Step 1: m = k² − 2  →  Step 2: m² − 2',
    explanationBn: `প্রথমে x² + 1/x² = ${k}² − 2 = ${sq}। এরপর x⁴ + 1/x⁴ = ${sq}² − 2 = ${ans}।`,
    trickBn: 'দুইবার পরপর (বর্গ − ২) সূত্র প্রয়োগ করুন!',
  };
};

// 23. Geometry (4 templates)
const genGeometry: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 4;
  if (mode === 0) {
    const n = randInt(rng, 5, 12);
    const ans = (n - 2) * 180;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, unit: '°', step: 180 });
    return {
      questionEn: `Find the sum of all interior angles of a regular polygon with ${n} sides.`,
      questionBn: `${n}টি বাহুবিশিষ্ট একটি সুষম বহুভুজের অন্তঃকোণগুলির সমষ্টি কত?`,
      options,
      correctIndex,
      formula: 'Sum of Interior Angles = (n − 2) × 180°',
      explanationBn: `অন্তঃকোণগুলির সমষ্টি = (${n} − 2) × 180° = ${ans}°।`,
      trickBn: 'বাহু সংখ্যা থেকে ২ বিয়োগ করে ১৮০° দিয়ে গুণ করুন।',
    };
  }
  if (mode === 1) {
    const isSupp = rng() > 0.5;
    const angle = randInt(rng, 25, isSupp ? 140 : 75);
    const ans = (isSupp ? 180 : 90) - angle;
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, unit: '°', step: 5 });
    return {
      questionEn: `Find the ${isSupp ? 'supplementary' : 'complementary'} angle of ${angle}°.`,
      questionBn: `${angle}° কোণের ${isSupp ? 'সম্পূরক' : 'পূরক'} কোণের মান কত?`,
      options,
      correctIndex,
      formula: isSupp ? 'Supplementary = 180° − θ' : 'Complementary = 90° − θ',
      explanationBn: `${isSupp ? '180°' : '90°'} − ${angle}° = ${ans}°।`,
      trickBn: 'পূরক = ৯০° থেকে বিয়োগ, সম্পূরক = ১৮০° থেকে বিয়োগ।',
    };
  }
  if (mode === 2) {
    // Exterior angle of regular polygon -> find sides
    const n = pick(rng, [5, 6, 8, 9, 10, 12, 15, 18, 20]);
    const ext = 360 / n;
    const { options, correctIndex } = buildNumericOptions(rng, n, { decimals: 0, unit: ' sides', step: 2 });
    return {
      questionEn: `If each exterior angle of a regular polygon is ${ext}°, how many sides does the polygon have?`,
      questionBn: `একটি সুষম বহুভুজের প্রতিটি বহিঃকোণ ${ext}° হলে, বহুভুজটির বাহু সংখ্যা কত?`,
      options,
      correctIndex,
      formula: 'Sides n = 360° / Exterior Angle',
      explanationBn: `যেকোনো বহুভুজের বহিঃকোণগুলির সমষ্টি ৩৬০°। তাই বাহু সংখ্যা = 360 ÷ ${ext} = ${n}টি।`,
      trickBn: 'বহিঃকোণ দেওয়া থাকলে সরাসরি ৩৬০ ÷ বহিঃকোণ!',
    };
  }
  const n = randInt(rng, 5, 12);
  const ans = (n * (n - 3)) / 2;
  const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 2 });
  return {
    questionEn: `How many diagonals does a polygon with ${n} sides have?`,
    questionBn: `একটি ${n} বাহুবিশিষ্ট বহুভুজের কয়টি কর্ণ আছে?`,
    options,
    correctIndex,
    formula: 'Diagonals = n(n − 3) / 2',
    explanationBn: `কর্ণের সংখ্যা = ${n} × (${n} − 3) / 2 = ${ans}টি।`,
    trickBn: 'সূত্র: n(n − 3) ÷ ২।',
  };
};

// 24. Trigonometry (4 templates)
const genTrigonometry: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 4;
  if (mode === 0) {
    const pairs: [string, string, number, string][] = [
      ['sin²30° + cos²30°', 'sin²30° + cos²30°', 1, 'sin²θ + cos²θ = 1'],
      ['sec²45° − tan²45°', 'sec²45° − tan²45°', 1, 'sec²θ − tan²θ = 1'],
      ['cosec²60° − cot²60°', 'cosec²60° − cot²60°', 1, 'cosec²θ − cot²θ = 1'],
      ['tan45° + cot45°', 'tan45° + cot45°', 2, 'tan45° = 1, cot45° = 1'],
      ['2 sin30° + 2 cos60°', '2 sin30° + 2 cos60°', 2, 'sin30° = 1/2, cos60° = 1/2'],
      ['tan45° × tan30° × tan60°', 'tan45° × tan30° × tan60°', 1, 'tan(A)·tan(90°−A) = 1'],
      ['4 sin²30° + 2 tan²45°', '4 sin²30° + 2 tan²45°', 3, '4(1/4) + 2(1) = 3'],
      ['sec²60° − 1', 'sec²60° − 1', 3, 'sec60° = 2 ⇒ 4 − 1 = 3'],
    ];
    const [en, bn, ans, note] = pick(rng, pairs);
    const { options, correctIndex } = buildNumericOptions(rng, ans, { decimals: 0, step: 1 });
    return {
      questionEn: `Find the value of ${en}.`,
      questionBn: `${bn} এর মান কত?`,
      options,
      correctIndex,
      formula: note,
      explanationBn: `ত্রিকোণমিতিক সূত্র অনুসারে (${note}), মান = ${ans}।`,
      trickBn: 'মৌলিক অভেদ ও ৩০°, ৪৫°, ৬০° এর মান মনে রাখুন।',
    };
  }
  if (mode === 1) {
    const mult = randInt(rng, 2, 3);
    const offset = pick(rng, [10, 15, 20, 30]);
    const theta = roundNum((90 + offset) / (mult + 1), 1);
    const { options, correctIndex } = buildNumericOptions(rng, theta, { decimals: 1, unit: '°', step: 5 });
    return {
      questionEn: `If sin(${mult}θ − ${offset}°) = cos(θ), find the acute angle θ.`,
      questionBn: `যদি sin(${mult}θ − ${offset}°) = cos(θ) হয়, তবে সূক্ষ্মকোণ θ এর মান কত?`,
      options,
      correctIndex,
      formula: 'If sin A = cos B, then A + B = 90°',
      explanationBn: `(${mult}θ − ${offset}°) + θ = 90° ⇒ θ = ${theta}°।`,
      trickBn: 'sin A = cos B হলেই দুটি কোণের যোগফল = ৯০° বসিয়ে দিন।',
    };
  }
  if (mode === 2) {
    // tan θ + cot θ = 2 => tan^n θ + cot^n θ = 2
    const n = randInt(rng, 7, 199);
    const { options, correctIndex } = buildNumericOptions(rng, 2, { decimals: 0, step: 1 });
    return {
      questionEn: `If tan θ + cot θ = 2, find the value of tan^${n} θ + cot^${n} θ.`,
      questionBn: `যদি tan θ + cot θ = 2 হয়, তবে tan^${n} θ + cot^${n} θ এর মান কত?`,
      options,
      correctIndex,
      formula: 'If tan θ + cot θ = 2 ⇒ θ = 45° ⇒ tan^n + cot^n = 2',
      explanationBn: `tan θ + cot θ = 2 কেবল θ = 45° তে সম্ভব (1 + 1 = 2)। তাই 1^${n} + 1^${n} = 2।`,
      trickBn: 'tan+cot=2 হলে ঘাত যাই হোক না কেন, উত্তর সর্বদা ২!',
    };
  }
  const dist = pick(rng, [10, 15, 20, 25, 30, 40, 50]);
  const { options, correctIndex } = buildNumericOptions(rng, dist, { decimals: 0, unit: ' m', step: 5 });
  return {
    questionEn: `From a point ${dist} m away from the foot of a tower, the angle of elevation of the top is 45°. Find the height of the tower.`,
    questionBn: `একটি স্তম্ভের পাদদেশ থেকে ${dist} মিটার দূরে কোনো বিন্দু থেকে স্তম্ভের শীর্ষের উন্নতি কোণ ৪৫°। স্তম্ভটির উচ্চতা কত?`,
    options,
    correctIndex,
    formula: 'tan 45° = Height / Distance = 1',
    explanationBn: `tan 45° = উচ্চতা / ${dist} ⇒ উচ্চতা = ${dist} মিটার।`,
    trickBn: 'উন্নতি কোণ ৪৫° হলে সর্বদা উচ্চতা = দূরত্ব হয়!',
  };
};

export const GENERATORS_PART_B: Record<string, ChapterGeneratorFn> = {
  'mixture-alligation': genMixture,
  ages: genAges,
  'time-work': genTimeWork,
  'pipes-cisterns': genPipes,
  'time-speed-distance': genTSD,
  trains: genTrains,
  'boats-streams': genBoats,
  'mensuration-2d': genMensuration2D,
  'mensuration-3d': genMensuration3D,
  algebra: genAlgebra,
  geometry: genGeometry,
  trigonometry: genTrigonometry,
};
