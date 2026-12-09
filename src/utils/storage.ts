import rawCurriculum from '../data/curriculum.json';
import type { CurriculumData, UserProgress } from '../types/curriculum';

export const D = rawCurriculum as unknown as CurriculumData;
export const L = D.L;
export const N = L.length;

export const LEVELS: [number, string][] = [
  [0, 'Жаңадан бастаушы'],
  [150, 'Үйренуші'],
  [400, 'Білгір'],
  [800, 'Сарапшы'],
  [1300, 'Шебер'],
];

export const MODULE_PALETTE: {
  from: string;
  to: string;
  accent: string;
  glow: string;
}[] = [
  { from: '#FF6B5B', to: '#FF9E6D', accent: '#E11D48', glow: 'rgba(255, 107, 91, 0.35)' },
  { from: '#7C3AED', to: '#A855F7', accent: '#6D28D9', glow: 'rgba(124, 58, 237, 0.35)' },
  { from: '#1D6FD6', to: '#06B6D4', accent: '#0284C7', glow: 'rgba(6, 182, 212, 0.35)' },
  { from: '#059669', to: '#34D399', accent: '#047857', glow: 'rgba(16, 185, 129, 0.35)' },
  { from: '#F59E0B', to: '#FBBF24', accent: '#D97706', glow: 'rgba(245, 158, 11, 0.35)' },
  { from: '#EC4899', to: '#F472B6', accent: '#DB2777', glow: 'rgba(236, 72, 153, 0.35)' },
  { from: '#65A30D', to: '#84CC16', accent: '#4D7C0F', glow: 'rgba(101, 163, 13, 0.35)' },
  { from: '#0891B2', to: '#22D3EE', accent: '#0E7490', glow: 'rgba(8, 145, 178, 0.35)' },
  { from: '#4338CA', to: '#6366F1', accent: '#3730A3', glow: 'rgba(99, 102, 241, 0.35)' },
  { from: '#EA580C', to: '#FB923C', accent: '#C2410C', glow: 'rgba(234, 88, 12, 0.35)' },
];

export const firstLessonOf = (k: number): number =>
  D.CNT.slice(0, k).reduce((a, b) => a + b, 0);

export const secOf = (i: number): number => {
  let acc = 0;
  for (let k = 0; k < D.CNT.length; k++) {
    acc += D.CNT[k];
    if (i < acc) return k;
  }
  return 0;
};

export const lessonNum = (i: number): string =>
  `${secOf(i) + 1}.${i - firstLessonOf(secOf(i)) + 1}`;

export const lessonMins = (i: number): number =>
  15 + Math.min(30, Math.round(((L[i]?.lc || L[i]?.th || '').length / 1000)) * 5);

export const lessonTaskCount = (i: number): number => {
  const T = D.TK[i];
  if (!T) return 0;
  return T.t.length + T.f.length + T.e.length + T.g.length + 1;
};

export const totalTaskCount = (): number =>
  L.reduce((acc, _, i) => acc + lessonTaskCount(i), 0);

export function hashStr(s: string): string {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return String(h);
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getLevelName(pts: number): string {
  let level = LEVELS[0][1];
  for (const [threshold, label] of LEVELS) {
    if (pts >= threshold) level = label;
  }
  return level;
}

export function emptyProgress(): UserProgress {
  return { done: {}, ans: {}, pts: 0, cr: {}, st: {} };
}
