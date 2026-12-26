import { CHAPTERS } from '../data/chapters';
import type { GeneratedQuestion, MockPreset } from '../types/math';
import { GENERATORS_PART_A, makeQuestion, type ChapterGeneratorFn } from './generatorsPartA';
import { GENERATORS_PART_B } from './generatorsPartB';
import { PYQ_GENERATORS_PART_A } from './pyqGeneratorsA';
import { PYQ_GENERATORS_PART_B } from './pyqGeneratorsB';
import { createRng, getTodayKey, randInt, shuffle } from './prng';

const ALL_GENERATORS: Record<string, ChapterGeneratorFn> = {
  ...GENERATORS_PART_A,
  ...GENERATORS_PART_B,
};

const ALL_PYQ_GENERATORS: Record<string, ChapterGeneratorFn> = {
  ...PYQ_GENERATORS_PART_A,
  ...PYQ_GENERATORS_PART_B,
};

function getExamTagForLevel(level: number): string | undefined {
  if (level <= 60) return undefined;
  if (level <= 70) return 'WBP & KP PYQ Pattern';
  if (level <= 80) return 'RRB NTPC / Group D PYQ';
  if (level <= 90) return 'SSC CGL / CHSL / GD PYQ';
  return 'WBCS & Bank PYQ Pattern';
}

export function generateSingleQuestion(
  chapterId: string,
  level: number,
  qIdx: number,
  seedSalt = '',
  idPrefix?: string
): GeneratedQuestion {
  const isPyq = level >= 61;
  // On PYQ levels (61-100), use curated previous-5-year exam pattern generators for 70% of questions
  // and high-yield core patterns for 30% to maximize variety with zero random filler.
  const usePyq = isPyq && qIdx % 10 < 7 && Boolean(ALL_PYQ_GENERATORS[chapterId]);
  const gen = usePyq
    ? ALL_PYQ_GENERATORS[chapterId]
    : ALL_GENERATORS[chapterId] ?? ALL_GENERATORS['number-system'];
  const effectiveLevel = !usePyq && isPyq ? 25 + ((level + qIdx) % 30) : level;
  const rng = createRng(`${chapterId}|L${level}|Q${qIdx}|${seedSalt}`);
  const raw = gen(rng, effectiveLevel, qIdx);
  // Strip any inline [tag] from prompt text so it displays cleanly in its own dedicated examTag badge
  const cleanEn = raw.questionEn.replace(/\s*\[[^\]]+PYQ[^\]]*\]\s*$/i, '').trim();
  const q = makeQuestion(chapterId, level, qIdx, { ...raw, questionEn: cleanEn }, idPrefix);
  const examTag = getExamTagForLevel(level);
  if (examTag) {
    q.examTag = examTag;
  }
  return q;
}

/**
 * Generates exactly 10 unique, deterministic questions for a specific chapter & level (1..100).
 * Levels 61-100 focus on high-yield previous 5 years competitive exam patterns (WBP, KP, RRB, SSC, WBCS, Bank).
 */
export function generateChapterLevel(chapterId: string, level: number): GeneratedQuestion[] {
  const questions: GeneratedQuestion[] = [];
  const seenPrompts = new Set<string>();
  for (let i = 0; i < 10; i++) {
    let salt = '';
    let q = generateSingleQuestion(chapterId, level, i, salt);
    let guard = 0;
    while (seenPrompts.has(q.questionEn) && guard < 16) {
      salt = `retry-${guard}`;
      q = generateSingleQuestion(chapterId, level, i, salt);
      guard++;
    }
    seenPrompts.add(q.questionEn);
    questions.push(q);
  }
  return questions;
}

/**
 * Automatic Daily 20-Question Challenge seeded strictly by YYYY-MM-DD.
 * Mixes core chapters and high-yield PYQ exam patterns automatically.
 */
export function generateDailyChallenge(dateKey: string = getTodayKey()): GeneratedQuestion[] {
  const rng = createRng(`DAILY-CHALLENGE-${dateKey}`);
  const shuffledChapters = shuffle(rng, [...CHAPTERS]).slice(0, 20);
  return shuffledChapters.map((ch, idx) => {
    const level = idx < 10 ? randInt(rng, 10, 50) : randInt(rng, 61, 100);
    return generateSingleQuestion(
      ch.id,
      level,
      idx,
      `daily-${dateKey}`,
      `daily-${dateKey}-Q${idx + 1}`
    );
  });
}

/**
 * Generates a realistic Mock Test strictly matching the exam preset blueprint.
 */
export function generateMockQuestions(preset: MockPreset, attemptSeed: string): GeneratedQuestion[] {
  const rng = createRng(`MOCK-${preset.id}-${attemptSeed}`);
  const pool = preset.chapterIds.length > 0 ? preset.chapterIds : CHAPTERS.map((c) => c.id);
  const questions: GeneratedQuestion[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < preset.questionCount; i++) {
    const chapterId = pool[i % pool.length];
    // Include PYQ-pattern questions in Mock Tests (every other question!)
    const level =
      i % 2 === 0
        ? randInt(rng, 61, 100)
        : randInt(rng, preset.difficultyRange[0], preset.difficultyRange[1]);
    let q = generateSingleQuestion(
      chapterId,
      level,
      i,
      `mock-${attemptSeed}`,
      `mock-${preset.id}-${attemptSeed}-Q${i + 1}`
    );
    let guard = 0;
    while (seen.has(q.questionEn) && guard < 12) {
      q = generateSingleQuestion(
        chapterId,
        level,
        i,
        `mock-${attemptSeed}-r${guard}`,
        `mock-${preset.id}-${attemptSeed}-Q${i + 1}`
      );
      guard++;
    }
    seen.add(q.questionEn);
    questions.push(q);
  }

  return shuffle(rng, questions);
}
