import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bug,
  Code2,
  Gamepad2,
  Hand,
  Puzzle,
  Pyramid,
  Sparkles,
} from 'lucide-react';
import type { UserProgress, UserSession } from '../types/curriculum';
import { CodeDebugGame } from './CodeDebugGame';
import { Hand3DBuilderGame } from './Hand3DBuilderGame';
import { Hand3DStudioGame } from './Hand3DStudioGame';
import { PythonCompilerGame } from './PythonCompilerGame';
import { ScratchBlockGame } from './ScratchBlockGame';

type GameView = 'hub' | 'python' | 'hand3d' | 'builder' | 'scratch' | 'debug';

interface LessonGameMapping {
  lessons: string;
  moduleTitle: string;
  gameId: Exclude<GameView, 'hub'>;
  gameLabel: string;
  focus: string;
}

const LESSON_ALIGNMENT_MAP: LessonGameMapping[] = [
  {
    lessons: '1–5 сабақ',
    moduleTitle: 'Қауіпсіздік, ЖИ және цифрландыру',
    gameId: 'debug',
    gameLabel: 'Код жөндеу (Debug)',
    focus: 'Құпиясөз логикасы (2-сабақ), ЖИ орташа мәні (3-сабақ), eGov шарты (5-сабақ)',
  },
  {
    lessons: '6–11 сабақ',
    moduleTitle: 'Бұлтты технологиялар және медиа',
    gameId: 'python',
    gameLabel: 'Python Компилятор',
    focus: 'Кестелік деректер мен тізімдерді өңдеу (8-сабақ)',
  },
  {
    lessons: '12–18 сабақ',
    moduleTitle: '3D модельдеу, VR/AR және дизайн',
    gameId: 'builder',
    gameLabel: '3D Пирамида & Модель жинау',
    focus: 'Саусақпен 3D Пирамида, Арка, Мұнара және Робот құрастыру (12–14-сабақтар)',
  },
  {
    lessons: '19–24 сабақ',
    moduleTitle: 'Алгоритмдеу және қосымшалар',
    gameId: 'scratch',
    gameLabel: 'Scratch Блок Компилятор',
    focus: 'Визуалды циклдер (21-сабақ) және алгоритмдік рәсімдер (19-сабақ)',
  },
  {
    lessons: '25–30 сабақ',
    moduleTitle: 'IT Стартап және компьютерлік желілер',
    gameId: 'debug',
    gameLabel: 'Желілік Debug & Scratch',
    focus: 'Порттар сүзгісі (29-сабақ) және робот бағыттауы (28-сабақ)',
  },
];

interface GamesPageProps {
  user: UserSession;
  progress: UserProgress;
  onAward: (lessonIndex: number, key: string, xp: number) => void;
}

export function GamesPage({ user, progress, onAward }: GamesPageProps) {
  const [activeGame, setActiveGame] = useState<GameView>('hub');

  if (activeGame === 'python') {
    return (
      <div className="max-w-[1260px] mx-auto px-3 sm:px-6 py-5 sm:py-7 pb-20">
        <PythonCompilerGame
          progress={progress}
          canAward={user.role === 's'}
          onAward={(key, xp) => onAward(-1, key, xp)}
          onBack={() => setActiveGame('hub')}
        />
      </div>
    );
  }

  if (activeGame === 'hand3d') {
    return (
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-5 sm:py-7 pb-20">
        <Hand3DStudioGame
          progress={progress}
          canAward={user.role === 's'}
          onAward={(key, xp) => onAward(-1, key, xp)}
          onBack={() => setActiveGame('hub')}
        />
      </div>
    );
  }

  if (activeGame === 'scratch') {
    return (
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-5 sm:py-7 pb-20">
        <ScratchBlockGame
          progress={progress}
          canAward={user.role === 's'}
          onAward={(key, xp) => onAward(-1, key, xp)}
          onBack={() => setActiveGame('hub')}
        />
      </div>
    );
  }

  if (activeGame === 'debug') {
    return (
      <div className="max-w-[1260px] mx-auto px-3 sm:px-6 py-5 sm:py-7 pb-20">
        <CodeDebugGame
          progress={progress}
          canAward={user.role === 's'}
          onAward={(key, xp) => onAward(-1, key, xp)}
          onBack={() => setActiveGame('hub')}
        />
      </div>
    );
  }

  if (activeGame === 'builder') {
    return (
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-5 sm:py-7 pb-20">
        <Hand3DBuilderGame
          progress={progress}
          canAward={user.role === 's'}
          onAward={(key, xp) => onAward(-1, key, xp)}
          onBack={() => setActiveGame('hub')}
        />
      </div>
    );
  }

  const pySolved = ['py_m1', 'py_m2', 'py_m3', 'py_m4', 'py_m5', 'py_m6'].filter(
    (id) => !!progress.ans[`-1:${id}`]
  ).length;

  const hand3dSolved = ['hand3d_m1', 'hand3d_m2', 'hand3d_m3', 'hand3d_m4'].filter(
    (id) => !!progress.ans[`-1:${id}`]
  ).length;

  const builderSolved = [
    'b3d_pyramid',
    'b3d_tower',
    'b3d_arch',
    'b3d_robot',
    'b3d_sandbox',
  ].filter((id) => !!progress.ans[`-1:${id}`]).length;

  const scratchSolved = ['sc_blk1', 'sc_blk2', 'sc_blk3', 'sc_blk4'].filter(
    (id) => !!progress.ans[`-1:${id}`]
  ).length;

  const debugSolved = [
    'sc_dbg1',
    'sc_dbg2',
    'sc_dbg3',
    'sc_dbg4',
    'sc_dbg5',
    'sc_dbg6',
  ].filter((id) => !!progress.ans[`-1:${id}`]).length;

  return (
    <div className="max-w-[1220px] mx-auto px-3 sm:px-6 py-5 sm:py-8 pb-20 space-y-6 sm:space-y-8">
      {/* Hero Banner */}
      <section className="aurora-cosmic-card rounded-[24px] sm:rounded-[28px] p-5 sm:p-8 text-white border border-white/30 shadow-[0_24px_60px_-20px_rgba(37,99,235,0.45)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-cyan-200 mb-2">
            <Gamepad2 className="w-4 h-4 shrink-0" />
            <span>30 сабаққа сәйкес 5 бөлек ойын</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            Ойындар және интерактивті зертхана
          </h1>
          <p className="text-xs sm:text-base text-white/90 mt-2 leading-relaxed">
            Python кодтау, камерамен 3D модель мен бөлшектерді басқару, саусақпен 3D Пирамида
            жинау, Scratch визуалды блоктары және қате кодты жөндеу — әрқайсысы 30 сабақ
            бағдарламасына сай бөлек ойын ретінде қолжетімді.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveGame('hand3d')}
          className="w-full sm:w-auto px-5 py-3 rounded-full bg-white text-[#0f1b4d] font-extrabold text-sm shadow-lg hover:bg-cyan-50 inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Sparkles className="w-4 h-4 text-violet-600" />
          <span>3D Бөлшектерді ашу</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* 5 Separate Playable Games */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* Game #1: Python Compiler */}
        <article className="bg-white/95 backdrop-blur-xl rounded-[24px] sm:rounded-[26px] p-4 sm:p-5 border border-blue-100 shadow-[0_18px_40px_-24px_rgba(37,99,235,0.3)] flex flex-col">
          <div className="aspect-[16/9] rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#1d4ed8] p-4 text-white flex flex-col justify-between mb-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="font-mono text-cyan-300">main.py</span>
              <span className="text-emerald-300">8, 19–21 сабақтар</span>
            </div>
            <div className="font-mono text-xs sm:text-sm text-slate-200 leading-relaxed">
              <div>
                <span className="text-violet-300">def</span>{' '}
                <span className="text-cyan-300">hello</span>():
              </div>
              <div className="pl-4">
                <span className="text-emerald-300">print</span>(&quot;Сәлем, Python!&quot;)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white grid place-items-center shadow-sm shrink-0">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0f1b4d] leading-tight">
                1. Python Компилятор
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {pySolved} / 6 миссия · Еркін құмсалғыш
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
            Браузер ішінде Python кодын жазып тексеріңіз: шарттар, циклдер, тізімдер және
            функциялар бойынша 6 деңгейлі миссия.
          </p>

          <button
            type="button"
            onClick={() => setActiveGame('python')}
            className="mt-auto w-full py-3 px-5 rounded-xl aurora-cosmic-card text-white font-bold text-sm hover:brightness-110 shadow-md inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Ойнау</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </article>

        {/* Game #2: 3D Hand Gesture & Particle Lab */}
        <article className="bg-white/95 backdrop-blur-xl rounded-[24px] sm:rounded-[26px] p-4 sm:p-5 border border-violet-200/80 shadow-[0_18px_40px_-24px_rgba(124,58,237,0.3)] flex flex-col">
          <div className="aspect-[16/9] rounded-2xl bg-gradient-to-br from-[#060b21] via-[#2e1065] to-[#0e7490] p-4 text-white flex flex-col justify-between mb-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-cyan-300">✋ 0–5 Қимыл · 3D</span>
              <span className="text-emerald-300">3, 6, 12–14 сабақтар</span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div className="text-xs sm:text-sm font-bold text-slate-100 leading-snug">
                3,600 бөлшек → Робот,
                <br />
                Атом, Пирамида, Галактика
              </div>
              <Hand className="w-8 h-8 text-cyan-300 shrink-0" />
            </div>
          </div>

          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 text-white grid place-items-center shadow-sm shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0f1b4d] leading-tight">
                2. 3D Қолмен Басқару &amp; Бөлшектер
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {hand3dSolved} / 4 миссия · Камера + Түймелер
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
            Камера алдында 0–5 саусақ көрсетіп мыңдаған бөлшекті түрлендіріңіз немесе 3D
            модельдерді қолмен айналдырып бөлшектеңіз.
          </p>

          <button
            type="button"
            onClick={() => setActiveGame('hand3d')}
            className="mt-auto w-full py-3 px-5 rounded-xl aurora-cosmic-card text-white font-bold text-sm hover:brightness-110 shadow-md inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Ойнау</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </article>

        {/* Game #3: Standalone Scratch Block Compiler */}
        <article className="bg-white/95 backdrop-blur-xl rounded-[24px] sm:rounded-[26px] p-4 sm:p-5 border border-emerald-200/80 shadow-[0_18px_40px_-24px_rgba(16,185,129,0.28)] flex flex-col">
          <div className="aspect-[16/9] rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#0f766e] p-4 text-white flex flex-col justify-between mb-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-amber-300">Scratch Блоктар</span>
              <span className="text-emerald-300">19, 21, 28 сабақтар</span>
            </div>
            <div className="space-y-1.5 text-xs font-bold">
              <div className="inline-block px-2.5 py-1 rounded-lg bg-amber-500 text-white">
                Қайталау (4 рет)
              </div>
              <div className="ml-3 px-2.5 py-1 rounded-lg bg-blue-600 text-white w-fit">
                Алға 1 қадам жүру
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-emerald-600 text-white grid place-items-center shadow-sm shrink-0">
              <Puzzle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0f1b4d] leading-tight">
                3. Scratch Блок Компилятор
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {scratchSolved} / 4 тапсырма · Еркін сахна
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
            Блоктарды ретімен жинап, циклдерді баптаңыз және 6×6 интерактивті сахнада роботты
            мақсатқа жеткізіңіз.
          </p>

          <button
            type="button"
            onClick={() => setActiveGame('scratch')}
            className="mt-auto w-full py-3 px-5 rounded-xl aurora-cosmic-card text-white font-bold text-sm hover:brightness-110 shadow-md inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Ойнау</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </article>

        {/* Game #4: Standalone Code Debug Game */}
        <article className="bg-white/95 backdrop-blur-xl rounded-[24px] sm:rounded-[26px] p-4 sm:p-5 border border-rose-200/80 shadow-[0_18px_40px_-24px_rgba(244,63,94,0.24)] flex flex-col">
          <div className="aspect-[16/9] rounded-2xl bg-gradient-to-br from-[#1f122b] via-[#4c1d95] to-[#be123c] p-4 text-white flex flex-col justify-between mb-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="font-mono text-amber-300">debug_task.py</span>
              <span className="text-emerald-300">2, 3, 5, 12, 29 сабақ</span>
            </div>
            <div className="font-mono text-xs text-rose-200 leading-relaxed">
              <div>if len(pwd) &lt; 8:  # ❌ Қате!</div>
              <div className="text-emerald-300">if len(pwd) &gt;= 8: # ✔ Түзетілді</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-violet-600 text-white grid place-items-center shadow-sm shrink-0">
              <Bug className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0f1b4d] leading-tight">
                4. Кодтағы қатені жөндеу (Debug)
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {debugSolved} / 6 есеп · Код талдау
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
            Дайын код үзіндісіндегі логикалық немесе синтаксистік ақауды тауып түзетіңіз және
            тесттен өтіп XP алыңыз.
          </p>

          <button
            type="button"
            onClick={() => setActiveGame('debug')}
            className="mt-auto w-full py-3 px-5 rounded-xl aurora-cosmic-card text-white font-bold text-sm hover:brightness-110 shadow-md inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Ойнау</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </article>

        {/* Game #5: 3D Hand Pyramid & Model Builder */}
        <article className="bg-white/95 backdrop-blur-xl rounded-[24px] sm:rounded-[26px] p-4 sm:p-5 border border-amber-200/80 shadow-[0_18px_40px_-24px_rgba(245,158,11,0.28)] flex flex-col">
          <div className="aspect-[16/9] rounded-2xl bg-gradient-to-br from-[#070d26] via-[#1e3a8a] to-[#b45309] p-4 text-white flex flex-col justify-between mb-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-amber-300">🤏 Шымшу · 3D Құрастыру</span>
              <span className="text-emerald-300">3, 6, 12–14 сабақ</span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div className="text-xs sm:text-sm font-bold text-slate-100 leading-snug">
                3D Пирамида, Мұнара,
                <br />
                Арка, Робот және Еркін 3D
              </div>
              <Pyramid className="w-8 h-8 text-amber-300 shrink-0" />
            </div>
          </div>

          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white grid place-items-center shadow-sm shrink-0">
              <Pyramid className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0f1b4d] leading-tight">
                5. 3D Пирамида &amp; Модель жинау
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {builderSolved} / 5 модель · Қолмен жинау
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
            Саусақ қимылымен немесе сенсорлық түртумен 3D Пирамида, Мұнара, Робот және
            өзіңіздің еркін 3D моделіңізді блоктап жинаңыз.
          </p>

          <button
            type="button"
            onClick={() => setActiveGame('builder')}
            className="mt-auto w-full py-3 px-5 rounded-xl aurora-cosmic-card text-white font-bold text-sm hover:brightness-110 shadow-md inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Ойнау</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </article>
      </div>

      {/* 30-Lesson Curriculum Alignment Map */}
      <section className="bg-white/92 backdrop-blur-xl rounded-[24px] sm:rounded-[28px] p-4 sm:p-7 border border-white shadow-[0_18px_45px_-25px_rgba(37,99,235,0.28)] space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 grid place-items-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-xl font-extrabold text-[#0f1b4d]">
              Ойындардың 30 сабақпен сәйкестік картасы
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Модуль тақырыбына сәйкес ойынды бір рет басып ашыңыз
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {LESSON_ALIGNMENT_MAP.map((row) => (
            <button
              key={row.lessons}
              type="button"
              onClick={() => setActiveGame(row.gameId)}
              className="text-left rounded-2xl p-3.5 sm:p-4 bg-slate-50/95 hover:bg-blue-50/80 border border-slate-200/80 hover:border-blue-300 transition-all flex flex-col justify-between gap-2.5 cursor-pointer group"
            >
              <div>
                <div className="text-xs font-extrabold text-blue-700 tabular-nums">
                  {row.lessons}
                </div>
                <div className="text-sm font-extrabold text-[#0f1b4d] mt-1 leading-snug">
                  {row.moduleTitle}
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{row.focus}</p>
              </div>
              <div className="text-xs font-bold text-violet-700 inline-flex items-center gap-1">
                <span>{row.gameLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
