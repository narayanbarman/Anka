import type { ChapterGeneratorFn } from './generatorsPartA';
import { buildNumericOptions, gcd, pick, randInt, roundNum } from './prng';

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


// Chapter 13: Mixture & Alligation — Previous 5 Years Exam Patterns
const pyqMixture: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 3;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Classic cows & hens head-legs puzzle (WBP/KP #1 PYQ!)
    const cows = randInt(rng, 8, 25);
    const hens = randInt(rng, 10, 30);
    const heads = cows + hens;
    const legs = 4 * cows + 2 * hens;
    const { options, correctIndex } = pyqOpts(rng, cows, '', false);
    return {
      questionEn: `A farm has cows and hens. There are ${heads} heads and ${legs} legs in total. How many cows are there? [${tag}]`,
      questionBn: `একটি খামারে কিছু গরু ও মুরগি আছে। মোট মাথার সংখ্যা ${heads} এবং পায়ের সংখ্যা ${legs} হলে গরুর সংখ্যা কত?`,
      options,
      correctIndex,
      formula: `4-legged animals = (Legs ÷ 2) − Heads`,
      explanationBn: `গরুর সংখ্যা = (${legs} ÷ 2) − ${heads} = ${legs / 2} − ${heads} = ${cows}টি।`,
      trickBn: `পা অর্ধেক করে মাথা বিয়োগ করলেই ৪-পাওয়ালা প্রাণী (${cows}) পাওয়া যায়!`,
    };
  }

  if (mode === 1) {
    // Repeated milk replacement formula
    const V = pick(rng, [40, 50, 60, 80, 100]);
    const frac = pick(rng, [4, 5, 10]);
    const x = V / frac;
    const n = pick(rng, [2, 3]);
    const ans = roundNum(V * Math.pow(1 - x / V, n), 2);
    const { options, correctIndex } = pyqOpts(rng, ans, ' L', false);
    return {
      questionEn: `A vessel has ${V} L of pure milk. ${x} L is removed and replaced with water. This process is done ${n} times in total. How much milk remains? [${tag}]`,
      questionBn: `একটি পাত্রে ${V} লিটার খাঁটি দুধ আছে। ${x} লিটার তুলে সমপরিমাণ জল ঢালা হলো। এই প্রক্রিয়া মোট ${n} বার করলে কত লিটার দুধ বাকি থাকবে?`,
      options,
      correctIndex,
      formula: `Remaining Milk = V × (1 − x/V)ⁿ`,
      explanationBn: `বাকি দুধ = ${V} × (1 − ${x}/${V})^${n} = ${ans} লিটার।`,
      trickBn: `প্রত্যেকবার (1 − ${x}/${V}) গুণ করুন → ${ans} লিটার!`,
    };
  }

  // Alligation price ratio
  const low = pick(rng, [20, 30, 40, 50]);
  const high = low + pick(rng, [20, 30, 40]);
  const r1 = randInt(rng, 1, 3);
  const r2 = randInt(rng, 1, 3);
  const mean = roundNum((low * r1 + high * r2) / (r1 + r2), 1);
  const ans = `${(high - mean).toFixed(1).replace(/\.0$/, '')}:${(mean - low).toFixed(1).replace(/\.0$/, '')}`;
  const rev = `${(mean - low).toFixed(1).replace(/\.0$/, '')}:${(high - mean).toFixed(1).replace(/\.0$/, '')}`;
  const opts = [ans, rev === ans ? `${r1 + 1}:${r2}` : rev, `${r1 + 2}:${r2 + 1}`, `${r2}:${r1 + 2}`];
  const uniqueOpts = opts.filter((v, i, a) => a.indexOf(v) === i);
  while (uniqueOpts.length < 4) uniqueOpts.push(`${uniqueOpts.length + 1}:1`);
  const finalOpts = [...uniqueOpts.slice(0, 4)].sort(() => rng() - 0.5);
  return {
    questionEn: `In what ratio must rice at ₹${low}/kg be mixed with rice at ₹${high}/kg so the mixture costs ₹${mean}/kg? [${tag}]`,
    questionBn: `₹${low}/কেজি ও ₹${high}/কেজি দরের চাল কী অনুপাতে মেশালে মিশ্রণের দাম ₹${mean}/কেজি হবে?`,
    options: finalOpts,
    correctIndex: finalOpts.indexOf(ans),
    formula: `Cheap : Dear = (Dear − Mean) : (Mean − Cheap)`,
    explanationBn: `ক্রস নিয়ম: (${high} − ${mean}) : (${mean} − ${low}) = ${ans}।`,
    trickBn: `কোণাকুণি বিয়োগ করুন → ${ans}!`,
  };
};

// Chapter 14: Ages — Previous 5 Years Exam Patterns
const pyqAges: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 2;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Ratio t yrs ago -> ratio t yrs later
    const [a, b] = pick(rng, [[1, 3], [2, 3], [3, 5]]);
    const k = pick(rng, [4, 5, 6, 8]);
    const t = pick(rng, [4, 5, 6]);
    const p1 = a * k + t;
    const p2 = b * k + t;
    const f1 = p1 + t;
    const f2 = p2 + t;
    const fg = gcd(f1, f2);
    const { options, correctIndex } = pyqOpts(rng, p1, ' yrs', false);
    return {
      questionEn: `${t} years ago, the ages of A and B were in ratio ${a}:${b}. After ${t} years from now, their ages will be in the ratio ${f1 / fg}:${f2 / fg}. Find A's present age. [${tag}]`,
      questionBn: `${t} বছর আগে A ও B-এর বয়সের অনুপাত ছিল ${a}:${b}। আজ থেকে ${t} বছর পর তাদের বয়সের অনুপাত হবে ${f1 / fg}:${f2 / fg}। A-এর বর্তমান বয়স কত?`,
      options,
      correctIndex,
      formula: `Total age shift = 2t = ${2 * t} years`,
      explanationBn: `মোট সময়ের ব্যবধান = ${t} + ${t} = ${2 * t} বছর। সমাধান করলে A-এর বর্তমান বয়স = ${p1} বছর।`,
      trickBn: `অতীত ও ভবিষ্যতের সময়ের যোগফল (${2 * t}) ধরে সমীকরণ সাজান → ${p1} বছর!`,
    };
  }

  // Father k times son now, after y yrs m times
  const son = pick(rng, [8, 10, 12, 15]);
  const k = pick(rng, [3, 4]);
  const father = son * k;
  const y = pick(rng, [6, 8, 10, 12]);
  const ans = father + y;
  const { options, correctIndex } = pyqOpts(rng, ans, ' yrs', false);
  return {
    questionEn: `A father is ${k} times as old as his son. If the sum of their present ages is ${father + son} years, what will be the father's age after ${y} years? [${tag}]`,
    questionBn: `বাবার বর্তমান বয়স ছেলের বয়সের ${k} গুণ। দুজনের বর্তমান বয়সের যোগফল ${father + son} বছর হলে ${y} বছর পর বাবার বয়স কত হবে?`,
    options,
    correctIndex,
    formula: `Son = Sum ÷ (k + 1); Father after y = k × Son + y`,
    explanationBn: `ছেলের বয়স = ${father + son} ÷ ${k + 1} = ${son} বছর। বাবার বর্তমান বয়স = ${father}। ${y} বছর পর = ${ans} বছর।`,
    trickBn: `যোগফলকে (${k}+1) দিয়ে ভাগ করে ছেলে বের করুন → বাবার ভবিষ্যৎ বয়স ${ans}!`,
  };
};

// Chapter 15: Time & Work — Previous 5 Years Exam Patterns
const pyqTimeWork: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 3;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // MDH Formula (WBP/KP/RRB #1 PYQ!)
    const m1 = pick(rng, [12, 15, 16, 18, 20, 24]);
    const d1 = pick(rng, [8, 10, 12, 15]);
    const m2 = pick(rng, [8, 10, 12, 16, 20].filter((v) => v !== m1));
    const ans = roundNum((m1 * d1) / m2, 2);
    const { options, correctIndex } = pyqOpts(rng, ans, ' days', false);
    return {
      questionEn: `If ${m1} men can complete a work in ${d1} days, in how many days will ${m2} men complete the same work? [${tag}]`,
      questionBn: `${m1} জন লোক একটি কাজ ${d1} দিনে করতে পারে। ওই কাজটি ${m2} জন লোক কত দিনে শেষ করবে?`,
      options,
      correctIndex,
      formula: `M₁ × D₁ = M₂ × D₂`,
      explanationBn: `মোট কাজ = ${m1} × ${d1} = ${m1 * d1}। সময় = ${m1 * d1} ÷ ${m2} = ${ans} দিন।`,
      trickBn: `সরাসরি M₁D₁ ÷ M₂ করুন → ${ans} দিন!`,
    };
  }

  if (mode === 1) {
    // A leaves k days before completion (SSC/RRB classic)
    const [a, b] = pick(rng, [[10, 15], [12, 18], [12, 24], [15, 20], [20, 30]]);
    const k = pick(rng, [2, 3, 4]);
    const totalWork = a * b;
    const effA = b;
    const effB = a;
    const ans = roundNum((totalWork + effA * k) / (effA + effB), 2);
    const { options, correctIndex } = pyqOpts(rng, ans, ' days', false);
    return {
      questionEn: `A and B can finish a job in ${a} and ${b} days respectively. They work together, but A leaves ${k} days before completion. In how many days is the job finished? [${tag}]`,
      questionBn: `A ও B একটি কাজ যথাক্রমে ${a} ও ${b} দিনে করে। একসাথে শুরু করে কাজ শেষ হওয়ার ${k} দিন আগে A চলে গেলে মোট কত দিনে কাজ শেষ হবে?`,
      options,
      correctIndex,
      formula: `Total Days = (Total Work + A's k-day work) ÷ (Eff A + Eff B)`,
      explanationBn: `মোট কাজ = ${totalWork}। A-কে শেষ ${k} দিন আটকে রাখলে অতিরিক্ত কাজ = ${effA * k}। মোট দিন = (${totalWork} + ${effA * k}) ÷ ${effA + effB} = ${ans} দিন।`,
      trickBn: `কেউ আগে চলে গেলে তার কাজটা মোট কাজের সাথে যোগ করে ভাগ করুন → ${ans} দিন!`,
    };
  }

  // Efficiency ratio shortcut
  const pct = pick(rng, [25, 50, 100]);
  const daysB = pick(rng, [15, 18, 20, 24, 30]);
  const ans = roundNum((daysB * 100) / (100 + pct), 2);
  const { options, correctIndex } = pyqOpts(rng, ans, ' days', false);
  return {
    questionEn: `A is ${pct}% more efficient than B. If B alone can complete a work in ${daysB} days, how many days will A alone take? [${tag}]`,
    questionBn: `A, B-এর চেয়ে ${pct}% বেশি কর্মদক্ষ। B একা কাজটি ${daysB} দিনে করলে A একা কত দিনে করবে?`,
    options,
    correctIndex,
    formula: `Days_A = Days_B × 100 / (100 + %)`,
    explanationBn: `দক্ষতা বেশি মানে সময় কম: ${daysB} × 100 ÷ ${100 + pct} = ${ans} দিন।`,
    trickBn: `দক্ষতার বিপরীত অনুপাত হলো সময়ের অনুপাত → ${ans} দিন!`,
  };
};

// Chapter 16: Pipes & Cisterns — Previous 5 Years Exam Patterns
const pyqPipes: ChapterGeneratorFn = (rng, level, qIdx) => {
  const tag = getPyqTag(level);
  const [a, b] = pick(rng, [[6, 8], [8, 12], [10, 15], [12, 16], [12, 18], [15, 20], [10, 12]]);
  const ans = roundNum((a * b) / (b - a), 1);
  const { options, correctIndex } = pyqOpts(rng, ans, ' hrs', false);
  return {
    questionEn: `A pipe can fill a tank in ${a} hours. Due to a leak at the bottom, it takes ${b} hours to fill. In how many hours can the leak empty the full tank? [${tag}]`,
    questionBn: `একটি নল ${a} ঘণ্টায় চৌবাচ্চা পূর্ণ করে। তলায় ছিদ্র থাকায় পূর্ণ হতে ${b} ঘণ্টা লাগে। ছিদ্রটি পূর্ণ চৌবাচ্চা কত ঘণ্টায় খালি করবে?`,
    options,
    correctIndex,
    formula: `Leak Time = (a × b) / (b − a)`,
    explanationBn: `খালি করার সময় = (${a} × ${b}) ÷ (${b} − ${a}) = ${ans} ঘণ্টা।`,
    trickBn: `সরাসরি গুণফল ÷ পার্থক্য করুন: (${a}×${b})÷(${b - a}) = ${ans} ঘণ্টা!`,
  };
};

// Chapter 17: Time, Speed & Distance — Previous 5 Years Exam Patterns
const pyqTSD: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 3;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Stoppage time per hour (SSC/RRB/WBCS #1 PYQ!)
    const s1 = pick(rng, [54, 60, 64, 72, 80, 90]);
    const s2 = s1 - pick(rng, [9, 12, 15, 16, 18]);
    const ans = roundNum(((s1 - s2) / s1) * 60, 1);
    const { options, correctIndex } = pyqOpts(rng, ans, ' min/hr', false);
    return {
      questionEn: `Excluding stoppages, the speed of a bus is ${s1} km/h; including stoppages, it is ${s2} km/h. For how many minutes does the bus stop per hour? [${tag}]`,
      questionBn: `বিরতি বাদে একটি বাসের গতি ${s1} কিমি/ঘণ্টা এবং বিরতিসহ ${s2} কিমি/ঘণ্টা। বাসটি প্রতি ঘণ্টায় কত মিনিট থামে?`,
      options,
      correctIndex,
      formula: `Stoppage min/hr = [(S₁ − S₂) / S₁] × 60`,
      explanationBn: `প্রতি ঘণ্টায় বিরতি = (${s1} − ${s2}) ÷ ${s1} × 60 = ${ans} মিনিট।`,
      trickBn: `গতির পার্থক্য ÷ আসল গতি × 60 = ${ans} মিনিট!`,
    };
  }

  if (mode === 1) {
    // Late/Early office distance (WBP/KP/SSC #1 PYQ)
    const [s1, s2] = pick(rng, [[4, 5], [3, 4], [5, 6], [6, 8], [10, 12]]);
    const diffMin = pick(rng, [10, 12, 15, 20, 30]);
    const ans = roundNum(((s1 * s2) / (s2 - s1)) * (diffMin / 60), 2);
    const { options, correctIndex } = pyqOpts(rng, ans, ' km', false);
    return {
      questionEn: `Walking at ${s1} km/h a student reaches school late, and at ${s2} km/h reaches early; the total time difference is ${diffMin} minutes. Find the distance. [${tag}]`,
      questionBn: `${s1} কিমি/ঘণ্টা বেগে গেলে দেরি হয় এবং ${s2} কিমি/ঘণ্টা বেগে গেলে আগে পৌঁছায়; সময়ের মোট পার্থক্য ${diffMin} মিনিট। দূরত্ব কত?`,
      options,
      correctIndex,
      formula: `Distance = [(S₁ × S₂) / (S₂ − S₁)] × (Δt / 60)`,
      explanationBn: `দূরত্ব = (${s1}×${s2})÷(${s2}−${s1}) × (${diffMin}/60) = ${ans} কিমি।`,
      trickBn: `গতি দুটির গুণফল ÷ পার্থক্য × (মিনিট/60) = ${ans} কিমি!`,
    };
  }

  // Thief & police chase
  const gap = pick(rng, [200, 300, 400, 500, 600]);
  const st = pick(rng, [8, 10, 12]);
  const sp = st + pick(rng, [2, 3, 4, 5]);
  const relMs = ((sp - st) * 5) / 18;
  const ans = roundNum(gap / relMs, 1);
  const { options, correctIndex } = pyqOpts(rng, ans, ' sec', false);
  return {
    questionEn: `A policeman spots a thief ${gap} m ahead. Thief runs at ${st} km/h and policeman chases at ${sp} km/h. In how many seconds will the thief be caught? [${tag}]`,
    questionBn: `একজন পুলিশ চোরকে ${gap} মিটার সামনে দেখে। চোরের বেগ ${st} কিমি/ঘণ্টা এবং পুলিশের বেগ ${sp} কিমি/ঘণ্টা হলে কত সেকেন্ডে চোর ধরা পড়বে?`,
    options,
    correctIndex,
    formula: `Time = Gap ÷ Relative Speed (in m/s)`,
    explanationBn: `আপেক্ষিক বেগ = ${sp}−${st} = ${sp - st} কিমি/ঘণ্টা = ${roundNum(relMs, 2)} মি/সে। সময় = ${gap} ÷ ${roundNum(relMs, 2)} = ${ans} সেকেন্ড।`,
    trickBn: `দূরত্বকে আপেক্ষিক বেগ (×5/18 করে) দিয়ে ভাগ করুন → ${ans} সেকেন্ড!`,
  };
};

// Chapter 18: Trains — Previous 5 Years Exam Patterns
const pyqTrains: ChapterGeneratorFn = (rng, level, qIdx) => {
  const tag = getPyqTag(level);
  const speedKmh = pick(rng, [36, 54, 72, 90, 108]);
  const speedMs = (speedKmh * 5) / 18;
  const tPole = pick(rng, [6, 8, 10, 12, 15]);
  const lenTrain = speedMs * tPole;
  const lenPlat = pick(rng, [150, 200, 250, 300, 400]);
  const tPlat = roundNum((lenTrain + lenPlat) / speedMs, 1);
  const { options, correctIndex } = pyqOpts(rng, lenTrain, ' m', false);
  return {
    questionEn: `A train crosses a pole in ${tPole} s and a ${lenPlat} m long platform in ${tPlat} s. Find the length of the train. [${tag}]`,
    questionBn: `একটি ট্রেন একটি খুঁটিকে ${tPole} সেকেন্ডে এবং ${lenPlat} মিটার লম্বা প্ল্যাটফর্মকে ${tPlat} সেকেন্ডে অতিক্রম করে। ট্রেনটির দৈর্ঘ্য কত?`,
    options,
    correctIndex,
    formula: `Speed = Platform Length ÷ (t₂ − t₁); Train Length = Speed × t₁`,
    explanationBn: `ট্রেনের বেগ = ${lenPlat} ÷ (${tPlat} − ${tPole}) = ${speedMs} মি/সে। ট্রেনের দৈর্ঘ্য = ${speedMs} × ${tPole} = ${lenTrain} মিটার।`,
    trickBn: `সময়ের পার্থক্য দিয়ে প্ল্যাটফর্ম ভাগ করলেই বেগ (${speedMs} মি/সে) → দৈর্ঘ্য ${lenTrain} মি!`,
  };
};

// Chapter 19: Boats & Streams — Previous 5 Years Exam Patterns
const pyqBoats: ChapterGeneratorFn = (rng, level, qIdx) => {
  const tag = getPyqTag(level);
  const k = pick(rng, [2, 3, 4]);
  const stream = pick(rng, [2, 3, 4, 5, 6]);
  const boat = ((k + 1) / (k - 1)) * stream;
  const ans = roundNum(boat, 1);
  const { options, correctIndex } = pyqOpts(rng, ans, ' km/h', false);
  return {
    questionEn: `A boat takes ${k} times as long to row upstream as downstream. If the stream speed is ${stream} km/h, find the speed of the boat in still water. [${tag}]`,
    questionBn: `একটি নৌকা অনুকূলের চেয়ে প্রতিকূলে যেতে ${k} গুণ বেশি সময় নেয়। স্রোতের বেগ ${stream} কিমি/ঘণ্টা হলে স্থির জলে নৌকার বেগ কত?`,
    options,
    correctIndex,
    formula: `Boat / Stream = (k + 1) / (k − 1)`,
    explanationBn: `নৌকার বেগ = ${stream} × (${k} + 1) ÷ (${k} − 1) = ${ans} কিমি/ঘণ্টা।`,
    trickBn: `বোট : স্রোত = (k+1) : (k−1) সূত্র মনে রাখুন → ${ans} কিমি/ঘণ্টা!`,
  };
};

// Chapter 20: Mensuration 2D — Previous 5 Years Exam Patterns
const pyqMensuration2D: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 2;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Radius/side % change -> area % change
    const x = pick(rng, [10, 20, 25, 30, 40, 50]);
    const ans = roundNum(2 * x + (x * x) / 100, 2);
    const { options, correctIndex } = pyqOpts(rng, ans, '%', false);
    return {
      questionEn: `If the radius of a circle is increased by ${x}%, by what percentage does its area increase? [${tag}]`,
      questionBn: `একটি বৃত্তের ব্যাসার্ধ ${x}% বাড়লে তার ক্ষেত্রফল শতকরা কত বৃদ্ধি পাবে?`,
      options,
      correctIndex,
      formula: `Area % Change = 2x + x² / 100`,
      explanationBn: `ক্ষেত্রফল বৃদ্ধি = 2(${x}) + (${x}²/100) = ${ans}%।`,
      trickBn: `বর্গক্ষেত্র ও বৃত্তে 2x + x²/100 বসান → ${ans}%!`,
    };
  }

  // Rhombus area from diagonals
  const d1 = pick(rng, [10, 12, 14, 16, 18, 24]);
  const d2 = pick(rng, [8, 10, 12, 16, 20]);
  const ans = (d1 * d2) / 2;
  const { options, correctIndex } = pyqOpts(rng, ans, ' cm²', false);
  return {
    questionEn: `Find the area of a rhombus whose diagonals measure ${d1} cm and ${d2} cm. [${tag}]`,
    questionBn: `একটি রম্বসের কর্ণদুটির দৈর্ঘ্য ${d1} সেমি ও ${d2} সেমি হলে ক্ষেত্রফল কত?`,
    options,
    correctIndex,
    formula: `Area = ½ × d₁ × d₂`,
    explanationBn: `ক্ষেত্রফল = ½ × ${d1} × ${d2} = ${ans} বর্গসেমি।`,
    trickBn: `কর্ণদুটি গুণ করে 2 দিয়ে ভাগ করুন → ${ans} বর্গসেমি!`,
  };
};

// Chapter 21: Mensuration 3D — Previous 5 Years Exam Patterns
const pyqMensuration3D: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 2;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Melting big sphere/cube into smaller ones (R/r)^3
    const ratio = pick(rng, [2, 3, 4, 5]);
    const r = pick(rng, [2, 3, 4]);
    const R = r * ratio;
    const ans = Math.pow(ratio, 3);
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `How many solid metallic spheres of radius ${r} cm can be made by melting a sphere of radius ${R} cm? [${tag}]`,
      questionBn: `${R} সেমি ব্যাসার্ধের একটি গোলক গলিয়ে ${r} সেমি ব্যাসার্ধের কতগুলি ছোট গোলক তৈরি করা যাবে?`,
      options,
      correctIndex,
      formula: `Count = (R / r)³`,
      explanationBn: `ছোট গোলকের সংখ্যা = (${R} ÷ ${r})³ = ${ratio}³ = ${ans}টি।`,
      trickBn: `ব্যাসার্ধের অনুপাতের ঘন (cube) করুন → ${ans}টি!`,
    };
  }

  // Longest rod in a room
  const [l, b, h] = pick(rng, [[3, 4, 12], [6, 8, 24], [8, 9, 12], [5, 12, 84]]);
  const ans = Math.round(Math.sqrt(l * l + b * b + h * h));
  const { options, correctIndex } = pyqOpts(rng, ans, ' m', false);
  return {
    questionEn: `Find the length of the longest rod that can be placed inside a room measuring ${l} m × ${b} m × ${h} m. [${tag}]`,
    questionBn: `${l} মি × ${b} মি × ${h} মি মাপের একটি ঘরে সবচেয়ে লম্বা কত মিটার দণ্ড রাখা যাবে?`,
    options,
    correctIndex,
    formula: `Diagonal = √(l² + b² + h²)`,
    explanationBn: `কর্ণ = √(${l}² + ${b}² + ${h}²) = √${l * l + b * b + h * h} = ${ans} মিটার।`,
    trickBn: `ঘরের কর্ণ √(l²+b²+h²) = ${ans} মিটার!`,
  };
};

// Chapter 22: Algebra — Previous 5 Years Exam Patterns
const pyqAlgebra: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 3;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // x + 1/x = k -> x^3 + 1/x^3 = k^3 - 3k
    const k = pick(rng, [3, 4, 5, 6, 7]);
    const ans = k * k * k - 3 * k;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `If x + 1/x = ${k}, find the value of x³ + 1/x³. [${tag}]`,
      questionBn: `যদি x + 1/x = ${k} হয়, তবে x³ + 1/x³ এর মান কত?`,
      options,
      correctIndex,
      formula: `x³ + 1/x³ = k³ − 3k`,
      explanationBn: `${k}³ − 3(${k}) = ${k * k * k} − ${3 * k} = ${ans}।`,
      trickBn: `k³ − 3k মনে রাখুন → ${ans}!`,
    };
  }

  if (mode === 1) {
    // x - 1/x = k -> x^2 + 1/x^2 = k^2 + 2
    const k = pick(rng, [3, 4, 5, 6, 7, 8, 9]);
    const ans = k * k + 2;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `If x − 1/x = ${k}, find the value of x² + 1/x². [${tag}]`,
      questionBn: `যদি x − 1/x = ${k} হয়, তবে x² + 1/x² এর মান কত?`,
      options,
      correctIndex,
      formula: `x² + 1/x² = k² + 2`,
      explanationBn: `${k}² + 2 = ${k * k} + 2 = ${ans}।`,
      trickBn: `বিয়োগ চিহ্ন থাকলে k² + 2 করুন → ${ans}!`,
    };
  }

  // If a + b + c = 0, a^3 + b^3 + c^3 = 3abc
  const a = randInt(rng, 2, 6);
  const b = randInt(rng, 2, 6);
  const c = -(a + b);
  const ans = 3 * a * b * c;
  const { options, correctIndex } = pyqOpts(rng, ans, '', true);
  return {
    questionEn: `If a = ${a}, b = ${b}, and c = ${c}, find a³ + b³ + c³. [${tag}]`,
    questionBn: `যদি a = ${a}, b = ${b} এবং c = ${c} হয়, তবে a³ + b³ + c³ এর মান কত?`,
    options,
    correctIndex,
    formula: `When a + b + c = 0, a³ + b³ + c³ = 3abc`,
    explanationBn: `লক্ষ্য করুন a + b + c = 0। তাই উত্তর = 3 × (${a}) × (${b}) × (${c}) = ${ans}।`,
    trickBn: `যোগফল 0 হলেই সরাসরি 3abc বসান → ${ans}!`,
  };
};

// Chapter 23: Geometry — Previous 5 Years Exam Patterns
const pyqGeometry: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 2;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // Number of diagonals of regular polygon
    const n = pick(rng, [5, 6, 7, 8, 9, 10, 12]);
    const ans = (n * (n - 3)) / 2;
    const { options, correctIndex } = pyqOpts(rng, ans, '', false);
    return {
      questionEn: `How many diagonals does a regular polygon with ${n} sides have? [${tag}]`,
      questionBn: `${n} বাহুবিশিষ্ট একটি সুষম বহুভুজের মোট কয়টি কর্ণ আছে?`,
      options,
      correctIndex,
      formula: `Diagonals = n(n − 3) / 2`,
      explanationBn: `কর্ণের সংখ্যা = ${n} × (${n} − 3) ÷ 2 = ${ans}টি।`,
      trickBn: `সরাসরি n(n−3)/2 সূত্রে বসান → ${ans}!`,
    };
  }

  // Inradius of right-angled triangle
  const [p, b, h] = pick(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
  const ans = (p + b - h) / 2;
  const { options, correctIndex } = pyqOpts(rng, ans, ' cm', false);
  return {
    questionEn: `Find the inradius of a right-angled triangle with sides ${p} cm, ${b} cm, and hypotenuse ${h} cm. [${tag}]`,
    questionBn: `একটি সমকোণী ত্রিভুজের বাহুগুলি ${p} সেমি, ${b} সেমি ও অতিভুজ ${h} সেমি হলে অন্তঃব্যাসার্ধ কত?`,
    options,
    correctIndex,
    formula: `r = (p + b − h) / 2`,
    explanationBn: `অন্তঃব্যাসার্ধ = (${p} + ${b} − ${h}) ÷ 2 = ${ans} সেমি।`,
    trickBn: `লম্ব + ভূমি − অতিভুজ ÷ 2 = ${ans} সেমি!`,
  };
};

// Chapter 24: Trigonometry — Previous 5 Years Exam Patterns
const pyqTrigonometry: ChapterGeneratorFn = (rng, level, qIdx) => {
  const mode = (qIdx + level) % 3;
  const tag = getPyqTag(level);

  if (mode === 0) {
    // tan^n + cot^n = 2
    const n = pick(rng, [5, 7, 11, 23, 50, 99, 100]);
    const { options, correctIndex } = pyqOpts(rng, 2, '', false);
    return {
      questionEn: `If tanθ + cotθ = 2, find the value of tan^${n}θ + cot^${n}θ. [${tag}]`,
      questionBn: `যদি tanθ + cotθ = 2 হয়, তবে tan^${n}θ + cot^${n}θ এর মান কত?`,
      options,
      correctIndex,
      formula: `tanθ + cotθ = 2 ⇒ tanθ = 1 ⇒ tanⁿθ + cotⁿθ = 2`,
      explanationBn: `tanθ + 1/tanθ = 2 কেবল θ = 45° হলেই সত্য, তাই tanθ = cotθ = 1। সুতরাং উত্তর = 1 + 1 = 2।`,
      trickBn: `যেকোনো ঘাতের জন্যই উত্তর সর্বদা 2!`,
    };
  }

  if (mode === 1) {
    // sinθ = p/h -> find cosθ or tanθ using classic Pythagorean triplets
    const [p, b, h] = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
    const ans = `${p}/${b}`;
    const wrongs = [`${b}/${p}`, `${b}/${h}`, `${h}/${p}`];
    const finalOpts = [ans, ...wrongs].sort(() => rng() - 0.5);
    return {
      questionEn: `If sinθ = ${p}/${h} (θ acute), what is the value of tanθ? [${tag}]`,
      questionBn: `যদি sinθ = ${p}/${h} (θ সূক্ষ্মকোণ) হয়, তবে tanθ-এর মান কত?`,
      options: finalOpts,
      correctIndex: finalOpts.indexOf(ans),
      formula: `Triplet (p, b, h) = (${p}, ${b}, ${h}); tanθ = p / b`,
      explanationBn: `ভূমি b = √(${h}² − ${p}²) = ${b}। তাই tanθ = লম্ব/ভূমি = ${p}/${b}।`,
      trickBn: `ট্রিপ্লেট (${p}, ${b}, ${h}) মুখস্থ রাখুন → tanθ = ${p}/${b}!`,
    };
  }

  // Height of tower (45°)
  const d = pick(rng, [10, 15, 20, 25, 30, 40, 50]);
  const { options, correctIndex } = pyqOpts(rng, d, ' m', false);
  return {
    questionEn: `From a point ${d} m away from the foot of a tower, the angle of elevation of the top is 45°. Find the height of the tower. [${tag}]`,
    questionBn: `একটি টাওয়ারের পাদদেশ থেকে ${d} মিটার দূরে মাটির কোনো বিন্দু থেকে চূড়ার উন্নতি কোণ 45°। টাওয়ারটির উচ্চতা কত?`,
    options,
    correctIndex,
    formula: `tan 45° = Height / Distance = 1 ⇒ Height = Distance`,
    explanationBn: `যেহেতু tan 45° = 1, তাই উচ্চতা = দূরত্ব = ${d} মিটার।`,
    trickBn: `উন্নতি কোণ 45° হলে উচ্চতা আর ছায়ার/দূরত্বের দৈর্ঘ্য সমান (${d} মি)!`,
  };
};

export const PYQ_GENERATORS_PART_B: Record<string, ChapterGeneratorFn> = {
  'mixture-alligation': pyqMixture,
  ages: pyqAges,
  'time-work': pyqTimeWork,
  'pipes-cisterns': pyqPipes,
  'time-speed-distance': pyqTSD,
  trains: pyqTrains,
  'boats-streams': pyqBoats,
  'mensuration-2d': pyqMensuration2D,
  'mensuration-3d': pyqMensuration3D,
  algebra: pyqAlgebra,
  geometry: pyqGeometry,
  trigonometry: pyqTrigonometry,
};
