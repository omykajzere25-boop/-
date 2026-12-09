import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Flame,
  FlaskConical,
  LayoutGrid,
  Layers,
  Link2,
  RotateCcw,
  Shuffle,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import { D, L, lessonNum, shuffle } from '../utils/storage';
import { launchConfetti } from '../utils/confetti';
import type { UserProgress } from '../types/curriculum';
import { SpeakButton } from './AudioTheoryPlayer';
import { VirtualLab, hasVirtualLab } from './VirtualLabs';

type LabArenaMode = 'lab' | 'cards' | 'match' | 'blitz';
type CardStatus = 'mastered' | 'review';

interface LabGamesProps {
  lessonIndex: number;
  progress?: UserProgress;
  onAward: (key: string, xp: number) => void;
  onGoTasks: () => void;
}

const MATCH_ACCENTS = [
  'bg-violet-50 border-violet-300 text-violet-900',
  'bg-cyan-50 border-cyan-300 text-cyan-900',
  'bg-emerald-50 border-emerald-300 text-emerald-900',
  'bg-indigo-50 border-indigo-300 text-indigo-900',
  'bg-sky-50 border-sky-300 text-sky-900',
  'bg-teal-50 border-teal-300 text-teal-900',
];

export function LabGames({ lessonIndex, progress, onAward, onGoTasks }: LabGamesProps) {
  const lesson = L[lessonIndex];
  const T = D.TK[lessonIndex];
  const hasLab = hasVirtualLab(lessonIndex);

  const [activeMode, setActiveMode] = useState<LabArenaMode>(hasLab ? 'lab' : 'cards');

  const terms = useMemo(() => {
    const raw: [string, string][] = [
      lesson.tm.split('|') as [string, string],
      ...T.m,
    ];
    return raw.filter((x, idx, arr) => arr.findIndex((y) => y[0] === x[0]) === idx);
  }, [lesson.tm, T.m]);

  const labDone = !!progress?.ans[`${lessonIndex}:lb`];
  const pairDone = !!progress?.ans[`${lessonIndex}:pr`];
  const blitzDone = !!progress?.ans[`${lessonIndex}:sw`];

  // ==================== 1. FLASHCARDS STATE ====================
  const [cardView, setCardView] = useState<'deck' | 'grid'>('deck');
  const [deckOrder, setDeckOrder] = useState<number[]>(() => terms.map((_, i) => i));
  const [deckCursor, setDeckCursor] = useState(0);
  const [deckFlipped, setDeckFlipped] = useState(false);
  const [gridFlipped, setGridFlipped] = useState<Record<number, boolean>>({});
  const [cardStatus, setCardStatus] = useState<Record<number, CardStatus>>({});

  const safeCursor = Math.min(deckCursor, Math.max(0, deckOrder.length - 1));
  const currentTermIdx = deckOrder[safeCursor] ?? 0;
  const activeCard = terms[currentTermIdx] || terms[0];
  const masteredCount = Object.values(cardStatus).filter((v) => v === 'mastered').length;
  const reviewCount = Object.values(cardStatus).filter((v) => v === 'review').length;
  const cardProgressPct =
    terms.length > 0 ? Math.round((masteredCount / terms.length) * 100) : 0;

  const handleShuffleDeck = () => {
    setDeckOrder(shuffle(terms.map((_, i) => i)));
    setDeckCursor(0);
    setDeckFlipped(false);
  };

  const handleStepDeck = useCallback(
    (delta: number) => {
      setDeckFlipped(false);
      setDeckCursor((prev) => {
        const next = prev + delta;
        if (next < 0) return deckOrder.length - 1;
        if (next >= deckOrder.length) return 0;
        return next;
      });
    },
    [deckOrder.length]
  );

  const handleMarkCard = (status: CardStatus) => {
    setCardStatus((prev) => ({ ...prev, [currentTermIdx]: status }));
    if (safeCursor < deckOrder.length - 1) {
      window.setTimeout(() => {
        setDeckFlipped(false);
        setDeckCursor((c) => Math.min(deckOrder.length - 1, c + 1));
      }, 180);
    }
  };

  // ==================== 2. PAIR MATCHING STATE ====================
  const pairSubset = useMemo(() => terms.slice(0, 6), [terms]);
  const [pairSeed, setPairSeed] = useState(0);

  const leftCols = useMemo(
    () => shuffle(pairSubset.map((x, j) => ({ text: x[0], idx: j }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pairSubset, pairSeed]
  );
  const rightCols = useMemo(
    () => shuffle(pairSubset.map((x, j) => ({ text: x[1], idx: j }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pairSubset, pairSeed]
  );

  const [selectedPair, setSelectedPair] = useState<{ side: 'L' | 'R'; idx: number } | null>(null);
  const [matched, setMatched] = useState<Record<number, number>>({});
  const [matchOrder, setMatchOrder] = useState(1);
  const [badPair, setBadPair] = useState<{ L?: number; R?: number }>({});
  const [moves, setMoves] = useState(0);
  const [pairMistakes, setPairMistakes] = useState(0);

  const matchedCount = Object.keys(matched).length;
  const allMatched = matchedCount === pairSubset.length && pairSubset.length > 0;
  const pairAccuracy =
    moves > 0 ? Math.max(0, Math.round(((moves - pairMistakes) / moves) * 100)) : 100;

  const handleResetPairs = () => {
    setPairSeed((s) => s + 1);
    setSelectedPair(null);
    setMatched({});
    setMatchOrder(1);
    setBadPair({});
    setMoves(0);
    setPairMistakes(0);
  };

  const handlePairClick = (side: 'L' | 'R', idx: number) => {
    if (matched[idx] !== undefined) return;
    if (!selectedPair) {
      setSelectedPair({ side, idx });
      return;
    }
    if (selectedPair.side === side) {
      setSelectedPair(selectedPair.idx === idx ? null : { side, idx });
      return;
    }
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    if (selectedPair.idx === idx) {
      const nextMatched = { ...matched, [idx]: matchOrder };
      setMatched(nextMatched);
      setMatchOrder((o) => o + 1);
      setSelectedPair(null);
      if (Object.keys(nextMatched).length === pairSubset.length) {
        launchConfetti();
        onAward('pr', 20);
      }
    } else {
      const badObj =
        side === 'L' ? { L: idx, R: selectedPair.idx } : { L: selectedPair.idx, R: idx };
      setBadPair(badObj);
      setPairMistakes((m) => m + 1);
      setSelectedPair(null);
      window.setTimeout(() => setBadPair({}), 420);
    }
  };

  // ==================== 3. BLITZ TRUE/FALSE STATE ====================
  const blitzItems = T.f;
  const [blitzIdx, setBlitzIdx] = useState(0);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzStreak, setBlitzStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [blitzFeedback, setBlitzFeedback] = useState<{
    picked: 0 | 1;
    isOk: boolean;
  } | null>(null);
  const [blitzHistory, setBlitzHistory] = useState<
    { statement: string; expected: 0 | 1; picked: 0 | 1; isOk: boolean }[]
  >([]);

  const handleResetBlitz = () => {
    setBlitzIdx(0);
    setBlitzScore(0);
    setBlitzStreak(0);
    setBestStreak(0);
    setBlitzFeedback(null);
    setBlitzHistory([]);
  };

  const handleBlitzAnswer = useCallback(
    (ans: 0 | 1) => {
      if (blitzFeedback || blitzIdx >= blitzItems.length) return;
      const [statement, rawExpected] = blitzItems[blitzIdx];
      const expected = (rawExpected === 1 ? 1 : 0) as 0 | 1;
      const isOk = ans === expected;
      const nextScore = isOk ? blitzScore + 1 : blitzScore;
      const nextStreak = isOk ? blitzStreak + 1 : 0;

      setBlitzFeedback({ picked: ans, isOk });
      setBlitzScore(nextScore);
      setBlitzStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));
      setBlitzHistory((prev) => [...prev, { statement, expected, picked: ans, isOk }]);

      window.setTimeout(() => {
        setBlitzFeedback(null);
        const next = blitzIdx + 1;
        setBlitzIdx(next);
        if (next >= blitzItems.length && nextScore === blitzItems.length) {
          launchConfetti();
          onAward('sw', 20);
        }
      }, 650);
    },
    [blitzFeedback, blitzIdx, blitzItems, blitzScore, blitzStreak, onAward]
  );

  // Keyboard shortcuts for active card & blitz modes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (activeMode === 'blitz' && blitzIdx < blitzItems.length) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleBlitzAnswer(0);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleBlitzAnswer(1);
        }
      } else if (activeMode === 'cards' && cardView === 'deck') {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleStepDeck(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleStepDeck(1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeMode, blitzIdx, blitzItems.length, cardView, handleBlitzAnswer, handleStepDeck]);

  const arenaTabs: {
    id: LabArenaMode;
    label: string;
    icon: typeof FlaskConical;
    done: boolean;
    xp?: string;
  }[] = [
    ...(hasLab
      ? [
          {
            id: 'lab' as const,
            label: 'Виртуалды зертхана',
            icon: FlaskConical,
            done: labDone,
            xp: '+10 XP',
          },
        ]
      : []),
    {
      id: 'cards',
      label: 'Флеш-карталар',
      icon: Layers,
      done: masteredCount === terms.length && terms.length > 0,
    },
    {
      id: 'match',
      label: 'Жұп табу',
      icon: Link2,
      done: allMatched || pairDone,
      xp: '+20 XP',
    },
    {
      id: 'blitz',
      label: 'Блиц-тексеріс',
      icon: Zap,
      done: (blitzIdx >= blitzItems.length && blitzScore === blitzItems.length) || blitzDone,
      xp: '+20 XP',
    },
  ];

  const earnedModesCount =
    (hasLab ? (labDone ? 1 : 0) : 0) +
    (allMatched || pairDone ? 1 : 0) +
    ((blitzIdx >= blitzItems.length && blitzScore === blitzItems.length) || blitzDone ? 1 : 0);
  const totalXpModes = hasLab ? 3 : 2;

  return (
    <div className="space-y-5">
      {/* Cosmic Arena Header + Mode Switcher */}
      <section className="aurora-cosmic-card relative overflow-hidden rounded-[26px] p-5 sm:p-6 text-white shadow-[0_24px_56px_-20px_rgba(37,99,235,0.48)] border border-white/30">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 w-52 h-52 rounded-full bg-white/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-12 -bottom-16 w-44 h-44 rounded-full bg-cyan-300/20 blur-2xl"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-200 mb-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Зертхана және жаттығу аренасы · {lessonNum(lessonIndex)}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              {lesson.t.split('.')[0]}
            </h2>
            <p className="text-xs sm:text-sm text-white/85 mt-1 tabular-nums">
              Терминдер: {terms.length} · Жұп табу: {matchedCount}/{pairSubset.length} · Блиц:{' '}
              {blitzItems.length} сұрақ · XP кезеңдері: {earnedModesCount}/{totalXpModes}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onGoTasks}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white/15 border border-white/25 hover:bg-white/25 text-xs sm:text-sm font-bold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer"
            >
              <span>Тапсырмалар</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        {/* Sleek Segmented Switcher */}
        <div className="relative z-10 mt-5 rounded-2xl bg-slate-950/35 border border-white/20 backdrop-blur-md p-1.5 flex gap-1.5 overflow-x-auto">
          {arenaTabs.map((t) => {
            const Icon = t.icon;
            const selected = activeMode === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveMode(t.id)}
                className={`min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  selected
                    ? 'bg-white text-[#0f1b4d] shadow-md'
                    : 'text-white/85 hover:bg-white/15 hover:text-white'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    selected ? 'text-blue-700' : 'text-cyan-200'
                  }`}
                />
                <span>{t.label}</span>
                {t.done ? (
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      selected ? 'text-emerald-600' : 'text-emerald-300'
                    }`}
                  />
                ) : (
                  t.xp && (
                    <span
                      className={`font-mono text-[11px] font-bold tabular-nums ${
                        selected ? 'text-violet-700' : 'text-cyan-200/90'
                      }`}
                    >
                      {t.xp}
                    </span>
                  )
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== MODE 1: VIRTUAL LAB ==================== */}
      {activeMode === 'lab' && hasLab && (
        <section className="rounded-[26px] bg-white/92 backdrop-blur-xl border border-white shadow-[0_22px_50px_-24px_rgba(37,99,235,0.34)] overflow-hidden">
          <div className="bg-gradient-to-r from-[#170c47] via-[#24156e] to-[#16348c] px-5 sm:px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 grid place-items-center shrink-0">
                <FlaskConical className="w-5 h-5 text-cyan-200" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                  Интерактивті модельдеу
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-white truncate">
                  {lesson.t}
                </h3>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 text-xs font-bold tabular-nums shrink-0">
              {labDone ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-200">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Тәжірибе орындалды (+10 XP)</span>
                </span>
              ) : (
                <span className="text-white/85">Параметрлерді өзгертіп байқаңыз · +10 XP</span>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-6">
            <VirtualLab lessonIndex={lessonIndex} onInteract={() => onAward('lb', 10)} />
          </div>

          <div className="px-5 sm:px-6 py-4 bg-slate-50/90 border-t border-blue-100/80 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-medium text-slate-600">
              Зертханалық тәжірибеден кейін терминдерді бекітіңіз
            </span>
            <button
              type="button"
              onClick={() => setActiveMode('cards')}
              className="min-h-[42px] px-4 py-2 rounded-xl aurora-cosmic-card text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 hover:brightness-110 transition-all cursor-pointer"
            >
              <span>Флеш-карталарға өту</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </section>
      )}

      {/* ==================== MODE 2: 3D FLASHCARDS ==================== */}
      {activeMode === 'cards' && (
        <section className="rounded-[26px] p-5 sm:p-6 bg-white/92 backdrop-blur-xl border border-white shadow-[0_22px_50px_-24px_rgba(37,99,235,0.34)] space-y-5">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 text-white grid place-items-center shadow-md shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0f1b4d]">
                  Интерактивті флеш-карталар
                </h3>
                <p className="text-xs font-medium text-slate-500 tabular-nums">
                  Меңгерілді: {masteredCount} / {terms.length} · Қайталау: {reviewCount}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/80 gap-1">
                <button
                  type="button"
                  onClick={() => setCardView('deck')}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    cardView === 'deck'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-[#0f1b4d]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Фокус</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCardView('grid')}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    cardView === 'grid'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-[#0f1b4d]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Тор</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleShuffleDeck}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200/80 text-xs font-bold text-blue-800 hover:bg-blue-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 shrink-0" />
                <span>Араластыру</span>
              </button>
            </div>
          </div>

          {/* Mastery Progress Line */}
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-600 to-violet-600 transition-all duration-500"
              style={{ width: `${Math.max(4, cardProgressPct)}%` }}
            />
          </div>

          {cardView === 'deck' && activeCard ? (
            <div className="space-y-4">
              {/* Interactive 3D Study Card */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setDeckFlipped((v) => !v)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setDeckFlipped((v) => !v);
                  }
                }}
                aria-label="Флеш-картаны аудару"
                className="perspective-800 h-[250px] sm:h-[265px] w-full cursor-pointer select-none focus-visible:outline-none"
              >
                <div
                  className={`relative w-full h-full transition-transform duration-500 preserve-3d ${
                    deckFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front: Cosmic Card */}
                  <div className="absolute inset-0 backface-hidden aurora-cosmic-card rounded-[24px] p-5 sm:p-7 text-white border border-white/30 shadow-[0_22px_48px_-20px_rgba(37,99,235,0.52)] flex flex-col justify-between overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -bottom-14 w-48 h-48 rounded-full bg-cyan-300/20 blur-2xl"
                    />
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold tracking-wider uppercase text-cyan-200 tabular-nums">
                        Термин {String(safeCursor + 1).padStart(2, '0')} /{' '}
                        {String(deckOrder.length).padStart(2, '0')}
                      </span>
                      <div className="flex items-center gap-2">
                        {cardStatus[currentTermIdx] && (
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                              cardStatus[currentTermIdx] === 'mastered'
                                ? 'bg-emerald-400/25 text-emerald-100 border border-emerald-300/40'
                                : 'bg-amber-400/25 text-amber-100 border border-amber-300/40'
                            }`}
                          >
                            {cardStatus[currentTermIdx] === 'mastered'
                              ? 'Меңгерілді'
                              : 'Қайталау'}
                          </span>
                        )}
                        <SpeakButton
                          id={`lab-card-${lessonIndex}-${currentTermIdx}`}
                          label={activeCard[0]}
                          text={`${activeCard[0]}. ${activeCard[1]}`}
                          variant="term"
                          stopPropagation
                        />
                      </div>
                    </div>

                    <div className="relative z-10 text-center px-2">
                      <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                        {activeCard[0]}
                      </div>
                    </div>

                    <div className="relative z-10 flex items-center justify-center text-xs font-semibold text-white/80">
                      Анықтамасын көру үшін картаны басыңыз
                    </div>
                  </div>

                  {/* Back: Luminous Sky Glass */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-[24px] bg-gradient-to-br from-[#f6faff] via-white to-[#eef2ff] border-2 border-blue-200/90 p-5 sm:p-7 shadow-[0_20px_44px_-22px_rgba(37,99,235,0.32)] flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold uppercase tracking-wider text-violet-700">
                        {activeCard[0]} · Анықтама
                      </span>
                      <SpeakButton
                        id={`lab-card-back-${lessonIndex}-${currentTermIdx}`}
                        label={activeCard[0]}
                        text={activeCard[1]}
                        variant="term"
                        stopPropagation
                      />
                    </div>

                    <div className="text-center px-2 sm:px-6">
                      <p className="text-base sm:text-lg font-bold text-[#0f1b4d] leading-relaxed">
                        {activeCard[1]}
                      </p>
                    </div>

                    <div className="flex items-center justify-center text-xs font-semibold text-slate-500">
                      Терминге қайту үшін басыңыз
                    </div>
                  </div>
                </div>
              </div>

              {/* Deck Navigation & Self-Rating Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStepDeck(-1)}
                    aria-label="Алдыңғы термин"
                    className="min-w-[44px] min-h-[44px] px-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-[#0f1b4d] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeckFlipped((v) => !v)}
                    className="min-h-[44px] px-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-xs sm:text-sm font-bold text-[#0f1b4d] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    {deckFlipped ? 'Терминге қайту' : 'Анықтаманы ашу'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepDeck(1)}
                    aria-label="Келесі термин"
                    className="min-w-[44px] min-h-[44px] px-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-[#0f1b4d] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMarkCard('review')}
                    className="min-h-[44px] px-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    Қайталау керек
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMarkCard('mastered')}
                    className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm hover:brightness-110 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Меңгердім</span>
                  </button>
                </div>
              </div>

              {/* Mini Index Strip */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {deckOrder.map((tIdx, pos) => {
                  const st = cardStatus[tIdx];
                  const isCurrent = pos === safeCursor;
                  return (
                    <button
                      key={tIdx}
                      type="button"
                      onClick={() => {
                        setDeckCursor(pos);
                        setDeckFlipped(false);
                      }}
                      className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer tabular-nums ${
                        isCurrent
                          ? 'aurora-cosmic-card text-white shadow-xs'
                          : st === 'mastered'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : st === 'review'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      {String(pos + 1).padStart(2, '0')} · {terms[tIdx]?.[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Grid View */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {terms.map(([term, def], idx) => {
                const isFlipped = !!gridFlipped[idx];
                return (
                  <div
                    key={idx}
                    role="button"
                    tabIndex={0}
                    onClick={() => setGridFlipped((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setGridFlipped((prev) => ({ ...prev, [idx]: !prev[idx] }));
                      }
                    }}
                    className="perspective-800 h-44 w-full text-left cursor-pointer focus-visible:outline-none"
                  >
                    <div
                      className={`relative w-full h-full transition-transform duration-500 preserve-3d ${
                        isFlipped ? 'rotate-y-180' : ''
                      }`}
                    >
                      <div className="absolute inset-0 backface-hidden aurora-cosmic-card rounded-2xl p-4 text-white border border-white/25 shadow-md flex flex-col justify-between">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold text-cyan-200 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <SpeakButton
                            id={`lab-grid-${lessonIndex}-${idx}`}
                            label={term}
                            text={`${term}. ${def}`}
                            variant="term"
                            stopPropagation
                          />
                        </div>
                        <div className="text-center font-extrabold text-base sm:text-lg leading-snug">
                          {term}
                        </div>
                        <div className="text-center text-[11px] text-white/75 font-medium">
                          Аудару үшін басыңыз
                        </div>
                      </div>
                      <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-gradient-to-br from-white via-sky-50 to-violet-50 border-2 border-blue-200 p-4 flex flex-col justify-between">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold text-violet-700 truncate">
                            {term}
                          </span>
                          <SpeakButton
                            id={`lab-grid-back-${lessonIndex}-${idx}`}
                            label={term}
                            text={def}
                            variant="term"
                            stopPropagation
                          />
                        </div>
                        <div className="text-center text-xs sm:text-sm font-semibold text-[#0f1b4d] leading-snug">
                          {def}
                        </div>
                        <div className="text-center text-[11px] text-slate-400 font-medium">
                          Терминге қайту
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-4 border-t border-blue-100/80 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-medium text-slate-600">
              Терминдерді жаттап болсаңыз, жұп табу ойынына өтіңіз
            </span>
            <button
              type="button"
              onClick={() => setActiveMode('match')}
              className="min-h-[42px] px-4 py-2 rounded-xl aurora-cosmic-card text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 hover:brightness-110 transition-all cursor-pointer"
            >
              <span>Жұп табу ойынына өту</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </section>
      )}

      {/* ==================== MODE 3: PAIR MATCHING ==================== */}
      {activeMode === 'match' && (
        <section className="rounded-[26px] p-5 sm:p-6 bg-white/92 backdrop-blur-xl border border-white shadow-[0_22px_50px_-24px_rgba(37,99,235,0.34)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white grid place-items-center shadow-md shrink-0">
                <Link2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0f1b4d]">Жұп табу ойыны</h3>
                <p className="text-xs font-medium text-slate-500 tabular-nums">
                  Табылды: {matchedCount} / {pairSubset.length} · Қадам: {moves} · Дәлдік:{' '}
                  {pairAccuracy}%
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetPairs}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200/80 text-xs font-bold text-blue-800 hover:bg-blue-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Қайта араластыру</span>
            </button>
          </div>

          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-600 to-emerald-500 transition-all duration-500"
              style={{
                width: `${pairSubset.length > 0 ? Math.max(4, Math.round((matchedCount / pairSubset.length) * 100)) : 0}%`,
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Column: Terms */}
            <div className="space-y-2.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                Терминдер
              </div>
              {leftCols.map((item, pos) => {
                const pairRank = matched[item.idx];
                const isDone = pairRank !== undefined;
                const isSel = selectedPair?.side === 'L' && selectedPair.idx === item.idx;
                const isBad = badPair.L === item.idx;
                const accent = isDone ? MATCH_ACCENTS[(pairRank - 1) % MATCH_ACCENTS.length] : '';

                return (
                  <button
                    key={`${pairSeed}-L-${item.idx}`}
                    type="button"
                    disabled={isDone}
                    onClick={() => handlePairClick('L', item.idx)}
                    className={`w-full min-h-[54px] text-left px-3.5 py-3 rounded-2xl border-2 text-sm font-bold flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      isDone
                        ? `${accent} opacity-85 cursor-default`
                        : isBad
                          ? 'border-rose-500 bg-rose-50 text-rose-900 animate-shake'
                          : isSel
                            ? 'aurora-cosmic-card border-transparent text-white shadow-md scale-[1.01]'
                            : 'border-slate-200/90 bg-slate-50/70 text-[#0f1b4d] hover:border-blue-400 hover:bg-white'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg font-mono text-xs font-extrabold grid place-items-center shrink-0 tabular-nums ${
                          isSel
                            ? 'bg-white/20 text-white'
                            : isDone
                              ? 'bg-white/80 text-emerald-700'
                              : 'bg-white border border-slate-200 text-blue-700'
                        }`}
                      >
                        {isDone ? `#${pairRank}` : String(pos + 1).padStart(2, '0')}
                      </span>
                      <span className="leading-snug">{item.text}</span>
                    </span>
                    {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Right Column: Definitions */}
            <div className="space-y-2.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                Анықтамалар
              </div>
              {rightCols.map((item, pos) => {
                const pairRank = matched[item.idx];
                const isDone = pairRank !== undefined;
                const isSel = selectedPair?.side === 'R' && selectedPair.idx === item.idx;
                const isBad = badPair.R === item.idx;
                const accent = isDone ? MATCH_ACCENTS[(pairRank - 1) % MATCH_ACCENTS.length] : '';
                const letter = String.fromCharCode(65 + pos);

                return (
                  <button
                    key={`${pairSeed}-R-${item.idx}`}
                    type="button"
                    disabled={isDone}
                    onClick={() => handlePairClick('R', item.idx)}
                    className={`w-full min-h-[54px] text-left px-3.5 py-3 rounded-2xl border-2 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      isDone
                        ? `${accent} opacity-85 cursor-default`
                        : isBad
                          ? 'border-rose-500 bg-rose-50 text-rose-900 animate-shake'
                          : isSel
                            ? 'aurora-cosmic-card border-transparent text-white shadow-md scale-[1.01]'
                            : 'border-slate-200/90 bg-slate-50/70 text-slate-700 hover:border-blue-400 hover:bg-white'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg font-mono text-xs font-extrabold grid place-items-center shrink-0 tabular-nums ${
                          isSel
                            ? 'bg-white/20 text-white'
                            : isDone
                              ? 'bg-white/80 text-emerald-700'
                              : 'bg-white border border-slate-200 text-violet-700'
                        }`}
                      >
                        {isDone ? `#${pairRank}` : letter}
                      </span>
                      <span className="leading-snug">{item.text}</span>
                    </span>
                    {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {allMatched ? (
            <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-[#170c47] via-[#24156e] to-[#16348c] text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-400/20 border border-emerald-300/40 grid place-items-center shrink-0">
                  <Award className="w-5 h-5 text-emerald-200" />
                </div>
                <div>
                  <div className="text-sm sm:text-base font-extrabold">
                    Барлық жұптар сәтті табылды!
                  </div>
                  <div className="text-xs text-cyan-200 tabular-nums">
                    {moves} қадам · Дәлдік {pairAccuracy}% · +20 XP есептелді
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetPairs}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/15 border border-white/25 hover:bg-white/25 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Қайта ойнау
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMode('blitz')}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-white text-[#0f1b4d] hover:bg-cyan-50 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Блицке өту</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              Сол жақтан терминді, оң жақтан сәйкес анықтаманы таңдап жұптаңыз.
            </p>
          )}
        </section>
      )}

      {/* ==================== MODE 4: BLITZ TRUE/FALSE ==================== */}
      {activeMode === 'blitz' && (
        <section className="rounded-[26px] p-5 sm:p-6 bg-white/92 backdrop-blur-xl border border-white shadow-[0_22px_50px_-24px_rgba(37,99,235,0.34)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-rose-500 text-white grid place-items-center shadow-md shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0f1b4d]">Дұрыс / Бұрыс блиц</h3>
                <p className="text-xs font-medium text-slate-500 tabular-nums">
                  Жылдам тексеріс · Пернетақта: ← Бұрыс / → Дұрыс
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-extrabold tabular-nums">
              <span className="inline-flex items-center gap-1 text-amber-600">
                <Flame className="w-4 h-4" />
                <span>Серия ×{blitzStreak}</span>
              </span>
              <span className="text-[#0f1b4d]">
                {Math.min(blitzIdx + 1, blitzItems.length)} / {blitzItems.length}
              </span>
            </div>
          </div>

          {/* Segmented Step Bar */}
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.max(1, blitzItems.length)}, minmax(0, 1fr))` }}>
            {blitzItems.map((_, idx) => {
              const hist = blitzHistory[idx];
              const isCurrent = idx === blitzIdx;
              return (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    hist
                      ? hist.isOk
                        ? 'bg-emerald-500'
                        : 'bg-rose-500'
                      : isCurrent
                        ? 'bg-blue-600'
                        : 'bg-slate-200'
                  }`}
                />
              );
            })}
          </div>

          {blitzIdx >= blitzItems.length ? (
            <div className="space-y-5">
              <div className="aurora-cosmic-card rounded-[24px] p-6 text-white text-center space-y-3 shadow-lg">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/15 border border-white/25 mx-auto">
                  <Award className="w-6 h-6 text-cyan-200" />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                  {blitzScore} / {blitzItems.length} дұрыс
                </div>
                <p className="text-xs sm:text-sm text-white/85 tabular-nums">
                  Ең үздік серия: ×{bestStreak}
                  {blitzScore === blitzItems.length
                    ? ' · Толық нәтиже үшін +20 XP берілді!'
                    : ' · Барлығын дұрыс тапсаңыз +20 XP аласыз.'}
                </p>
              </div>

              {/* Statement Review List */}
              <div className="space-y-2">
                {blitzHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl p-3.5 border flex items-start justify-between gap-3 ${
                      item.isOk
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50/70 border-rose-200 text-rose-950'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {item.isOk ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <span className="text-xs sm:text-sm font-semibold leading-snug">
                        {item.statement}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-extrabold shrink-0 whitespace-nowrap">
                      {item.expected === 1 ? '✔ Дұрыс' : '✖ Бұрыс'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleResetBlitz}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs sm:text-sm font-bold text-[#0f1b4d] hover:bg-slate-200/70 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>Қайта ойнау</span>
                </button>
                <button
                  type="button"
                  onClick={onGoTasks}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl aurora-cosmic-card text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 hover:brightness-110 shadow-md cursor-pointer"
                >
                  <span>Тапсырмаларға өту</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Layered Card Stack */}
              <div className="relative pt-2 pb-3">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-6 bottom-0 top-6 rounded-[24px] bg-blue-100/70 border border-blue-200/70"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-1.5 top-4 rounded-[24px] bg-indigo-50/90 border border-indigo-200/80"
                />

                <div
                  className={`relative min-h-[168px] rounded-[24px] p-6 sm:p-8 border-2 flex flex-col items-center justify-center text-center transition-all duration-300 ${
                    blitzFeedback
                      ? blitzFeedback.isOk
                        ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-400 text-emerald-950 scale-[1.01] shadow-lg'
                        : 'bg-gradient-to-br from-rose-50 to-amber-50 border-rose-400 text-rose-950 animate-shake shadow-lg'
                      : 'bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] border-violet-300/40 text-white shadow-[0_22px_48px_-20px_rgba(23,12,71,0.65)]'
                  }`}
                >
                  <div
                    className={`font-mono text-[11px] font-bold uppercase tracking-widest mb-2.5 ${
                      blitzFeedback
                        ? blitzFeedback.isOk
                          ? 'text-emerald-700'
                          : 'text-rose-700'
                        : 'text-cyan-200'
                    }`}
                  >
                    {blitzFeedback
                      ? blitzFeedback.isOk
                        ? '✔ Дұрыс жауап!'
                        : `✖ Қате · Шын мәнінде: ${blitzItems[blitzIdx][1] === 1 ? 'Дұрыс' : 'Бұрыс'}`
                      : `Тұжырым #${blitzIdx + 1}`}
                  </div>
                  <p className="text-base sm:text-xl font-extrabold leading-snug max-w-2xl">
                    {blitzItems[blitzIdx][0]}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!!blitzFeedback}
                  onClick={() => handleBlitzAnswer(0)}
                  className="min-h-[54px] px-5 py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 text-white font-extrabold text-sm shadow-md hover:brightness-110 active:scale-[0.99] disabled:opacity-60 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-all"
                >
                  <XCircle className="w-5 h-5 shrink-0" />
                  <span>Бұрыс</span>
                  <span className="font-mono text-xs text-white/80 ml-1">←</span>
                </button>
                <button
                  type="button"
                  disabled={!!blitzFeedback}
                  onClick={() => handleBlitzAnswer(1)}
                  className="min-h-[54px] px-5 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-sm shadow-md hover:brightness-110 active:scale-[0.99] disabled:opacity-60 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-all"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Дұрыс</span>
                  <span className="font-mono text-xs text-white/80 ml-1">→</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
