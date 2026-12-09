export interface LessonItem {
  t: string;  // title
  g: string;  // goal
  th: string; // short theory summary
  tm: string; // key term|definition
  q: string;  // quick question
  a: string[];
  c: number;
  e: string;  // summary points separated by |
  lc: string; // full lecture content
}

export interface TaskBank {
  t: [string, string[], number][]; // multiple choice: [question, options, correctIdx]
  m: [string, string][];           // term matching: [term, definition]
  f: [string, number][];           // true/false: [statement, 1|0]
  g: [string, string][];           // fill in blank: [prompt with ___, answer]
  e: [string, string][];           // error spotting: [wrong sentence, correct sentence]
}

export interface CurriculumData {
  SEC: [string, string][];
  CNT: number[];
  L: LessonItem[];
  EX: Record<string, string>;
  TK: TaskBank[];
}

export type UserRole = 's' | 't';

export interface UserSession {
  id: string;
  name: string;
  group?: string;
  role: UserRole;
  email?: string;
  photoURL?: string;
}

export interface UserProgress {
  done: Record<number, number>;
  ans: Record<string, number>;
  pts: number;
  cr: Record<number, string>;
  st: Record<number, number>;
}

export interface FirestoreUserProfile {
  uid: string;
  name: string;
  group: string;
  role: UserRole;
  pts: number;
  doneCount: number;
}

export type LessonTab = 'th' | 'lab' | 'tk' | 'sc' | 'sm';

export type AppRoute =
  | { page: 'home' }
  | { page: 'l'; lessonIndex: number; tab: LessonTab }
  | { page: 'tasks' }
  | { page: 'gl' }
  | { page: 'lib' }
  | { page: 'guide' }
  | { page: 'games' }
  | { page: 'me' }
  | { page: 't' };
