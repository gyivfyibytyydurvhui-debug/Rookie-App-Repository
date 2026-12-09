import type { Ratio } from '../data/ratios';

export type ExerciseQ = { prompt: string; options: string[]; correct: number; why: string };

function fmt(unit: Ratio['unit'], v: number) {
  return unit === '%' ? `${Math.round(v * 10) / 10}%` : `${Math.round(v * 100) / 100}`;
}

/** Deterministic shuffle so the same lesson always shows the same order (stable for tests). */
function rotate<T>(arr: T[], seed: number): { items: T[]; map: number[] } {
  const k = seed % arr.length;
  const idx = arr.map((_, i) => (i + k) % arr.length);
  return { items: idx.map((i) => arr[i]), map: idx };
}

function seedOf(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Three questions per ratio: calculate, interpret, and use it carefully. */
export function buildExercise(ratio: Ratio, all: Ratio[]): ExerciseQ[] {
  const [a, b] = ratio.inputs;
  const raw = a.exercise / b.exercise;
  const right = ratio.unit === '%' ? raw * 100 : raw;
  const inverse = ratio.unit === '%' ? (b.exercise / a.exercise) * 100 : b.exercise / a.exercise;
  const off = ratio.unit === '%' ? right * 10 : right + (right >= 1 ? 1 : 0.5);
  const calcOpts = [fmt(ratio.unit, right), fmt(ratio.unit, inverse), fmt(ratio.unit, off)];
  const seed = seedOf(ratio.id);
  const c1 = rotate(calcOpts, seed);

  const others = all.filter((x) => x.id !== ratio.id && x.higherMeans !== ratio.higherMeans);
  const o1 = others[seed % others.length];
  const o2 = others[(seed + 5) % others.length] ?? others[0];
  const interpOpts = [ratio.higherMeans, o1.higherMeans, o2.id === o1.id ? others[(seed + 1) % others.length].higherMeans : o2.higherMeans];
  const c2 = rotate(interpOpts, seed + 1);

  const c3 = rotate(ratio.check.options, seed + 2);

  return [
    {
      prompt: `${a.label} is ${a.exercise} and ${b.label.toLowerCase()} is ${b.exercise}. What is the ${ratio.name.toLowerCase()}?`,
      options: c1.items,
      correct: c1.map.indexOf(0),
      why: `${ratio.numerator} ÷ ${ratio.denominator.toLowerCase()} = ${a.exercise} ÷ ${b.exercise} = ${fmt(ratio.unit, right)}.`,
    },
    {
      prompt: `A higher ${ratio.name.toLowerCase()} usually means…`,
      options: c2.items,
      correct: c2.map.indexOf(0),
      why: `${ratio.meaning} ${ratio.interpretation}`,
    },
    {
      prompt: ratio.check.prompt,
      options: c3.items,
      correct: c3.map.indexOf(ratio.check.correct),
      why: ratio.check.why,
    },
  ];
}
