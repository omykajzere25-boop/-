import { useState } from 'react';
import {
  ArrowLeft,
  Bug,
  CheckCircle2,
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

interface CodeDebugChallenge {
  id: string;
  level: number;
  lessonTag: string;
  title: string;
  xp: number;
  task: string;
  hint: string;
  buggyCode: string;
  tests: { label: string; stdin: string; expected: string }[];
}

const CODE_DEBUG_CHALLENGES: CodeDebugChallenge[] = [
  {
    id: 'sc_dbg1',
    level: 1,
    lessonTag: '2-сабақ · Киберқауіпсіздік',
    title: 'Құпиясөз ұзындығын тексеру қатесі',
    xp: 25,
    task: 'Берілген код кемінде 8 таңбалы құпиясөзді «Қауіпсіз» деп тануы керек. Шарттағы логикалық қатені жөндеңіз.',
    hint: 'len(pwd) >= 8 болуы керек, ал қазір < 8 деп керісінше жазылған.',
    buggyCode:
      'pwd = input()\nif len(pwd) < 8:\n    print("Қауіпсіз")\nelse:\n    print("Қысқа")',
    tests: [
      { label: 'Astana2026 -> Қауіпсіз', stdin: 'Astana2026', expected: 'Қауіпсіз' },
      { label: '12345 -> Қысқа', stdin: '12345', expected: 'Қысқа' },
    ],
  },
  {
    id: 'sc_dbg2',
    level: 2,
    lessonTag: '19-сабақ · Функциялар және рәсімдер',
    title: 'Функция return қатесі',
    xp: 25,
    task: 'Тіктөртбұрыштың ауданын есептейтін area(w, h) функциясы дұрыс нәтиже қайтармай тұр (+ орнына * болуы тиіс).',
    hint: 'return w * h деп өзгертіңіз.',
    buggyCode: 'def area(w, h):\n    return w + h\n\nprint(area(5, 4))\nprint(area(7, 3))',
    tests: [{ label: 'area(5,4)=20, area(7,3)=21', stdin: '', expected: '20\n21' }],
  },
  {
    id: 'sc_dbg3',
    level: 3,
    lessonTag: '29-сабақ · Желілік хаттамалар',
    title: 'Порт нөмірлерін сүзу циклі',
    xp: 25,
    task: 'Желілік порттар тізімінен тек ашық (443 немесе 80) порттарды санап шығару керек. Санау айнымалысы дұрыс өспей тұр.',
    hint: 'count += 1 қосыңыз, қазір count = 1 болып қайта жазыла береді.',
    buggyCode:
      'ports = [21, 80, 22, 443, 8080, 80]\ncount = 0\nfor p in ports:\n    if p == 80 or p == 443:\n        count = 1\nprint(count)',
    tests: [{ label: 'Ашық порттар саны -> 3', stdin: '', expected: '3' }],
  },
  {
    id: 'sc_dbg4',
    level: 4,
    lessonTag: '3-сабақ · Жасанды интеллект',
    title: 'Орташа ұпай формуласы',
    xp: 25,
    task: 'ЖИ моделінің дәлдік көрсеткіштерінің орташа мәнін бүтін сан ретінде шығарыңыз. Жақша жетіспейді.',
    hint: '(scores[0] + scores[1] + scores[2]) // 3 түрінде жақша қойыңыз.',
    buggyCode:
      'scores = [80, 90, 100]\navg = scores[0] + scores[1] + scores[2] // 3\nprint(avg)',
    tests: [{ label: 'Орташа мән -> 90', stdin: '', expected: '90' }],
  },
  {
    id: 'sc_dbg5',
    level: 5,
    lessonTag: '12-сабақ · 3D модельдеу',
    title: '3D Координатты масштабтау',
    xp: 25,
    task: '3D объектінің барлық (x, y, z) координатын 2 есе үлкейту керек. Циклде z координаты ұмытылып кеткен.',
    hint: 'Масштабтау функциясында z * 2 мәнін де қайтарыңыз.',
    buggyCode:
      'def scale3d(x, y, z):\n    return [x * 2, y * 2, z]\n\nprint(scale3d(3, 4, 5))',
    tests: [{ label: '[6, 8, 10]', stdin: '', expected: '[6, 8, 10]' }],
  },
  {
    id: 'sc_dbg6',
    level: 6,
    lessonTag: '5-сабақ · Цифрлық қызметтер (eGov)',
    title: 'Жасы 18-ден асқанды тексеру',
    xp: 25,
    task: 'Электрондық үкімет порталында 18 жасқа толған пайдаланушыға «Рұқсат», әйтпесе «Күту» хабары шығуы тиіс.',
    hint: 'Шартты age >= 18 деп түзетіңіз (қазір 18 жасты жібермей қалады).',
    buggyCode:
      'age = int(input())\nif age > 18:\n    print("Рұқсат")\nelse:\n    print("Күту")',
    tests: [
      { label: 'age = 18 -> Рұқсат', stdin: '18', expected: 'Рұқсат' },
      { label: 'age = 15 -> Күту', stdin: '15', expected: 'Күту' },
    ],
  },
];

interface CodeDebugGameProps {
  progress: UserProgress;
  canAward: boolean;
  onAward: (key: string, xp: number) => void;
  onBack: () => void;
}

export function CodeDebugGame({
  progress,
  canAward,
  onAward,
  onBack,
}: CodeDebugGameProps) {
  const [dbgIdx, setDbgIdx] = useState(0);
  const [dbgCode, setDbgCode] = useState(CODE_DEBUG_CHALLENGES[0].buggyCode);
  const [showHint, setShowHint] = useState(false);
  const [stdout, setStdout] = useState<string[]>([]);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [results, setResults] = useState<
    { label: string; passed: boolean; got: string; expected: string }[]
  >([]);
  const [passedAll, setPassedAll] = useState(false);

  const challenge = CODE_DEBUG_CHALLENGES[dbgIdx];
  const solvedCount = CODE_DEBUG_CHALLENGES.filter((c) => !!progress.ans[`-1:${c.id}`]).length;

  const selectChallenge = (idx: number) => {
    setDbgIdx(idx);
    setDbgCode(CODE_DEBUG_CHALLENGES[idx].buggyCode);
    setStdout([]);
    setErrMsg(null);
    setResults([]);
    setPassedAll(false);
    setShowHint(false);
  };

  const runDebugCode = () => {
    const resList: { label: string; passed: boolean; got: string; expected: string }[] = [];
    let firstOut: string[] = [];
    let firstErr: string | null = null;

    challenge.tests.forEach((tc, i) => {
      const r = runPythonCode(dbgCode, tc.stdin);
      const gotText = r.stdout.join('\n').trim();
      const passed = !r.error && gotText === tc.expected.trim();
      if (i === 0) {
        firstOut = r.stdout;
        firstErr = r.error;
      } else if (!firstErr && r.error) {
        firstErr = r.error;
      }
      resList.push({
        label: tc.label,
        passed,
        got: r.error ? r.error : gotText || '(бос)',
        expected: tc.expected,
      });
    });

    setStdout(firstOut);
    setErrMsg(firstErr);
    setResults(resList);
    const allOk = resList.every((x) => x.passed);
    setPassedAll(allOk);

    if (allOk) {
      launchConfetti();
      if (canAward) onAward(challenge.id, challenge.xp);
    }
  };

  const lineNumbers = dbgCode.split('\n').map((_, i) => i + 1);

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
              Кодтағы қатені жөндеу (Debug)
            </h1>
            <p className="text-xs text-slate-600 tabular-nums">
              Шешілген есептер: {solvedCount} / {CODE_DEBUG_CHALLENGES.length} · +25 XP
            </p>
          </div>
        </div>
      </div>

      {/* Challenge Selector & Prompt Card */}
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-4 sm:p-5 border border-white shadow-[0_18px_40px_-24px_rgba(37,99,235,0.28)] space-y-3.5">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CODE_DEBUG_CHALLENGES.map((c, idx) => {
            const done = !!progress.ans[`-1:${c.id}`];
            const active = idx === dbgIdx;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectChallenge(idx)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#0f1b4d] text-white'
                    : done
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                <span>{c.level}-есеп</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="max-w-2xl">
            <div className="text-xs font-bold text-violet-700">
              {challenge.lessonTag} · +{challenge.xp} XP
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0f1b4d] mt-0.5">
              {challenge.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
              {challenge.task}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="self-start px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>{showHint ? 'Көмекті жасыру' : 'Көмек'}</span>
          </button>
        </div>

        {showHint && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs sm:text-sm text-amber-950 font-mono">
            {challenge.hint}
          </div>
        )}
      </div>

      {/* Editor & Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        <div className="lg:col-span-7 rounded-3xl overflow-hidden bg-[#0f172a] border border-slate-700 shadow-xl flex flex-col">
          <div className="px-3.5 sm:px-4 py-3 bg-[#1e293b] border-b border-slate-700 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-300">
              <Bug className="w-4 h-4" />
              <span>debug_task.py</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDbgCode(challenge.buggyCode);
                  setResults([]);
                  setPassedAll(false);
                  setErrMsg(null);
                  setStdout([]);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Бастапқы</span>
              </button>
              <button
                type="button"
                onClick={runDebugCode}
                className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Тексеру</span>
              </button>
            </div>
          </div>

          <div className="flex flex-1 min-h-[210px] sm:min-h-[260px] font-mono text-xs sm:text-sm">
            <div
              aria-hidden="true"
              className="py-4 px-2.5 sm:px-3 bg-[#0b1120] text-slate-500 text-right select-none tabular-nums leading-6 border-r border-slate-800"
            >
              {lineNumbers.map((num) => (
                <div key={num}>{num}</div>
              ))}
            </div>
            <textarea
              value={dbgCode}
              onChange={(e) => setDbgCode(e.target.value)}
              spellCheck={false}
              aria-label="Жөнделетін код"
              className="flex-1 w-full bg-transparent text-slate-100 p-3.5 sm:p-4 leading-6 resize-none focus:outline-none"
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-white/95 backdrop-blur-xl border border-white p-4 sm:p-5 shadow-lg space-y-3.5">
          <div className="text-sm font-extrabold text-[#0f1b4d] flex items-center gap-2">
            <Terminal className="w-4 h-4 text-violet-600" />
            <span>Тексеру нәтижесі</span>
          </div>

          <div className="rounded-2xl bg-[#0b1120] p-3.5 sm:p-4 font-mono text-xs text-slate-200 min-h-[85px] whitespace-pre-wrap">
            {errMsg ? (
              <span className="text-rose-400">{errMsg}</span>
            ) : stdout.length > 0 ? (
              <span className="text-emerald-300">{stdout.join('\n')}</span>
            ) : (
              <span className="text-slate-400">Қатені түзетіп «Тексеру» батырмасын басыңыз.</span>
            )}
          </div>

          {results.map((tr, i) => (
            <div
              key={i}
              className={`rounded-xl p-3 border text-xs flex items-start gap-2 ${
                tr.passed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              {tr.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="font-bold">{tr.label}</div>
                {!tr.passed && (
                  <div className="font-mono text-[11px] break-all">
                    Күтілді: {tr.expected} · Шықты: {tr.got}
                  </div>
                )}
              </div>
            </div>
          ))}

          {passedAll && (
            <div className="rounded-2xl p-4 aurora-cosmic-card text-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold">
                <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Ақау сәтті жөнделді! {canAward ? `+${challenge.xp} XP` : ''}</span>
              </div>
              {dbgIdx < CODE_DEBUG_CHALLENGES.length - 1 && (
                <button
                  type="button"
                  onClick={() => selectChallenge(dbgIdx + 1)}
                  className="px-3.5 py-1.5 rounded-full bg-white text-[#0f1b4d] text-xs font-extrabold cursor-pointer"
                >
                  Келесі →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
