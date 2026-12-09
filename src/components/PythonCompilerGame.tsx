import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Code2,
  Lightbulb,
  Play,
  RotateCcw,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { UserProgress } from '../types/curriculum';
import { launchConfetti } from '../utils/confetti';
import { runPythonCode } from '../utils/pythonEngine';

interface PythonMission {
  id: string;
  level: number;
  lessonTag: string;
  title: string;
  xp: number;
  task: string;
  hint: string;
  starter: string;
  tests: {
    label: string;
    stdin: string;
    expected: string;
  }[];
}

const MISSIONS: PythonMission[] = [
  {
    id: 'py_m1',
    level: 1,
    lessonTag: '19-сабақ · Алғашқы рәсімдер',
    title: 'Алғашқы сәлем',
    xp: 25,
    task: 'Экранға дәл «Сәлем, Python!» сөзін шығаратын код жазыңыз.',
    hint: 'print("Сәлем, Python!") командасын қолданыңыз.',
    starter: '# Кодты осында жазыңыз\nprint("Сәлем, Python!")',
    tests: [
      {
        label: 'Негізгі тексеру',
        stdin: '',
        expected: 'Сәлем, Python!',
      },
    ],
  },
  {
    id: 'py_m2',
    level: 2,
    lessonTag: '20-сабақ · Деректерді өңдеу',
    title: 'Екі санның қосындысы',
    xp: 25,
    task: 'input() арқылы екі бүтін сан оқып, олардың қосындысын шығарыңыз.',
    hint: 'a = int(input()) және b = int(input()) деп оқып, print(a + b) жазыңыз.',
    starter: 'a = int(input())\nb = int(input())\n# Қосындыны шығарыңыз\nprint(a + b)',
    tests: [
      { label: '3 + 5 = 8', stdin: '3\n5', expected: '8' },
      { label: '12 + 28 = 40', stdin: '12\n28', expected: '40' },
    ],
  },
  {
    id: 'py_m3',
    level: 3,
    lessonTag: '2-сабақ · Логикалық шарттар',
    title: 'Жұп немесе тақ',
    xp: 25,
    task: 'Берілген бүтін сан жұп болса «Жұп», тақ болса «Тақ» сөзін шығарыңыз.',
    hint: 'Қалдықты тексеру үшін n % 2 == 0 шартын if/else арқылы жазыңыз.',
    starter: 'n = int(input())\nif n % 2 == 0:\n    print("Жұп")\nelse:\n    print("Тақ")',
    tests: [
      { label: 'n = 8 -> Жұп', stdin: '8', expected: 'Жұп' },
      { label: 'n = 7 -> Тақ', stdin: '7', expected: 'Тақ' },
    ],
  },
  {
    id: 'py_m4',
    level: 4,
    lessonTag: '21-сабақ · Циклдік алгоритмдер',
    title: 'Циклмен қосынды',
    xp: 25,
    task: '1-ден n-ге дейінгі (n қоса) барлық сандардың қосындысын цикл арқылы табыңыз.',
    hint: 'total = 0 бастапқы мәнін алып, for i in range(1, n + 1): total += i қолданыңыз.',
    starter: 'n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)',
    tests: [
      { label: 'n = 5 -> 15', stdin: '5', expected: '15' },
      { label: 'n = 10 -> 55', stdin: '10', expected: '55' },
    ],
  },
  {
    id: 'py_m5',
    level: 5,
    lessonTag: '8-сабақ · Кестелік деректер',
    title: 'Тізімдегі ең үлкен сан',
    xp: 25,
    task: 'nums = [14, 7, 42, 3, 29] тізіміндегі ең үлкен санды тауып, экранға шығарыңыз.',
    hint: 'Циклмен салыстыру немесе max(nums) функциясын қолдануға болады.',
    starter: 'nums = [14, 7, 42, 3, 29]\nprint(max(nums))',
    tests: [{ label: 'Ең үлкен мән -> 42', stdin: '', expected: '42' }],
  },
  {
    id: 'py_m6',
    level: 6,
    lessonTag: '19-сабақ · Пайдаланушы функциясы',
    title: 'Функция құру (def)',
    xp: 25,
    task: 'Санның квадратын қайтаратын square(n) функциясын жазып, square(6) және square(9) нәтижелерін екі жолға шығарыңыз.',
    hint: 'def square(n): return n * n',
    starter: 'def square(n):\n    return n * n\n\nprint(square(6))\nprint(square(9))',
    tests: [{ label: 'square(6)=36, square(9)=81', stdin: '', expected: '36\n81' }],
  },
];

const SANDBOX_TEMPLATES: { title: string; code: string; stdin: string }[] = [
  {
    title: 'Сәлемдесу',
    stdin: 'Асан',
    code: 'name = input()\nprint(f"Сәлем, {name}! Python әлеміне қош келдіңіз.")\nfor i in range(1, 4):\n    print("*" * i)',
  },
  {
    title: 'Көбейту кестесі',
    stdin: '',
    code: 'n = 5\nfor i in range(1, 6):\n    print(f"{n} x {i} = {n * i}")',
  },
  {
    title: 'Фибоначчи тізбегі',
    stdin: '',
    code: 'a, b = 0, 1\nseq = []\nfor _ in range(8):\n    seq.append(a)\n    a, b = b, a + b\nprint("Фибоначчи:", seq)',
  },
  {
    title: 'Тізім сұрыптау',
    stdin: '',
    code: 'scores = [85, 92, 74, 98, 81]\nprint("Сұрыпталған:", sorted(scores, reverse=True))\nprint("Орташа мән:", sum(scores) / len(scores))',
  },
];

interface PythonCompilerGameProps {
  progress: UserProgress;
  canAward: boolean;
  onAward: (key: string, xp: number) => void;
  onBack: () => void;
}

export function PythonCompilerGame({
  progress,
  canAward,
  onAward,
  onBack,
}: PythonCompilerGameProps) {
  const [mode, setMode] = useState<'missions' | 'sandbox'>('missions');
  const [missionIdx, setMissionIdx] = useState(0);
  const [code, setCode] = useState(MISSIONS[0].starter);
  const [stdin, setStdin] = useState('');
  const [showHint, setShowHint] = useState(false);

  const [outputLines, setOutputLines] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [testResults, setTestResults] = useState<
    { label: string; passed: boolean; got: string; expected: string }[]
  >([]);
  const [missionStatus, setMissionStatus] = useState<'idle' | 'pass' | 'fail'>('idle');

  const mission = MISSIONS[missionIdx];
  const solvedCount = MISSIONS.filter((m) => !!progress.ans[`-1:${m.id}`]).length;

  const selectMission = (idx: number) => {
    setMissionIdx(idx);
    setCode(MISSIONS[idx].starter);
    setStdin(MISSIONS[idx].tests[0]?.stdin || '');
    setOutputLines([]);
    setErrorMsg(null);
    setElapsedMs(null);
    setTestResults([]);
    setMissionStatus('idle');
    setShowHint(false);
  };

  const switchMode = (nextMode: 'missions' | 'sandbox') => {
    setMode(nextMode);
    setOutputLines([]);
    setErrorMsg(null);
    setElapsedMs(null);
    setTestResults([]);
    setMissionStatus('idle');
    if (nextMode === 'sandbox') {
      setCode(SANDBOX_TEMPLATES[0].code);
      setStdin(SANDBOX_TEMPLATES[0].stdin);
    } else {
      setCode(mission.starter);
      setStdin(mission.tests[0]?.stdin || '');
    }
  };

  const handleRun = () => {
    setErrorMsg(null);
    setTestResults([]);
    setMissionStatus('idle');

    if (mode === 'sandbox') {
      const res = runPythonCode(code, stdin);
      setOutputLines(res.stdout);
      setErrorMsg(res.error);
      setElapsedMs(res.elapsedMs);
      return;
    }

    // Missions mode: run against every test case
    const results: { label: string; passed: boolean; got: string; expected: string }[] = [];
    let firstStdout: string[] = [];
    let firstErr: string | null = null;
    let totalTime = 0;

    mission.tests.forEach((tc, idx) => {
      const res = runPythonCode(code, tc.stdin);
      totalTime += res.elapsedMs;
      const gotText = res.stdout.join('\n').trim();
      const passed = !res.error && gotText === tc.expected.trim();
      if (idx === 0) {
        firstStdout = res.stdout;
        firstErr = res.error;
      } else if (!firstErr && res.error) {
        firstErr = res.error;
      }
      results.push({
        label: tc.label,
        passed,
        got: res.error ? res.error : gotText || '(бос)',
        expected: tc.expected,
      });
    });

    setOutputLines(firstStdout);
    setErrorMsg(firstErr);
    setElapsedMs(totalTime);
    setTestResults(results);

    const allPassed = results.every((r) => r.passed);
    setMissionStatus(allPassed ? 'pass' : 'fail');
    if (allPassed) {
      launchConfetti();
      if (canAward) {
        onAward(mission.id, mission.xp);
      }
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = code.slice(0, start) + '    ' + code.slice(end);
      setCode(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 4;
      });
    }
  };

  const lineNumbers = code.split('\n').map((_, idx) => idx + 1);

  return (
    <div className="space-y-5">
      {/* Top Bar */}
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
              Python Компилятор
            </h1>
            <p className="text-xs text-slate-600 tabular-nums">
              Аяқталған миссиялар: {solvedCount} / {MISSIONS.length}
            </p>
          </div>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-white/90 border border-blue-100 shadow-xs w-full sm:w-auto">
          <button
            type="button"
            onClick={() => switchMode('missions')}
            className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
              mode === 'missions'
                ? 'aurora-cosmic-card text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0f1b4d]'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Миссиялар ({MISSIONS.length})</span>
          </button>
          <button
            type="button"
            onClick={() => switchMode('sandbox')}
            className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
              mode === 'sandbox'
                ? 'aurora-cosmic-card text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0f1b4d]'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Еркін компилятор</span>
          </button>
        </div>
      </div>

      {/* Mission Level Strip OR Sandbox Template Strip */}
      {mode === 'missions' ? (
        <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-4 sm:p-5 border border-white shadow-[0_18px_40px_-24px_rgba(37,99,235,0.28)] space-y-3.5">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {MISSIONS.map((m, idx) => {
              const solved = !!progress.ans[`-1:${m.id}`];
              const active = idx === missionIdx;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => selectMission(idx)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer inline-flex items-center gap-1.5 tabular-nums ${
                    active
                      ? 'bg-[#0f1b4d] text-white shadow-sm'
                      : solved
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {solved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                  <span>{m.level}-деңгей</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4 pt-2 border-t border-slate-100">
            <div className="max-w-2xl">
              <div className="text-xs font-bold text-violet-700 tabular-nums">
                {mission.level}-миссия · {mission.lessonTag} · +{mission.xp} XP
              </div>
              <h2 className="text-lg font-extrabold text-[#0f1b4d] mt-0.5">{mission.title}</h2>
              <p className="text-sm text-slate-700 mt-1 leading-relaxed">{mission.task}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{showHint ? 'Көмекті жасыру' : 'Көмек'}</span>
            </button>
          </div>

          {showHint && (
            <div className="rounded-xl bg-amber-50/90 border border-amber-200 px-4 py-2.5 text-xs sm:text-sm text-amber-950 font-mono">
              {mission.hint}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl px-5 py-3.5 border border-white shadow-xs flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold text-slate-500">Дайын мысалдар:</span>
          <div className="flex flex-wrap gap-2">
            {SANDBOX_TEMPLATES.map((tpl) => (
              <button
                key={tpl.title}
                type="button"
                onClick={() => {
                  setCode(tpl.code);
                  setStdin(tpl.stdin);
                  setOutputLines([]);
                  setErrorMsg(null);
                  setElapsedMs(null);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-xs font-bold text-[#0f1b4d] transition-colors cursor-pointer"
              >
                {tpl.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Split Code Editor & Output Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Editor Pane */}
        <div className="lg:col-span-7 rounded-3xl overflow-hidden bg-[#0f172a] border border-slate-700/80 shadow-[0_24px_56px_-20px_rgba(15,23,42,0.55)] flex flex-col">
          <div className="px-4 py-3 bg-[#1e293b] border-b border-slate-700/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-300">
              <Code2 className="w-4 h-4" />
              <span>main.py</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCode(mode === 'missions' ? mission.starter : SANDBOX_TEMPLATES[0].code);
                  setOutputLines([]);
                  setErrorMsg(null);
                  setTestResults([]);
                  setMissionStatus('idle');
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-700/70 hover:bg-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Бастапқы</span>
              </button>
              <button
                type="button"
                onClick={handleRun}
                className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{mode === 'missions' ? 'Тексеру (Run)' : 'Іске қосу'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-1 min-h-[220px] sm:min-h-[290px] font-mono text-xs sm:text-sm">
            {/* Line gutter */}
            <div
              aria-hidden="true"
              className="py-3.5 sm:py-4 px-2 sm:px-3 bg-[#0b1120] text-slate-500 text-right select-none tabular-nums leading-6 border-r border-slate-800"
            >
              {lineNumbers.map((num) => (
                <div key={num}>{num}</div>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={handleEditorKeyDown}
              spellCheck={false}
              aria-label="Python коды"
              className="flex-1 w-full bg-transparent text-slate-100 p-3.5 sm:p-4 leading-6 resize-none focus:outline-none"
            />
          </div>

          {mode === 'sandbox' && (
            <div className="px-4 py-3 bg-[#1e293b]/80 border-t border-slate-700/80 space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Енгізу деректері (input() үшін, әр мән жаңа жолда)
              </label>
              <textarea
                rows={2}
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                placeholder="Мысалы: Асан"
                className="w-full rounded-xl bg-[#0f172a] border border-slate-700 px-3 py-2 text-xs font-mono text-cyan-200 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Console & Test Results Pane */}
        <div className="lg:col-span-5 rounded-3xl overflow-hidden bg-white/92 backdrop-blur-xl border border-white shadow-[0_20px_48px_-22px_rgba(37,99,235,0.28)] flex flex-col">
          <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0f1b4d]">
              <Terminal className="w-4 h-4 text-violet-600" />
              <span>Нәтиже (Консоль)</span>
            </div>
            {elapsedMs !== null && (
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {elapsedMs} мс
              </span>
            )}
          </div>

          <div className="p-5 flex-1 flex flex-col gap-4">
            <div className="rounded-2xl bg-[#0b1120] text-slate-100 p-4 font-mono text-xs sm:text-sm min-h-[130px] whitespace-pre-wrap">
              {errorMsg ? (
                <div className="text-rose-400">{errorMsg}</div>
              ) : outputLines.length > 0 ? (
                <div className="text-emerald-300">{outputLines.join('\n')}</div>
              ) : (
                <div className="text-slate-500">
                  Кодты орындау үшін «{mode === 'missions' ? 'Тексеру' : 'Іске қосу'}» түймесін
                  немесе Ctrl+Enter басыңыз.
                </div>
              )}
            </div>

            {mode === 'missions' && testResults.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-[#0f1b4d]">Тест нәтижелері:</div>
                {testResults.map((tr, i) => (
                  <div
                    key={i}
                    className={`rounded-xl p-3 border text-xs flex items-start gap-2.5 ${
                      tr.passed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50 border-rose-200 text-rose-950'
                    }`}
                  >
                    {tr.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="font-bold">{tr.label}</div>
                      {!tr.passed && (
                        <div className="font-mono text-[11px] text-rose-800">
                          Күтілді: {tr.expected} · Шықты: {tr.got}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {missionStatus === 'pass' && (
                  <div className="rounded-2xl p-4 aurora-cosmic-card text-white flex items-center justify-between gap-3 shadow-md">
                    <div>
                      <div className="text-sm font-extrabold">Тапсырма сәтті орындалды!</div>
                      <div className="text-xs text-cyan-200">
                        {canAward ? `+${mission.xp} XP есептелді` : 'Оқытушы режимінде тексерілді'}
                      </div>
                    </div>
                    {missionIdx < MISSIONS.length - 1 && (
                      <button
                        type="button"
                        onClick={() => selectMission(missionIdx + 1)}
                        className="px-4 py-2 rounded-full bg-white text-[#0f1b4d] text-xs font-extrabold cursor-pointer shrink-0"
                      >
                        Келесі деңгей →
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
