import { useMemo, useState } from 'react';
import { D, L, shuffle } from '../utils/storage';
import { launchConfetti } from '../utils/confetti';
import { VirtualLab, hasVirtualLab } from './VirtualLabs';

interface LabGamesProps {
  lessonIndex: number;
  onAward: (key: string, xp: number) => void;
  onGoTasks: () => void;
}

export function LabGames({ lessonIndex, onAward, onGoTasks }: LabGamesProps) {
  const lesson = L[lessonIndex];
  const T = D.TK[lessonIndex];

  const terms = useMemo(() => {
    const raw: [string, string][] = [
      lesson.tm.split('|') as [string, string],
      ...T.m,
    ];
    return raw.filter((x, idx, arr) => arr.findIndex((y) => y[0] === x[0]) === idx);
  }, [lessonIndex, lesson.tm, T.m]);

  // 1. Flashcards state
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});

  // 2. Pair matching state
  const pairSubset = useMemo(() => terms.slice(0, 6), [terms]);
  const leftCols = useMemo(
    () => shuffle(pairSubset.map((x, j) => ({ text: x[0], idx: j }))),
    [pairSubset]
  );
  const rightCols = useMemo(
    () => shuffle(pairSubset.map((x, j) => ({ text: x[1], idx: j }))),
    [pairSubset]
  );
  const [selectedPair, setSelectedPair] = useState<{ side: 'L' | 'R'; idx: number } | null>(null);
  const [matched, setMatched] = useState<Record<number, boolean>>({});
  const [badPair, setBadPair] = useState<{ L?: number; R?: number }>({});
  const [moves, setMoves] = useState(0);

  const matchedCount = Object.keys(matched).length;
  const allMatched = matchedCount === pairSubset.length && pairSubset.length > 0;

  const handlePairClick = (side: 'L' | 'R', idx: number) => {
    if (matched[idx]) return;
    if (!selectedPair) {
      setSelectedPair({ side, idx });
      return;
    }
    if (selectedPair.side === side) {
      setSelectedPair({ side, idx });
      return;
    }
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    if (selectedPair.idx === idx) {
      const nextMatched = { ...matched, [idx]: true };
      setMatched(nextMatched);
      setSelectedPair(null);
      if (Object.keys(nextMatched).length === pairSubset.length) {
        launchConfetti();
        onAward('pr', 20);
      }
    } else {
      const badObj =
        side === 'L' ? { L: idx, R: selectedPair.idx } : { L: selectedPair.idx, R: idx };
      setBadPair(badObj);
      setSelectedPair(null);
      window.setTimeout(() => setBadPair({}), 400);
    }
  };

  // 3. Blitz True/False state
  const blitzItems = T.f;
  const [blitzIdx, setBlitzIdx] = useState(0);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzStreak, setBlitzStreak] = useState(0);
  const [swipeDir, setSwipeDir] = useState<'y' | 'n' | null>(null);

  const handleBlitzAnswer = (ans: 0 | 1) => {
    if (swipeDir || blitzIdx >= blitzItems.length) return;
    const isOk = ans === blitzItems[blitzIdx][1];
    const nextScore = isOk ? blitzScore + 1 : blitzScore;
    setSwipeDir(isOk ? 'y' : 'n');
    setBlitzScore(nextScore);
    setBlitzStreak(isOk ? blitzStreak + 1 : 0);

    window.setTimeout(() => {
      setSwipeDir(null);
      const next = blitzIdx + 1;
      setBlitzIdx(next);
      if (next >= blitzItems.length && nextScore === blitzItems.length) {
        launchConfetti();
        onAward('sw', 20);
      }
    }, 420);
  };

  return (
    <div className="space-y-6">
      {hasVirtualLab(lessonIndex) && (
        <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-[0_14px_34px_-22px_rgba(37,99,235,0.28)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-blue-900">
              🧪 Виртуалды зертхана
            </h3>
            <span className="text-xs font-semibold text-slate-500">өзіңіз байқап көріңіз</span>
          </div>
          <VirtualLab lessonIndex={lessonIndex} onInteract={() => onAward('lb', 10)} />
        </div>
      )}

      {/* Flashcards */}
      <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-[0_14px_34px_-22px_rgba(37,99,235,0.28)]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-blue-900">
            🃏 Флеш-карталар
          </h3>
          <span className="text-xs font-semibold text-slate-500">басып аударыңыз</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {terms.map(([term, def], idx) => {
            const isFlipped = !!flipped[idx];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setFlipped((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                className="perspective-800 h-32 w-full text-left cursor-pointer"
              >
                <div
                  className={`relative w-full h-full transition-transform duration-500 preserve-3d ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  <div className="absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-white border-2 border-blue-200 p-4 grid place-items-center text-center font-bold text-base text-blue-800">
                    {term}
                  </div>
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-gradient-to-br from-cyan-50 to-sky-100 border-2 border-cyan-300 p-4 grid place-items-center text-center text-xs sm:text-sm font-semibold text-[#0f1b4d]">
                    {def}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pair matching */}
      <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-[0_14px_34px_-22px_rgba(37,99,235,0.28)]">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-blue-900 mb-4">
          🔗 Жұп табу ойыны
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-2">
            {leftCols.map((item) => {
              const isDone = !!matched[item.idx];
              const isSel = selectedPair?.side === 'L' && selectedPair.idx === item.idx;
              const isBad = badPair.L === item.idx;
              return (
                <button
                  key={item.idx}
                  type="button"
                  disabled={isDone}
                  onClick={() => handlePairClick('L', item.idx)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer ${
                    isDone
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 opacity-60 cursor-default'
                      : isBad
                        ? 'border-rose-500 bg-rose-50 animate-shake'
                        : isSel
                          ? 'border-blue-600 bg-blue-50 scale-[1.01]'
                          : 'border-slate-200 bg-white hover:border-blue-400'
                  }`}
                >
                  {item.text}
                </button>
              );
            })}
          </div>
          <div className="space-y-2">
            {rightCols.map((item) => {
              const isDone = !!matched[item.idx];
              const isSel = selectedPair?.side === 'R' && selectedPair.idx === item.idx;
              const isBad = badPair.R === item.idx;
              return (
                <button
                  key={item.idx}
                  type="button"
                  disabled={isDone}
                  onClick={() => handlePairClick('R', item.idx)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border-2 text-sm font-medium transition-all cursor-pointer ${
                    isDone
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 opacity-60 cursor-default'
                      : isBad
                        ? 'border-rose-500 bg-rose-50 animate-shake'
                        : isSel
                          ? 'border-blue-600 bg-blue-50 scale-[1.01]'
                          : 'border-slate-200 bg-white hover:border-blue-400'
                  }`}
                >
                  {item.text}
                </button>
              );
            })}
          </div>
        </div>
        <p className="text-sm font-semibold text-slate-600 mt-3">
          {allMatched ? `🎉 ${moves} қадамда тамаша!` : 'Термин мен анықтаманы жұптаңыз'}
        </p>
      </div>

      {/* Blitz swipe */}
      <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-[0_14px_34px_-22px_rgba(37,99,235,0.28)]">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-blue-900 mb-4">
          ⚡ Дұрыс/Бұрыс блиц
        </h3>
        {blitzIdx >= blitzItems.length ? (
          <div className="text-center py-6 space-y-4">
            <div className="text-2xl font-extrabold text-[#0f1b4d] tabular-nums">
              {blitzScore} / {blitzItems.length} дұрыс 🔥
            </div>
            <button
              type="button"
              onClick={() => {
                setBlitzIdx(0);
                setBlitzScore(0);
                setBlitzStreak(0);
              }}
              className="px-5 py-2.5 rounded-full border border-blue-200 text-sm font-bold text-blue-700 hover:bg-blue-50 cursor-pointer"
            >
              Қайта ойнау
            </button>
          </div>
        ) : (
          <div>
            <div className="flex justify-between text-sm font-extrabold text-[#0f1b4d] mb-2 tabular-nums">
              <span>
                {blitzIdx + 1} / {blitzItems.length}
              </span>
              <span>🔥 ×{blitzStreak}</span>
            </div>
            <div
              className={`min-h-[120px] grid place-items-center text-center p-6 rounded-2xl border-2 font-bold text-lg text-[#0f1b4d] transition-all duration-300 ${
                swipeDir === 'y'
                  ? 'translate-x-16 rotate-3 opacity-0 bg-emerald-100 border-emerald-400'
                  : swipeDir === 'n'
                    ? '-translate-x-16 -rotate-3 opacity-0 bg-rose-100 border-rose-400'
                    : 'bg-gradient-to-br from-white to-blue-50 border-blue-200'
              }`}
            >
              {blitzItems[blitzIdx][0]}
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <button
                type="button"
                onClick={() => handleBlitzAnswer(0)}
                className="py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 text-white font-bold text-sm hover:brightness-110 cursor-pointer"
              >
                ✖ Бұрыс
              </button>
              <button
                type="button"
                onClick={() => handleBlitzAnswer(1)}
                className="py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm hover:brightness-110 cursor-pointer"
              >
                ✔ Дұрыс
              </button>
            </div>
          </div>
        )}
      </div>

      <div>
        <button
          type="button"
          onClick={onGoTasks}
          className="px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm shadow-md hover:brightness-110 cursor-pointer"
        >
          Тапсырмаларға өту →
        </button>
      </div>
    </div>
  );
}
