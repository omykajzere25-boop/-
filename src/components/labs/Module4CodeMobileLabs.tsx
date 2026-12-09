import { useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Cpu,
  FileText,
  GraduationCap,
  Layers,
  PenTool,
  Play,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';

interface LabUnitProps {
  onInteract: () => void;
}

/* ============================================================================
   18. ПАЙДАЛАНУШЫ ФУНКЦИЯЛАРЫ МЕН РӘСІМДЕРІ (CALL TRACE)
   ============================================================================ */
export function Lesson18Lab({ onInteract }: LabUnitProps) {
  const [fnId, setFnId] = useState<'area' | 'grade' | 'fact'>('area');
  const [argA, setArgA] = useState(6);
  const [argB, setArgB] = useState(4);
  const [traceStep, setTraceStep] = useState<number>(3);

  const compute = () => {
    if (fnId === 'area') return argA * argB;
    if (fnId === 'grade') return argA >= 85 ? '«5» (Үздік)' : argA >= 65 ? '«4» (Жақсы)' : '«3» (Қанағат)';
    let f = 1;
    for (let i = 2; i <= Math.min(8, Math.max(1, argA)); i++) f *= i;
    return f;
  };

  const result = compute();
  const codeText =
    fnId === 'area'
      ? `def rect_area(a, b):\n    res = a * b\n    return res\n\nprint(rect_area(${argA}, ${argB}))`
      : fnId === 'grade'
        ? `def get_grade(score):\n    if score >= 85: return "5"\n    elif score >= 65: return "4"\n    return "3"\n\nprint(get_grade(${argA}))`
        : `def factorial(n):\n    res = 1\n    for i in range(1, n + 1):\n        res *= i\n    return res\n\nprint(factorial(${Math.min(8, Math.max(1, argA))}))`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-5 items-start">
      <div className="rounded-2xl bg-slate-950 text-white p-4 space-y-3 border border-indigo-900">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['area', 'rect_area(a, b)'],
              ['grade', 'get_grade(score)'],
              ['fact', 'factorial(n)'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                onInteract();
                setFnId(id);
                setTraceStep(1);
                if (id === 'grade') setArgA(88);
                else if (id === 'fact') setArgA(5);
                else setArgA(6);
              }}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                fnId === id ? 'bg-cyan-400 text-[#0f1b4d]' : 'bg-white/10 text-white/85'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <pre className="rounded-xl bg-slate-900 border border-white/15 p-3.5 font-mono text-xs text-cyan-200 overflow-x-auto leading-relaxed">
          {codeText}
        </pre>

        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-bold text-white/85 flex items-center gap-2">
            <span>{fnId === 'area' ? 'a =' : fnId === 'grade' ? 'score =' : 'n ='}</span>
            <input
              type="number"
              min={1}
              max={fnId === 'fact' ? 8 : 100}
              value={argA}
              onChange={(e) => {
                onInteract();
                setArgA(Number(e.target.value) || 1);
              }}
              className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-white/20 font-mono text-xs text-white"
            />
          </label>
          {fnId === 'area' && (
            <label className="text-xs font-bold text-white/85 flex items-center gap-2">
              <span>b =</span>
              <input
                type="number"
                min={1}
                max={100}
                value={argB}
                onChange={(e) => {
                  onInteract();
                  setArgB(Number(e.target.value) || 1);
                }}
                className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-white/20 font-mono text-xs text-white"
              />
            </label>
          )}
          <button
            type="button"
            onClick={() => {
              onInteract();
              setTraceStep((s) => (s >= 3 ? 1 : s + 1));
            }}
            className="ml-auto px-3.5 py-2 rounded-xl bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-emerald-600 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Келесі қадам ({traceStep}/3)</span>
          </button>
        </div>
      </div>

      {/* Visual Execution Stack */}
      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-2.5">
        <div className="text-xs font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <Cpu className="w-4 h-4 text-blue-700" />
          <span>Орындалу кезеңдері (Call Stack)</span>
        </div>

        {[
          {
            step: 1,
            title: '1. Аргументтерді жіберу',
            desc:
              fnId === 'area'
                ? `Функция a=${argA}, b=${argB} параметрлерін қабылдады.`
                : `Функция ${argA} мәнін қабылдады.`,
          },
          {
            step: 2,
            title: '2. Функция денесінде есептеу',
            desc: 'Локальді айнымалылар арқылы өрнек есептеліп жатыр.',
          },
          {
            step: 3,
            title: '3. return арқылы нәтижені қайтару',
            desc: `Қайтарылған мән: ${result}`,
          },
        ].map((st) => (
          <div
            key={st.step}
            className={`rounded-xl p-3 border text-xs transition-all ${
              traceStep >= st.step
                ? 'bg-white border-blue-300 text-[#0f1b4d] shadow-xs'
                : 'bg-slate-100/70 border-slate-200 text-slate-400'
            }`}
          >
            <div className="font-extrabold">{st.title}</div>
            <div className="mt-0.5 font-medium">{st.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   19. ФАЙЛДАРМЕН ЖҰМЫС (open, 'r', 'w', 'a', close)
   ============================================================================ */
export function Lesson19Lab({ onInteract }: LabUnitProps) {
  const [lines, setLines] = useState<string[]>(['1-жол: Информатика сабағы', '2-жол: Файлдармен жұмыс']);
  const [mode, setMode] = useState<'r' | 'w' | 'a'>('a');
  const [inputLine, setInputLine] = useState('3-жол: Жаңа жазба қосылды');
  const [consoleOut, setConsoleOut] = useState('Файл операциясын таңдап «Орындау» басыңыз.');

  const runFileOp = () => {
    onInteract();
    if (mode === 'r') {
      setConsoleOut(`Оқылды (${lines.length} жол):\n` + (lines.join('\n') || '[Файл бос]'));
    } else if (mode === 'w') {
      const next = inputLine.trim() ? [inputLine.trim()] : [];
      setLines(next);
      setConsoleOut(`'w' режимі: Ескі мазмұн өшіріліп, орнына жаңа жол жазылды.`);
    } else {
      const next = inputLine.trim() ? [...lines, inputLine.trim()] : lines;
      setLines(next);
      setConsoleOut(`'a' режимі: Жаңа жол файл соңына қосылды (барлығы ${next.length} жол).`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-5 items-start">
      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3 text-xs">
        <div className="text-xs font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <Code2 className="w-4 h-4 text-blue-700" />
          <span>open(&quot;notes.txt&quot;, mode) режимі</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ['r', "'r' Оқу"],
              ['w', "'w' Қайта жазу"],
              ['a', "'a' Қосу"],
            ] as const
          ).map(([m, lbl]) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                onInteract();
                setMode(m);
              }}
              className={`min-h-[38px] rounded-xl font-mono text-xs font-bold cursor-pointer ${
                mode === m ? 'aurora-cosmic-card text-white' : 'bg-white border border-slate-200 text-[#0f1b4d]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {mode !== 'r' && (
          <label className="block space-y-1 font-bold text-[#0f1b4d]">
            <span>f.write(...) мәтіні:</span>
            <input
              type="text"
              value={inputLine}
              onChange={(e) => setInputLine(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white font-mono text-xs"
            />
          </label>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={runFileOp}
            className="flex-1 min-h-[40px] rounded-xl aurora-cosmic-card text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Орындау (open → close)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onInteract();
              setLines(['1-жол: Информатика сабағы', '2-жол: Файлдармен жұмыс']);
              setConsoleOut('Файл бастапқы күйіне қайтарылды.');
            }}
            className="px-3 rounded-xl bg-white border border-slate-200 text-slate-600 cursor-pointer"
            title="Қалпына келтіру"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl bg-white border border-blue-100 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#0f1b4d]">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>notes.txt мазмұны</span>
            </span>
            <span className="font-mono text-slate-400">{lines.length} жол</span>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 font-mono text-xs text-[#0f1b4d] space-y-1 min-h-[72px]">
            {lines.length === 0 ? (
              <span className="text-slate-400">[Файл бос]</span>
            ) : (
              lines.map((l, idx) => <div key={idx}>{l}</div>)
            )}
          </div>
        </div>

        <pre className="rounded-2xl bg-slate-900 text-cyan-200 p-3.5 font-mono text-xs whitespace-pre-wrap">
          {consoleOut}
        </pre>
      </div>
    </div>
  );
}

/* ============================================================================
   20. ГРАФИКАЛЫҚ ОБЪЕКТІЛЕРДІ БАҒДАРЛАМАЛАУ (TURTLE / ВЕКТОР ГРАФИКА)
   ============================================================================ */
export function Lesson20Lab({ onInteract }: LabUnitProps) {
  const [shape, setShape] = useState<'square' | 'triangle' | 'star' | 'spiral'>('star');
  const [stroke, setStroke] = useState('#38bdf8');
  const [size, setSize] = useState(75);

  const buildPoints = () => {
    const cx = 120;
    const cy = 95;
    const r = size;
    if (shape === 'square') {
      const s = r * 0.75;
      return `${cx - s},${cy - s} ${cx + s},${cy - s} ${cx + s},${cy + s} ${cx - s},${cy + s} ${cx - s},${cy - s}`;
    }
    if (shape === 'triangle') {
      const pts = [0, 1, 2, 0].map((k) => {
        const a = (-90 + k * 120) * (Math.PI / 180);
        return `${(cx + r * 0.85 * Math.cos(a)).toFixed(1)},${(cy + r * 0.85 * Math.sin(a)).toFixed(1)}`;
      });
      return pts.join(' ');
    }
    if (shape === 'star') {
      const pts: string[] = [];
      for (let i = 0; i <= 5; i++) {
        const a = (-90 + i * 144) * (Math.PI / 180);
        pts.push(`${(cx + r * 0.85 * Math.cos(a)).toFixed(1)},${(cy + r * 0.85 * Math.sin(a)).toFixed(1)}`);
      }
      return pts.join(' ');
    }
    // spiral
    const pts: string[] = [];
    for (let i = 0; i < 26; i++) {
      const a = i * 0.65;
      const rad = i * (r / 28);
      pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const pySnippet =
    shape === 'square'
      ? `for i in range(4):\n    t.forward(${size})\n    t.right(90)`
      : shape === 'triangle'
        ? `for i in range(3):\n    t.forward(${size})\n    t.left(120)`
        : shape === 'star'
          ? `for i in range(5):\n    t.forward(${size})\n    t.right(144)`
          : `for i in range(26):\n    t.forward(i * 3)\n    t.right(37)`;

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr] gap-5 items-center">
      <div className="rounded-2xl bg-slate-950 border border-indigo-900 p-3">
        <svg viewBox="0 0 240 190" className="w-full h-52 rounded-xl bg-slate-900">
          <line x1="120" y1="0" x2="120" y2="190" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="0" y1="95" x2="240" y2="95" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
          <polyline
            points={buildPoints()}
            fill="none"
            stroke={stroke}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="120" cy="95" r="3" fill="#fde047" />
        </svg>
      </div>

      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3 text-xs">
        <div className="font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <PenTool className="w-4 h-4 text-blue-700" />
          <span>Фигура алгоритмін таңдаңыз</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ['square', 'Шаршы (90°)'],
              ['triangle', 'Үшбұрыш (120°)'],
              ['star', 'Жұлдыз (144°)'],
              ['spiral', 'Спираль циклі'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                onInteract();
                setShape(id);
              }}
              className={`min-h-[38px] rounded-xl font-bold cursor-pointer ${
                shape === id ? 'aurora-cosmic-card text-white' : 'bg-white border border-slate-200 text-[#0f1b4d]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <label className="block font-bold text-[#0f1b4d]">
          Қадам ұзындығы: <span className="font-mono">{size} px</span>
          <input
            type="range"
            min={40}
            max={95}
            value={size}
            onChange={(e) => {
              onInteract();
              setSize(Number(e.target.value));
            }}
            className="w-full mt-1 accent-blue-600"
          />
        </label>

        <div className="flex items-center justify-between">
          <span className="font-bold text-[#0f1b4d]">Сызық түсі</span>
          <input
            type="color"
            value={stroke}
            onChange={(e) => {
              onInteract();
              setStroke(e.target.value);
            }}
          />
        </div>

        <pre className="rounded-xl bg-slate-900 text-cyan-200 p-3 font-mono text-[11px] overflow-x-auto">
          {pySnippet}
        </pre>
      </div>
    </div>
  );
}

/* ============================================================================
   21. МОБИЛЬДІ ҚОСЫМШАЛАР ТАРИХЫ ЖӘНЕ АРХИТЕКТУРАСЫ
   ============================================================================ */
export function Lesson21Lab({ onInteract }: LabUnitProps) {
  const [era, setEra] = useState(2);
  const [arch, setArch] = useState<'native' | 'cross' | 'pwa'>('cross');

  const timeline = [
    { year: '1994', title: 'IBM Simon', desc: 'Алғашқы сенсорлы экран және күнтізбе/калькулятор қосымшалары.' },
    { year: '2007–2008', title: 'iOS & Android дәуірі', desc: 'App Store және Google Play іске қосылып, миллиондаған қосымша пайда болды.' },
    { year: '2015+', title: 'Cross-Platform & PWA', desc: 'Бір кодпен iOS пен Android-қа шығару (Flutter/React Native) және веб-қосымшалар.' },
    { year: '2024–2026', title: 'AI-Native қосымшалар', desc: 'Дауыспен басқарылатын, ЖИ-мен интеграцияланған ақылды оқу қосымшалары.' },
  ];

  const archStats = {
    native: { speed: 98, cost: 'Жоғары (2 бөлек код)', offline: 'Толық қолдау' },
    cross: { speed: 88, cost: 'Оңтайлы (1 ортақ код)', offline: 'Толық қолдау' },
    pwa: { speed: 78, cost: 'Төмен (Браузер негізі)', offline: 'Service Worker арқылы' },
  }[arch];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3">
        <div className="text-xs font-extrabold text-[#0f1b4d]">Мобильді технологиялар эволюциясы</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {timeline.map((t, idx) => (
            <button
              key={t.year}
              type="button"
              onClick={() => {
                onInteract();
                setEra(idx);
              }}
              className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                era === idx ? 'aurora-cosmic-card border-transparent text-white' : 'bg-white border-slate-200 text-[#0f1b4d]'
              }`}
            >
              <div className="font-mono text-xs font-extrabold">{t.year}</div>
              <div className="text-[11px] font-semibold opacity-90 truncate">{t.title}</div>
            </button>
          ))}
        </div>
        <div className="rounded-xl bg-white border border-blue-100 p-3 text-xs sm:text-sm font-medium text-[#0f1b4d]">
          <strong className="font-extrabold">{timeline[era].year} — {timeline[era].title}:</strong> {timeline[era].desc}
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-cyan-200 uppercase tracking-wider">
            Қосымша түрін салыстыру
          </span>
          <div className="flex gap-1.5">
            {(
              [
                ['native', 'Native'],
                ['cross', 'Cross-Platform'],
                ['pwa', 'PWA'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onInteract();
                  setArch(id);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  arch === id ? 'bg-white text-[#0f1b4d]' : 'bg-white/15 text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-xl bg-white/10 p-3">
            <div className="text-white/70">Өнімділік</div>
            <div className="font-mono text-base font-extrabold text-cyan-200">{archStats.speed}%</div>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <div className="text-white/70">Әзірлеу құны</div>
            <div className="font-bold text-white mt-0.5">{archStats.cost}</div>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <div className="text-white/70">Офлайн жұмыс</div>
            <div className="font-bold text-emerald-200 mt-0.5">{archStats.offline}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   22. МОБИЛЬДІ ҚОСЫМШАЛАР КОНСТРУКТОРЫ (NO-CODE СМАРТФОН СИМУЛЯТОРЫ)
   ============================================================================ */
export function Lesson22Lab({ onInteract }: LabUnitProps) {
  const [appTitle, setAppTitle] = useState('Күн тәртібім');
  const [showInput, setShowInput] = useState(true);
  const [actionType, setActionType] = useState<'greet' | 'count' | 'theme'>('greet');
  const [clicks, setClicks] = useState(0);
  const [userName, setUserName] = useState('Алихан');
  const [screenDark, setScreenDark] = useState(false);

  const handlePhoneBtn = () => {
    onInteract();
    if (actionType === 'theme') setScreenDark((d) => !d);
    else setClicks((c) => c + 1);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-5 items-center">
      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3 text-xs">
        <div className="font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-blue-700" />
          <span>No-Code Конструктор панельі</span>
        </div>

        <label className="block space-y-1 font-bold text-[#0f1b4d]">
          <span>Экран тақырыбы (Label):</span>
          <input
            type="text"
            value={appTitle}
            onChange={(e) => {
              onInteract();
              setAppTitle(e.target.value);
            }}
            className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white text-xs font-bold"
          />
        </label>

        <button
          type="button"
          onClick={() => {
            onInteract();
            setShowInput((v) => !v);
          }}
          className="w-full py-2 rounded-xl bg-white border border-slate-200 font-bold text-[#0f1b4d] cursor-pointer"
        >
          Мәтін енгізу өрісі (TextBox): {showInput ? 'Қосулы ✔' : 'Өшірулі'}
        </button>

        <div className="space-y-1.5">
          <div className="font-bold text-[#0f1b4d]">Button.OnClick оқиғасын таңдау:</div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['greet', 'Сәлемдесу'],
                ['count', 'Санау (+1)'],
                ['theme', 'Түнгі режим'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onInteract();
                  setActionType(id);
                }}
                className={`py-2 rounded-xl font-bold cursor-pointer ${
                  actionType === id ? 'aurora-cosmic-card text-white' : 'bg-white border border-slate-200 text-[#0f1b4d]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Smartphone Frame */}
      <div className="flex justify-center">
        <div className="w-64 rounded-[32px] border-[6px] border-slate-900 bg-slate-900 p-2 shadow-xl">
          <div
            className={`rounded-[24px] p-4 min-h-[290px] flex flex-col justify-between transition-colors ${
              screenDark ? 'bg-slate-900 text-white' : 'bg-gradient-to-b from-sky-50 to-white text-[#0f1b4d]'
            }`}
          >
            <div className="space-y-3">
              <div className="text-[10px] font-mono text-center opacity-60">LIVE PREVIEW</div>
              <div className="text-base font-extrabold text-center">{appTitle || 'Менің қосымшам'}</div>
              {showInput && (
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-blue-200 text-xs text-[#0f1b4d] bg-white"
                  placeholder="Атыңызды жазыңыз..."
                />
              )}
              <button
                type="button"
                onClick={handlePhoneBtn}
                className="w-full py-2.5 rounded-xl aurora-cosmic-card text-white font-bold text-xs shadow-md cursor-pointer active:scale-95 transition-transform"
              >
                Орындау (Басып көріңіз)
              </button>
            </div>

            <div className="rounded-xl bg-blue-500/15 border border-blue-400/30 p-3 text-center text-xs font-bold">
              {actionType === 'greet' && (clicks > 0 ? `Сәлем, ${userName}! (${clicks})` : 'Түймені басып сынап көріңіз')}
              {actionType === 'count' && `Есептегіш мәні: ${clicks}`}
              {actionType === 'theme' && `Режим: ${screenDark ? 'Түнгі 🌙' : 'Күндізгі ☀️'}`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   23. ПЕДАГОГИКАЛЫҚ МОБИЛЬДІ ҚОСЫМШАЛАР (ОҚУ ҚОСЫМШАСЫНЫҢ ПРОТОТИПІ)
   ============================================================================ */
export function Lesson23Lab({ onInteract }: LabUnitProps) {
  const [qIdx, setQIdx] = useState(0);
  const [xp, setXp] = useState(20);
  const [picked, setPicked] = useState<number | null>(null);
  const [instantFeedback, setInstantFeedback] = useState(true);

  const questions = [
    { q: '1 Байтымыз неше битке тең?', opts: ['4 бит', '8 бит', '16 бит'], ans: 1 },
    { q: 'HTML-де ең үлкен тақырып тегі?', opts: ['<p>', '<h6>', '<h1>'], ans: 2 },
    { q: 'Python-да функция қай сөзбен ашылады?', opts: ['func', 'def', 'open'], ans: 1 },
  ];
  const cur = questions[qIdx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-5 items-center">
      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3 text-xs">
        <div className="font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <GraduationCap className="w-4 h-4 text-blue-700" />
          <span>Педагогикалық UX баптаулары</span>
        </div>
        <p className="text-slate-600 leading-relaxed">
          Білім беру қосымшаларында оқушы ынтасын арттыру үшін лезде кері байланыс пен ойын элементтері (XP) қолданылады.
        </p>
        <button
          type="button"
          onClick={() => {
            onInteract();
            setInstantFeedback((v) => !v);
          }}
          className="w-full py-2.5 rounded-xl bg-white border border-slate-200 font-bold text-[#0f1b4d] cursor-pointer"
        >
          Лезде кері байланыс: {instantFeedback ? 'Қосулы ✔' : 'Өшірулі'}
        </button>
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-blue-900 font-semibold">
          Оң жақтағы телефон экранынан тапсырманы тікелей орындап тексеріңіз!
        </div>
      </div>

      <div className="flex justify-center">
        <div className="w-72 rounded-[30px] border-[6px] border-slate-900 bg-slate-900 p-2 shadow-xl">
          <div className="rounded-[22px] bg-white p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#0f1b4d]">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                <span>EduQuiz App</span>
              </span>
              <span className="font-mono text-emerald-700 tabular-nums">{xp} XP</span>
            </div>

            <div className="rounded-xl aurora-cosmic-card text-white p-3.5 text-xs sm:text-sm font-bold">
              {cur.q}
            </div>

            <div className="space-y-1.5">
              {cur.opts.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onInteract();
                    setPicked(idx);
                    if (idx === cur.ans) setXp((x) => x + 10);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    picked === idx && instantFeedback
                      ? idx === cur.ans
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                        : 'bg-rose-50 border-rose-400 text-rose-900'
                      : 'bg-slate-50 border-slate-200 text-[#0f1b4d] hover:border-blue-300'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                onInteract();
                setPicked(null);
                setQIdx((q) => (q + 1) % questions.length);
              }}
              className="w-full py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
            >
              Келесі сұрақ →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
