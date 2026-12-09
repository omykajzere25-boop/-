import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Code2,
  Cpu,
  Lightbulb,
  Play,
  Plus,
  Puzzle,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { UserProgress } from '../types/curriculum';
import { launchConfetti } from '../utils/confetti';

export type ScratchBlockType =
  | 'move'
  | 'turn_right'
  | 'turn_left'
  | 'repeat_start'
  | 'repeat_end'
  | 'collect'
  | 'say';

export interface ScratchBlock {
  uid: string;
  type: ScratchBlockType;
  value?: number;
  text?: string;
}

type Direction = 0 | 1 | 2 | 3; // 0=East, 1=South, 2=West, 3=North

interface BlockChallenge {
  id: string;
  level: number;
  lessonTag: string;
  title: string;
  xp: number;
  task: string;
  hint: string;
  gridSize: number;
  start: { x: number; y: number; dir: Direction };
  goal: { x: number; y: number };
  walls: [number, number][];
  gems: [number, number][];
  starterBlocks: Omit<ScratchBlock, 'uid'>[];
}

const BLOCK_CATALOG: {
  type: ScratchBlockType;
  label: string;
  shortLabel: string;
  category: 'motion' | 'control' | 'action';
  defaultVal?: number;
  defaultText?: string;
}[] = [
  { type: 'move', label: 'Алға 1 қадам жүру', shortLabel: 'Алға жүру', category: 'motion' },
  { type: 'turn_right', label: 'Оңға 90° бұрылу', shortLabel: 'Оңға 90°', category: 'motion' },
  { type: 'turn_left', label: 'Солға 90° бұрылу', shortLabel: 'Солға 90°', category: 'motion' },
  {
    type: 'repeat_start',
    label: 'Қайталау (N рет)',
    shortLabel: 'Қайталау (N)',
    category: 'control',
    defaultVal: 3,
  },
  { type: 'repeat_end', label: 'Қайталау соңы', shortLabel: 'Цикл соңы', category: 'control' },
  { type: 'collect', label: 'Кристалл жинау', shortLabel: 'Кристалл', category: 'action' },
  {
    type: 'say',
    label: 'Хабар шығару',
    shortLabel: 'Хабар айту',
    category: 'action',
    defaultText: 'Мақсатқа жеттім!',
  },
];

const BLOCK_CHALLENGES: BlockChallenge[] = [
  {
    id: 'sc_blk1',
    level: 1,
    lessonTag: '21-сабақ · Графикалық объектілер',
    title: 'Цикл санын түзету',
    xp: 25,
    task: 'Робот серверге жетуі үшін «Қайталау» блогының санын дұрыс орнатыңыз.',
    hint: 'Мақсатқа жету үшін 4 қадам алға жүру керек — Қайталау санын 4 деп өзгертіңіз.',
    gridSize: 6,
    start: { x: 0, y: 2, dir: 0 },
    goal: { x: 4, y: 2 },
    walls: [
      [1, 1],
      [2, 1],
      [3, 1],
      [1, 3],
      [2, 3],
    ],
    gems: [[2, 2]],
    starterBlocks: [
      { type: 'repeat_start', value: 2 },
      { type: 'move' },
      { type: 'collect' },
      { type: 'repeat_end' },
    ],
  },
  {
    id: 'sc_blk2',
    level: 2,
    lessonTag: '28-сабақ · Желілік бағыттау',
    title: 'Бұрылу бағытын түзету',
    xp: 25,
    task: 'Робот брандмауэрге соғылмауы үшін бұрылу блогын дұрыс бағытқа ауыстырыңыз.',
    hint: 'Шығысқа 2 қадам жүрген соң төмен түсу үшін «Оңға 90° бұрылу» блогын қойыңыз.',
    gridSize: 6,
    start: { x: 1, y: 1, dir: 0 },
    goal: { x: 3, y: 4 },
    walls: [
      [4, 1],
      [2, 2],
      [2, 3],
    ],
    gems: [[3, 2]],
    starterBlocks: [
      { type: 'move' },
      { type: 'move' },
      { type: 'turn_left' },
      { type: 'move' },
      { type: 'collect' },
      { type: 'move' },
      { type: 'move' },
    ],
  },
  {
    id: 'sc_blk3',
    level: 3,
    lessonTag: '19-сабақ · Алгоритмдік рәсімдер',
    title: 'Жетіспейтін блокты қосу',
    xp: 25,
    task: 'Жол бойында кристалды жинау және соңғы қадам блоктарын толықтырыңыз.',
    hint: '2 қадамнан кейін «Кристалл жинау» қосып, соңында тағы 1 «Алға жүру» және «Кристалл жинау» қойыңыз.',
    gridSize: 6,
    start: { x: 0, y: 4, dir: 3 },
    goal: { x: 2, y: 1 },
    walls: [
      [0, 0],
      [1, 2],
      [1, 3],
      [3, 1],
    ],
    gems: [
      [0, 2],
      [2, 1],
    ],
    starterBlocks: [
      { type: 'move' },
      { type: 'move' },
      { type: 'move' },
      { type: 'turn_right' },
      { type: 'move' },
    ],
  },
  {
    id: 'sc_blk4',
    level: 4,
    lessonTag: '2-сабақ · Киберқауіпсіздік',
    title: 'Қауіпсіздік дәлізін өту',
    xp: 25,
    task: 'Роботты барлық 2 кристалды жинатып, жасыл серверге жеткізетін скрипт құрастырыңыз.',
    hint: 'Шығысқа 2 -> Кристалл -> Оңға -> Алға 2 -> Солға -> Алға 2 -> Кристалл.',
    gridSize: 6,
    start: { x: 0, y: 1, dir: 0 },
    goal: { x: 4, y: 3 },
    walls: [
      [3, 0],
      [3, 1],
      [1, 2],
      [1, 3],
      [3, 4],
    ],
    gems: [
      [2, 1],
      [4, 3],
    ],
    starterBlocks: [
      { type: 'move' },
      { type: 'move' },
      { type: 'turn_right' },
      { type: 'move' },
    ],
  },
];

let uidSeq = 1;
function makeBlocks(items: Omit<ScratchBlock, 'uid'>[]): ScratchBlock[] {
  return items.map((item) => ({ ...item, uid: `b_${uidSeq++}` }));
}

function blockStyle(type: ScratchBlockType): string {
  if (type === 'move' || type === 'turn_right' || type === 'turn_left') {
    return 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-400';
  }
  if (type === 'repeat_start' || type === 'repeat_end') {
    return 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-300';
  }
  return 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-violet-400';
}

function blockLabel(type: ScratchBlockType): string {
  return BLOCK_CATALOG.find((b) => b.type === type)?.label || type;
}

function compileBlocksToPython(blocks: ScratchBlock[]): string {
  const lines: string[] = [];
  let indent = 0;
  for (const b of blocks) {
    const pad = '    '.repeat(indent);
    if (b.type === 'move') lines.push(`${pad}alga_juru()`);
    else if (b.type === 'turn_right') lines.push(`${pad}onga_burylu()`);
    else if (b.type === 'turn_left') lines.push(`${pad}solga_burylu()`);
    else if (b.type === 'collect') lines.push(`${pad}kristall_jinau()`);
    else if (b.type === 'say') lines.push(`${pad}print("${b.text || 'Дайын!'}")`);
    else if (b.type === 'repeat_start') {
      lines.push(`${pad}for i in range(${Math.max(1, Math.min(9, b.value || 2))}):`);
      indent += 1;
    } else if (b.type === 'repeat_end') {
      indent = Math.max(0, indent - 1);
    }
  }
  return lines.length ? lines.join('\n') : '# Блоктар қосыңыз...';
}

interface ExecStep {
  blockUid: string;
  x: number;
  y: number;
  dir: Direction;
  collected: string[];
  crashed: boolean;
  message?: string;
}

function simulateBlocks(
  blocks: ScratchBlock[],
  gridSize: number,
  start: { x: number; y: number; dir: Direction },
  walls: [number, number][],
  gems: [number, number][]
): { steps: ExecStep[]; error: string | null } {
  const flat: ScratchBlock[] = [];
  let error: string | null = null;

  const expand = (list: ScratchBlock[], idx: number): number => {
    let i = idx;
    while (i < list.length) {
      if (flat.length > 140) {
        error = 'Тым көп қадам (максимум 140 операция).';
        return list.length;
      }
      const cur = list[i];
      if (cur.type === 'repeat_start') {
        const times = Math.max(1, Math.min(9, cur.value || 1));
        const bodyStart = i + 1;
        let depth = 1;
        let endIdx = bodyStart;
        while (endIdx < list.length && depth > 0) {
          if (list[endIdx].type === 'repeat_start') depth++;
          else if (list[endIdx].type === 'repeat_end') depth--;
          if (depth > 0) endIdx++;
        }
        if (depth !== 0) {
          error = '«Қайталау соңы» блогы жетіспейді!';
          return list.length;
        }
        const subSlice = list.slice(bodyStart, endIdx);
        for (let r = 0; r < times; r++) {
          expand(subSlice, 0);
        }
        i = endIdx + 1;
      } else if (cur.type === 'repeat_end') {
        error = 'Артық «Қайталау соңы» блогы табылды.';
        return list.length;
      } else {
        flat.push(cur);
        i++;
      }
    }
    return i;
  };

  expand(blocks, 0);
  if (error) return { steps: [], error };

  const wallSet = new Set(walls.map(([wx, wy]) => `${wx},${wy}`));
  const gemSet = new Set(gems.map(([gx, gy]) => `${gx},${gy}`));

  let x = start.x;
  let y = start.y;
  let dir = start.dir;
  const collectedSet = new Set<string>();
  const steps: ExecStep[] = [];

  for (const op of flat) {
    let crashed = false;
    let message: string | undefined;

    if (op.type === 'move') {
      const dx = dir === 0 ? 1 : dir === 2 ? -1 : 0;
      const dy = dir === 1 ? 1 : dir === 3 ? -1 : 0;
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= gridSize || ny >= gridSize || wallSet.has(`${nx},${ny}`)) {
        crashed = true;
      } else {
        x = nx;
        y = ny;
      }
    } else if (op.type === 'turn_right') {
      dir = ((dir + 1) % 4) as Direction;
    } else if (op.type === 'turn_left') {
      dir = ((dir + 3) % 4) as Direction;
    } else if (op.type === 'collect') {
      const key = `${x},${y}`;
      if (gemSet.has(key)) collectedSet.add(key);
    } else if (op.type === 'say') {
      message = op.text || 'Сәлем!';
    }

    steps.push({
      blockUid: op.uid,
      x,
      y,
      dir,
      collected: Array.from(collectedSet),
      crashed,
      message,
    });

    if (crashed) break;
  }

  return { steps, error: null };
}

interface ScratchBlockGameProps {
  progress: UserProgress;
  canAward: boolean;
  onAward: (key: string, xp: number) => void;
  onBack: () => void;
}

export function ScratchBlockGame({
  progress,
  canAward,
  onAward,
  onBack,
}: ScratchBlockGameProps) {
  const [tab, setTab] = useState<'puzzles' | 'sandbox'>('puzzles');
  const [blkIdx, setBlkIdx] = useState(0);
  const [blocks, setBlocks] = useState<ScratchBlock[]>(() =>
    makeBlocks(BLOCK_CHALLENGES[0].starterBlocks)
  );
  const [showBlkHint, setShowBlkHint] = useState(false);
  const [animStep, setAnimStep] = useState<ExecStep | null>(null);
  const [blkStatus, setBlkStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [runningAnim, setRunningAnim] = useState(false);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const currentBlkChallenge = BLOCK_CHALLENGES[blkIdx];

  const sandboxConfig = useMemo(
    () => ({
      gridSize: 6,
      start: { x: 0, y: 2, dir: 0 as Direction },
      goal: { x: 5, y: 2 },
      walls: [] as [number, number][],
      gems: [
        [2, 2],
        [4, 2],
      ] as [number, number][],
    }),
    []
  );

  const activeStage = tab === 'sandbox' ? sandboxConfig : currentBlkChallenge;

  const stopAnim = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setRunningAnim(false);
  };

  const selectBlockChallenge = (idx: number) => {
    stopAnim();
    setBlkIdx(idx);
    setBlocks(makeBlocks(BLOCK_CHALLENGES[idx].starterBlocks));
    setAnimStep(null);
    setBlkStatus(null);
    setShowBlkHint(false);
  };

  const switchTab = (next: 'puzzles' | 'sandbox') => {
    stopAnim();
    setTab(next);
    setAnimStep(null);
    setBlkStatus(null);
    if (next === 'puzzles') {
      setBlocks(makeBlocks(currentBlkChallenge.starterBlocks));
    } else {
      setBlocks(
        makeBlocks([
          { type: 'repeat_start', value: 2 },
          { type: 'move' },
          { type: 'repeat_end' },
          { type: 'collect' },
          { type: 'say', text: 'Сәлем, Scratch!' },
        ])
      );
    }
  };

  const addBlock = (item: (typeof BLOCK_CATALOG)[number]) => {
    setBlocks((prev) => [
      ...prev,
      {
        uid: `b_${uidSeq++}`,
        type: item.type,
        value: item.defaultVal,
        text: item.defaultText,
      },
    ]);
    setBlkStatus(null);
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    setBlocks((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
    setBlkStatus(null);
  };

  const removeBlock = (index: number) => {
    setBlocks((prev) => prev.filter((_, i) => i !== index));
    setBlkStatus(null);
  };

  const updateBlockVal = (index: number, val: number) => {
    setBlocks((prev) =>
      prev.map((b, i) => (i === index ? { ...b, value: Math.max(1, Math.min(9, val)) } : b))
    );
    setBlkStatus(null);
  };

  const updateBlockText = (index: number, text: string) => {
    setBlocks((prev) => prev.map((b, i) => (i === index ? { ...b, text } : b)));
  };

  const runBlocksProgram = () => {
    stopAnim();
    setBlkStatus(null);
    const { steps, error } = simulateBlocks(
      blocks,
      activeStage.gridSize,
      activeStage.start,
      activeStage.walls,
      activeStage.gems
    );

    if (error) {
      setBlkStatus({ ok: false, msg: error });
      return;
    }
    if (steps.length === 0) {
      setBlkStatus({ ok: false, msg: 'Алдымен блоктар қосыңыз.' });
      return;
    }

    setRunningAnim(true);
    let idx = 0;

    const advance = () => {
      const s = steps[idx];
      setAnimStep(s);

      if (s.crashed) {
        setRunningAnim(false);
        setBlkStatus({ ok: false, msg: 'Робот кедергіге немесе шекараға соғылды!' });
        return;
      }

      if (idx >= steps.length - 1) {
        setRunningAnim(false);
        if (tab === 'sandbox') {
          setBlkStatus({
            ok: true,
            msg: `Орындалды! Жиналған кристалл: ${s.collected.length}/${activeStage.gems.length}`,
          });
          return;
        }

        const reachedGoal =
          s.x === currentBlkChallenge.goal.x && s.y === currentBlkChallenge.goal.y;
        const allGems = s.collected.length === currentBlkChallenge.gems.length;

        if (reachedGoal && allGems) {
          setBlkStatus({
            ok: true,
            msg: canAward
              ? `Тамаша! Алгоритм сәтті орындалды (+${currentBlkChallenge.xp} XP)`
              : 'Тамаша! Алгоритм сәтті орындалды!',
          });
          launchConfetti();
          if (canAward) onAward(currentBlkChallenge.id, currentBlkChallenge.xp);
        } else if (!allGems) {
          setBlkStatus({
            ok: false,
            msg: `Барлық кристалдар жиналмады (${s.collected.length}/${currentBlkChallenge.gems.length}).`,
          });
        } else {
          setBlkStatus({ ok: false, msg: 'Робот жасыл сервер нүктесіне жете алмады.' });
        }
        return;
      }

      idx += 1;
      timerRef.current = window.setTimeout(advance, 250);
    };

    advance();
  };

  const compiledPython = useMemo(() => compileBlocksToPython(blocks), [blocks]);
  const totalSolved = BLOCK_CHALLENGES.filter((c) => !!progress.ans[`-1:${c.id}`]).length;

  const spriteX = animStep ? animStep.x : activeStage.start.x;
  const spriteY = animStep ? animStep.y : activeStage.start.y;
  const spriteDir = animStep ? animStep.dir : activeStage.start.dir;
  const collectedList = animStep ? animStep.collected : [];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-3.5 py-2 rounded-full bg-white border border-blue-200 text-xs sm:text-sm font-bold text-[#0f1b4d] hover:bg-blue-50 inline-flex items-center gap-1.5 cursor-pointer shadow-2xs shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ойындар</span>
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-extrabold text-[#0f1b4d] tracking-tight leading-snug">
              Scratch Блок Компилятор
            </h1>
            <p className="text-xs text-slate-600 tabular-nums">
              Орындалған тапсырма: {totalSolved} / {BLOCK_CHALLENGES.length} · +25 XP
            </p>
          </div>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-white/90 border border-blue-100 shadow-xs w-full sm:w-auto">
          <button
            type="button"
            onClick={() => switchTab('puzzles')}
            className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 ${
              tab === 'puzzles' ? 'aurora-cosmic-card text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            <Puzzle className="w-4 h-4" />
            <span>Есептер ({BLOCK_CHALLENGES.length})</span>
          </button>
          <button
            type="button"
            onClick={() => switchTab('sandbox')}
            className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 ${
              tab === 'sandbox' ? 'aurora-cosmic-card text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Еркін Scratch</span>
          </button>
        </div>
      </div>

      {/* Challenge Selector */}
      {tab === 'puzzles' && (
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-4 sm:p-5 border border-white shadow-[0_18px_40px_-24px_rgba(37,99,235,0.28)] space-y-3.5">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {BLOCK_CHALLENGES.map((c, idx) => {
              const done = !!progress.ans[`-1:${c.id}`];
              const active = idx === blkIdx;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectBlockChallenge(idx)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#0f1b4d] text-white'
                      : done
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                  <span>{c.level}-тапсырма</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="max-w-2xl">
              <div className="text-xs font-bold text-violet-700">
                {currentBlkChallenge.lessonTag} · +{currentBlkChallenge.xp} XP
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0f1b4d] mt-0.5">
                {currentBlkChallenge.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 mt-1">{currentBlkChallenge.task}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowBlkHint((v) => !v)}
              className="self-start px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{showBlkHint ? 'Көмекті жасыру' : 'Көмек'}</span>
            </button>
          </div>
          {showBlkHint && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs sm:text-sm text-amber-950">
              {currentBlkChallenge.hint}
            </div>
          )}
        </div>
      )}

      {/* Responsive Workspace Grid: On phone Stage sits on top so user watches movement easily */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Stage + Live Code (top on phone, right column on desktop) */}
        <div className="order-1 lg:order-3 lg:col-span-5 space-y-4">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-4 border border-white shadow-md space-y-3">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#0f1b4d]">
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-blue-600" />
                <span>Интерактивті сахна (6×6)</span>
              </span>
              <span className="text-slate-500 tabular-nums">
                Кристалл: {collectedList.length} / {activeStage.gems.length}
              </span>
            </div>

            <div className="relative mx-auto max-w-[270px] sm:max-w-[300px] aspect-square grid grid-cols-6 gap-1 sm:gap-1.5 bg-slate-900 p-2 sm:p-2.5 rounded-2xl border border-slate-700">
              {Array.from({ length: activeStage.gridSize * activeStage.gridSize }).map((_, cellIdx) => {
                const gx = cellIdx % activeStage.gridSize;
                const gy = Math.floor(cellIdx / activeStage.gridSize);
                const isWall = activeStage.walls.some(([wx, wy]) => wx === gx && wy === gy);
                const isGoal = activeStage.goal.x === gx && activeStage.goal.y === gy;
                const hasGem =
                  activeStage.gems.some(([cx, cy]) => cx === gx && cy === gy) &&
                  !collectedList.includes(`${gx},${gy}`);
                const isRobot = spriteX === gx && spriteY === gy;
                const rotDeg = spriteDir * 90;

                return (
                  <div
                    key={cellIdx}
                    className={`rounded-lg flex items-center justify-center relative text-xs font-bold ${
                      isWall
                        ? 'bg-rose-950 border border-rose-500/60'
                        : isGoal
                          ? 'bg-emerald-900/80 border border-emerald-400'
                          : 'bg-slate-800/90 border border-slate-700/70'
                    }`}
                  >
                    {isWall && <span className="text-[11px] text-rose-400">✕</span>}
                    {isGoal && !isRobot && (
                      <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-400 animate-pulse" />
                    )}
                    {hasGem && !isRobot && (
                      <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rotate-45 bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                    )}
                    {isRobot && (
                      <div
                        style={{ transform: `rotate(${rotDeg}deg)` }}
                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 text-white grid place-items-center shadow-md transition-transform duration-200 text-[11px] sm:text-xs"
                        title="Робот бағыты"
                      >
                        ➤
                      </div>
                    )}
                  </div>
                );
              })}

              {animStep?.message && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-white text-[#0f1b4d] text-xs font-extrabold px-3 py-1 rounded-full shadow-lg whitespace-nowrap">
                  {animStep.message}
                </div>
              )}
            </div>

            {blkStatus && (
              <div
                className={`rounded-2xl p-3 text-xs font-bold border ${
                  blkStatus.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {blkStatus.msg}
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-[#0f172a] border border-slate-700 p-4 text-slate-200">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-300 mb-1.5">
              <Code2 className="w-4 h-4" />
              <span>Компиляцияланған код</span>
            </div>
            <pre className="font-mono text-xs text-emerald-300 whitespace-pre-wrap leading-relaxed max-h-[120px] overflow-y-auto">
              {compiledPython}
            </pre>
          </div>
        </div>

        {/* Script Workspace */}
        <div className="order-2 lg:order-2 lg:col-span-4 bg-white/95 backdrop-blur-xl rounded-3xl p-4 border border-white shadow-md flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="text-sm font-extrabold text-[#0f1b4d]">Сценарий ({blocks.length})</div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  stopAnim();
                  setAnimStep(null);
                  setBlkStatus(null);
                  setBlocks(tab === 'puzzles' ? makeBlocks(currentBlkChallenge.starterBlocks) : []);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Қалпына</span>
              </button>
              <button
                type="button"
                onClick={runBlocksProgram}
                disabled={runningAnim}
                className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Іске қосу</span>
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-2 max-h-[340px] lg:max-h-[400px] overflow-y-auto pr-1">
            {blocks.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
                Блоктарды басып осында қосыңыз.
              </div>
            ) : (
              (() => {
                let depth = 0;
                return blocks.map((b, idx) => {
                  if (b.type === 'repeat_end') depth = Math.max(0, depth - 1);
                  const padLeft = Math.min(28, depth * 12);
                  if (b.type === 'repeat_start') depth += 1;
                  const isRunningThis = animStep?.blockUid === b.uid;

                  return (
                    <div
                      key={b.uid}
                      style={{ marginLeft: `${padLeft}px` }}
                      className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-2 text-xs font-bold shadow-2xs transition-all ${blockStyle(
                        b.type
                      )} ${isRunningThis ? 'ring-3 ring-cyan-300 scale-[1.01]' : ''}`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="truncate">{blockLabel(b.type)}</span>
                        {b.type === 'repeat_start' && (
                          <input
                            type="number"
                            min={1}
                            max={9}
                            value={b.value || 1}
                            onChange={(e) =>
                              updateBlockVal(idx, parseInt(e.target.value, 10) || 1)
                            }
                            className="w-11 px-1.5 py-0.5 rounded bg-white/95 text-[#0f1b4d] text-center font-extrabold"
                          />
                        )}
                        {b.type === 'say' && (
                          <input
                            type="text"
                            value={b.text || ''}
                            onChange={(e) => updateBlockText(idx, e.target.value)}
                            className="w-20 sm:w-24 px-1.5 py-0.5 rounded bg-white/95 text-[#0f1b4d] font-semibold"
                          />
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveBlock(idx, -1)}
                          className="p-1.5 rounded hover:bg-white/20 cursor-pointer"
                          aria-label="Жоғары жылжыту"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(idx, 1)}
                          className="p-1.5 rounded hover:bg-white/20 cursor-pointer"
                          aria-label="Төмен жылжыту"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(idx)}
                          className="p-1.5 rounded hover:bg-rose-500/50 cursor-pointer"
                          aria-label="Өшіру"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                });
              })()
            )}
          </div>
        </div>

        {/* Block Palette (2 columns on mobile phone for compact tap grid, 1 col on desktop) */}
        <div className="order-3 lg:order-1 lg:col-span-3 bg-white/95 backdrop-blur-xl rounded-3xl p-4 border border-white shadow-md space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Блоктар (+ қосу)
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
            {BLOCK_CATALOG.map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => addBlock(item)}
                className={`w-full px-3 py-2.5 rounded-xl border text-left text-xs font-extrabold shadow-xs hover:brightness-110 transition-all flex items-center justify-between gap-1.5 cursor-pointer ${blockStyle(
                  item.type
                )}`}
              >
                <span className="truncate lg:hidden">{item.shortLabel}</span>
                <span className="hidden lg:inline truncate">{item.label}</span>
                <Plus className="w-3.5 h-3.5 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
