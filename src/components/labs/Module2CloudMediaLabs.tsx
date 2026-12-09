import { useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Cloud,
  Film,
  History,
  LayoutTemplate,
  MessageSquare,
  Pause,
  Play,
  Presentation,
  Server,
  Share2,
  Sliders,
  Sparkles,
  Users,
} from 'lucide-react';

interface LabUnitProps {
  onInteract: () => void;
}

/* ============================================================================
   5. БҰЛТТЫ ТЕХНОЛОГИЯЛАР (IaaS / PaaS / SaaS АРХИТЕКТУРАСЫ)
   ============================================================================ */
export function Lesson5Lab({ onInteract }: LabUnitProps) {
  const [model, setModel] = useState<'onprem' | 'iaas' | 'paas' | 'saas'>('saas');
  const [quizPick, setQuizPick] = useState<Record<string, string>>({});

  const layers = ['Қосымша және деректер', 'Орындалу ортасы (Runtime)', 'Операциялық жүйе (OS)', 'Серверлер мен сақтау', 'Желі және ДЦ'];
  const providerTopIndex: Record<typeof model, number> = {
    onprem: 99,
    iaas: 3,
    paas: 1,
    saas: 0,
  };

  const services = [
    { name: 'Google Docs / Gmail', ans: 'SaaS' },
    { name: 'AWS EC2 / Виртуалды сервер', ans: 'IaaS' },
    { name: 'Heroku / Firebase Hosting', ans: 'PaaS' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-5 items-start">
      <div className="rounded-2xl bg-slate-50/90 border border-blue-100 p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['onprem', 'Жергілікті (On-Prem)'],
              ['iaas', 'IaaS'],
              ['paas', 'PaaS'],
              ['saas', 'SaaS'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                onInteract();
                setModel(id);
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                model === id
                  ? 'aurora-cosmic-card text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-[#0f1b4d] hover:border-blue-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-2 pt-1">
          {layers.map((layer, idx) => {
            const byProvider = idx >= providerTopIndex[model];
            return (
              <div
                key={layer}
                className={`rounded-xl px-4 py-2.5 border flex items-center justify-between text-xs font-bold transition-all ${
                  byProvider
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 border-transparent text-white'
                    : 'bg-white border-slate-200 text-[#0f1b4d]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {byProvider ? <Cloud className="w-4 h-4 text-cyan-200" /> : <Server className="w-4 h-4 text-slate-500" />}
                  <span>{layer}</span>
                </span>
                <span className="font-mono text-[11px]">
                  {byProvider ? 'Бұлт провайдері' : 'Сіз басқарасыз'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-5 space-y-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-200">
            Нақты мысалдарды жіктеңіз
          </div>
          <p className="text-xs text-white/80 mt-0.5">
            Әр сервистің бұлтты моделін таңдаңыз
          </p>
        </div>

        <div className="space-y-3">
          {services.map((s) => {
            const picked = quizPick[s.name];
            return (
              <div key={s.name} className="rounded-xl bg-white/10 border border-white/20 p-3 space-y-2">
                <div className="text-xs font-extrabold">{s.name}</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {['IaaS', 'PaaS', 'SaaS'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        onInteract();
                        setQuizPick((prev) => ({ ...prev, [s.name]: opt }));
                      }}
                      className={`py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        picked === opt
                          ? opt === s.ans
                            ? 'bg-emerald-500 text-white'
                            : 'bg-rose-500 text-white'
                          : 'bg-white/15 text-white hover:bg-white/25'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   6. GOOGLE DOCS (БІРЛЕСКЕН ҚҰЖАТ ЖӘНЕ ҚОЛЖЕТІМДІЛІК)
   ============================================================================ */
export function Lesson6Lab({ onInteract }: LabUnitProps) {
  const [role, setRole] = useState<'view' | 'comment' | 'edit'>('edit');
  const [version, setVersion] = useState<1 | 2 | 3>(3);
  const [docBody, setDocBody] = useState(
    'Жоба тақырыбы: Бұлтты технологиялар арқылы топтық зерттеу жүргізу.'
  );
  const [commentResolved, setCommentResolved] = useState(false);

  const versions: Record<1 | 2 | 3, { label: string; text: string }> = {
    1: { label: 'v1 · 09:15 (Алғашқы нобай)', text: 'Бұлтты сервистер туралы жалпы жоспар.' },
    2: { label: 'v2 · 10:05 (Айгүл толықтырды)', text: 'Бұлтты технологиялар: Google Docs-та бірлесіп құжат жазу.' },
    3: { label: 'v3 · 10:40 (Соңғы нұсқа)', text: 'Жоба тақырыбы: Бұлтты технологиялар арқылы топтық зерттеу жүргізу.' },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5 items-start">
      <div className="rounded-2xl border border-blue-100 bg-white overflow-hidden shadow-xs">
        <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#0f1b4d]">
            <Share2 className="w-4 h-4 text-blue-600" />
            <span>Топтық_реферат.gdoc</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold">
            <span className="px-2 py-0.5 rounded-md bg-violet-100 text-violet-800">Айгүл (онлайн)</span>
            <span className="px-2 py-0.5 rounded-md bg-cyan-100 text-cyan-800">Сіз ({role === 'edit' ? 'Редактор' : role === 'comment' ? 'Пікірші' : 'Оқырман'})</span>
          </div>
        </div>

        <div className="p-4 space-y-3">
          <textarea
            rows={4}
            readOnly={role !== 'edit'}
            value={docBody}
            onChange={(e) => {
              onInteract();
              setDocBody(e.target.value);
            }}
            className={`w-full rounded-xl p-3 border text-sm leading-relaxed ${
              role === 'edit'
                ? 'bg-white border-blue-200 text-[#0f1b4d]'
                : 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          />

          <div className="text-xs font-semibold text-slate-600">
            {role === 'edit' && '✔ Редактор режимі: мәтінді тікелей өзгерте аласыз.'}
            {role === 'comment' && '💬 Пікір жазу режимі: негізгі мәтін қорғалған, тек ұсыныс/пікір қалдырылады.'}
            {role === 'view' && '🔒 Тек оқу режимі: құжатты өзгертуге тыйым салынған.'}
          </div>
        </div>
      </div>

      <div className="space-y-3.5">
        <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-2.5">
          <div className="text-xs font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
            <Users className="w-4 h-4 text-blue-600" />
            <span>Қолжетімділік деңгейін ауыстыру</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['view', 'Тек оқу'],
                ['comment', 'Пікір'],
                ['edit', 'Өңдеу'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onInteract();
                  setRole(id);
                }}
                className={`min-h-[38px] rounded-xl text-xs font-bold cursor-pointer ${
                  role === id ? 'aurora-cosmic-card text-white' : 'bg-white border border-slate-200 text-[#0f1b4d]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-2">
          <div className="text-xs font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
            <History className="w-4 h-4 text-violet-600" />
            <span>Нұсқалар тарихы (Version History)</span>
          </div>
          <div className="space-y-1.5">
            {([1, 2, 3] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  onInteract();
                  setVersion(v);
                  setDocBody(versions[v].text);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                  version === v
                    ? 'bg-violet-50 border-violet-300 text-violet-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                }`}
              >
                {versions[v].label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 p-3.5 flex items-center justify-between gap-2">
          <div className="text-xs">
            <div className="font-bold text-[#0f1b4d] inline-flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-amber-600" />
              <span>Айгүл пікірі:</span>
            </div>
            <div className={commentResolved ? 'line-through text-slate-400' : 'text-slate-600'}>
              «3-бөлімге бұлтты мысал қосайық»
            </div>
          </div>
          <button
            type="button"
            disabled={role === 'view'}
            onClick={() => {
              onInteract();
              setCommentResolved((v) => !v);
            }}
            className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            {commentResolved ? 'Қайта ашу' : 'Шешілді ✓'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   7. GOOGLE SHEETS (ФОРМУЛА ЖӘНЕ ЖАНДЫ ДИАГРАММА)
   ============================================================================ */
export function Lesson7Lab({ onInteract }: LabUnitProps) {
  const subjects = ['Математика', 'Физика', 'Информатика', 'Тарих', 'Ағылшын'];
  const [vals, setVals] = useState([78, 52, 94, 65, 86]);
  const [formula, setFormula] = useState('=AVERAGE(B2:B6)');

  const evaluateFormula = (): string => {
    const cells: Record<string, number> = {};
    vals.forEach((v, idx) => {
      cells[`B${idx + 2}`] = v;
    });
    let f = formula.trim().replace(/^=/, '');
    try {
      if (!/^[A-Z0-9:.,()+\-*/<>=" а-яәіңғүұқөһ]+$/i.test(f)) throw new Error('bad');
      f = f
        .replace(/B(\d):B(\d)|\bB(\d)\b/g, (_m, a, b, d) =>
          d
            ? String(cells['B' + d] ?? 0)
            : '[' +
              [2, 3, 4, 5, 6]
                .filter((r) => r >= +a && r <= +b)
                .map((r) => cells['B' + r])
                .join(',') +
              ']'
        )
        .replace(/(?<![<>=])=(?!=)/g, '==');
      const fl = (...a: (number | number[])[]) => a.flat();
      const fn = new Function('SUM', 'AVERAGE', 'MAX', 'MIN', 'IF', 'return ' + f);
      const res = fn(
        (...a: (number | number[])[]) => fl(...a).reduce((x, y) => x + y, 0),
        (...a: (number | number[])[]) => {
          const q = fl(...a);
          return q.reduce((x, y) => x + y, 0) / q.length;
        },
        (...a: (number | number[])[]) => Math.max(...fl(...a)),
        (...a: (number | number[])[]) => Math.min(...fl(...a)),
        (cond: boolean, a: unknown, b: unknown) => (cond ? a : b)
      );
      return '= ' + (typeof res === 'number' ? Number(res.toFixed(2)) : String(res));
    } catch {
      return 'Формула қате';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-5 items-start">
      <div className="space-y-3">
        <div className="overflow-x-auto rounded-2xl border border-blue-100 bg-white">
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-500">
                <th className="border-b border-r border-slate-200 px-3 py-2 w-10" />
                <th className="border-b border-r border-slate-200 px-3 py-2 text-left">A (Пән)</th>
                <th className="border-b border-slate-200 px-3 py-2 text-right">B (Балл)</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((sub, idx) => (
                <tr key={sub} className="border-b border-slate-100 last:border-b-0">
                  <th className="border-r border-slate-200 bg-slate-50 px-3 py-2 font-mono text-slate-500">
                    {idx + 2}
                  </th>
                  <td className="border-r border-slate-200 px-3 py-2 font-semibold text-[#0f1b4d]">{sub}</td>
                  <td className="px-2 py-1 bg-sky-50/40">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={vals[idx]}
                      onChange={(e) => {
                        onInteract();
                        const next = [...vals];
                        next[idx] = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                        setVals(next);
                      }}
                      className="w-full px-2 py-1 bg-transparent font-mono font-bold text-right text-[#0f1b4d] tabular-nums"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-blue-100">
          <span className="font-mono font-extrabold text-blue-700 px-2">fx</span>
          <input
            type="text"
            value={formula}
            onChange={(e) => {
              onInteract();
              setFormula(e.target.value);
            }}
            className="w-full px-3 py-1.5 rounded-lg border border-blue-200 bg-white font-mono text-xs sm:text-sm font-bold text-[#0f1b4d]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            '=AVERAGE(B2:B6)',
            '=SUM(B2:B6)',
            '=MAX(B2:B6)',
            '=MIN(B2:B6)',
            '=IF(B3>=60,"Өтті","Төмен")',
          ].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                onInteract();
                setFormula(p);
              }}
              className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                formula === p
                  ? 'aurora-cosmic-card text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-300'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Live Bar Chart + Formula Result */}
      <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-cyan-200 inline-flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4" />
            <span>Тікелей диаграмма</span>
          </div>
          <div className="font-mono text-lg sm:text-xl font-extrabold text-white tabular-nums">
            {evaluateFormula()}
          </div>
        </div>

        <div className="space-y-2.5">
          {subjects.map((sub, idx) => {
            const v = vals[idx];
            return (
              <div key={sub} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{sub}</span>
                  <span className="font-mono tabular-nums text-cyan-200">{v}</span>
                </div>
                <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      v >= 85 ? 'bg-emerald-400' : v >= 60 ? 'bg-cyan-400' : 'bg-amber-400'
                    }`}
                    style={{ width: `${Math.min(100, v)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   8. GOOGLE SLIDES (ПРЕЗЕНТАЦИЯ ДИЗАЙНЫ ЖӘНЕ 6×6 ЕРЕЖЕСІ)
   ============================================================================ */
export function Lesson8Lab({ onInteract }: LabUnitProps) {
  const [concise, setConcise] = useState(false);
  const [contrastTheme, setContrastTheme] = useState(false);
  const [visualAdded, setVisualAdded] = useState(false);
  const [aligned, setAligned] = useState(false);

  const score = (concise ? 30 : 10) + (contrastTheme ? 25 : 5) + (visualAdded ? 25 : 0) + (aligned ? 20 : 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5 items-start">
      {/* Live Slide Canvas */}
      <div
        className={`rounded-2xl p-6 min-h-[230px] border-2 transition-all flex flex-col justify-between ${
          contrastTheme
            ? 'aurora-cosmic-card text-white border-white/30 shadow-lg'
            : 'bg-yellow-100 text-yellow-700 border-yellow-300'
        } ${aligned ? 'text-left' : 'text-center'}`}
      >
        <div className="space-y-3">
          <div className="text-[11px] font-mono uppercase tracking-wider opacity-80">
            Слайд №01 · Алдын ала қарау
          </div>
          <h4 className={aligned ? 'text-xl font-extrabold tracking-tight' : 'text-lg font-normal'}>
            Бұлтты білім беру платформасы
          </h4>

          <div className={`grid gap-4 ${visualAdded ? 'grid-cols-1 sm:grid-cols-[1.3fr_1fr]' : 'grid-cols-1'}`}>
            {concise ? (
              <ul className="space-y-1.5 text-xs sm:text-sm font-semibold">
                <li>• 24/7 кез келген құрылғыдан кіру</li>
                <li>• Бірлескен онлайн өңдеу</li>
                <li>• Автоматты бұлттық сақтау</li>
              </ul>
            ) : (
              <p className="text-xs leading-relaxed">
                Қазіргі заманғы білім беруде бұлттық технологияларды пайдалану өте маңызды себебі оқушылар мен мұғалімдер кез келген уақытта және кез келген жерден құжаттармен бірлесіп жұмыс істеп, ақпаратты жылдам алмаса алады және бұл сабақ тиімділігін арттырады.
              </p>
            )}

            {visualAdded && (
              <div className="rounded-xl bg-white/15 border border-white/25 p-3 flex flex-col items-center justify-center text-center">
                <Presentation className="w-7 h-7 mb-1 text-cyan-200" />
                <span className="font-mono text-xs font-bold">+42% есте сақтау</span>
              </div>
            )}
          </div>
        </div>

        <div className="pt-3 text-[11px] font-bold opacity-85 tabular-nums">
          Дизайн сапасы: {score}%
        </div>
      </div>

      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-2.5">
        <div className="text-xs font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <LayoutTemplate className="w-4 h-4 text-blue-700" />
          <span>Слайдты жақсарту құралдары</span>
        </div>

        {[
          {
            active: concise,
            toggle: () => setConcise((v) => !v),
            title: '6×6 ережесін қолдану',
            desc: 'Ұзақ мәтінді 3 қысқа тірек сөзге ықшамдау',
          },
          {
            active: contrastTheme,
            toggle: () => setContrastTheme((v) => !v),
            title: 'Жоғары контрастты тақырып',
            desc: 'Сары-сарғыш фонды айқын дизайнға ауыстыру',
          },
          {
            active: visualAdded,
            toggle: () => setVisualAdded((v) => !v),
            title: 'Инфографика қосу',
            desc: 'Иконка мен негізгі көрсеткіш карточкасы',
          },
          {
            active: aligned,
            toggle: () => setAligned((v) => !v),
            title: 'Тор (Grid) бойынша туралау',
            desc: 'Тақырып пен тізімді сол жаққа реттеу',
          },
        ].map((ctrl) => (
          <button
            key={ctrl.title}
            type="button"
            onClick={() => {
              onInteract();
              ctrl.toggle();
            }}
            className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
              ctrl.active
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-white border-slate-200 text-[#0f1b4d] hover:border-blue-300'
            }`}
          >
            <div>
              <div className="text-xs font-extrabold">{ctrl.title}</div>
              <div className="text-[11px] text-slate-500">{ctrl.desc}</div>
            </div>
            <span className="text-xs font-bold shrink-0">{ctrl.active ? '✔ Қосулы' : 'Қосу'}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   9. БЕЙНЕ КОНТЕНТ ЖӘНЕ МОНТАЖДАУ (ВИДЕО ТАЙМЛАЙН РЕДАКТОРЫ)
   ============================================================================ */
export function Lesson9Lab({ onInteract }: LabUnitProps) {
  const [clips, setClips] = useState([
    { id: 'c1', label: '01 · Кіріспе (Сәлемдесу)', sec: 4, color: 'from-cyan-500 to-blue-600' },
    { id: 'c2', label: '02 · Негізгі түсіндірме', sec: 6, color: 'from-violet-500 to-indigo-600' },
    { id: 'c3', label: '03 · Экран демосы', sec: 5, color: 'from-emerald-500 to-teal-600' },
    { id: 'c4', label: '04 · Қорытынды', sec: 3, color: 'from-amber-500 to-orange-500' },
  ]);
  const [transition, setTransition] = useState<'Cut' | 'Crossfade' | 'Slide'>('Crossfade');
  const [voiceVol, setVoiceVol] = useState(85);
  const [bgmVol, setBgmVol] = useState(25);
  const [playing, setPlaying] = useState(false);
  const [playTime, setPlayTime] = useState(0);

  const totalSec = clips.reduce((s, c) => s + c.sec, 0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setPlayTime((t) => {
        if (t + 0.5 >= totalSec) {
          setPlaying(false);
          return 0;
        }
        return t + 0.5;
      });
    }, 300);
    return () => window.clearInterval(id);
  }, [playing, totalSec]);

  let acc = 0;
  const activeClip =
    clips.find((c) => {
      acc += c.sec;
      return playTime <= acc;
    }) || clips[0];

  const audioBalanced = voiceVol >= 70 && bgmVol <= 35;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-4 items-stretch">
        {/* Preview Monitor */}
        <div
          className={`rounded-2xl bg-gradient-to-br ${activeClip.color} text-white p-5 flex flex-col justify-between min-h-[190px] shadow-md`}
        >
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="inline-flex items-center gap-1.5">
              <Film className="w-4 h-4" />
              <span>PREVIEW · {transition}</span>
            </span>
            <span className="tabular-nums">
              {playTime.toFixed(1)}s / {totalSec}.0s
            </span>
          </div>

          <div className="text-center my-3">
            <div className="text-lg sm:text-xl font-extrabold">{activeClip.label}</div>
            <div className="text-xs text-white/85 mt-1">
              Дауыс: {voiceVol}% · Музыка: {bgmVol}%
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                onInteract();
                setPlaying((p) => !p);
              }}
              className="px-4 py-2 rounded-xl bg-white text-[#0f1b4d] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{playing ? 'Кідірту' : 'Ойнату'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onInteract();
                setClips((prev) => [prev[1], prev[0], prev[2], prev[3]]);
              }}
              className="px-3 py-2 rounded-xl bg-white/15 border border-white/25 text-xs font-bold hover:bg-white/25 cursor-pointer"
            >
              1↔2 кадр орнын ауыстыру
            </button>
          </div>
        </div>

        {/* Audio Mix & Transitions */}
        <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3">
          <div className="text-xs font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-blue-700" />
            <span>Өңдеу параметрлері</span>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-600">Өту эффектісі (Transition):</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['Cut', 'Crossfade', 'Slide'] as const).map((tr) => (
                <button
                  key={tr}
                  type="button"
                  onClick={() => {
                    onInteract();
                    setTransition(tr);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    transition === tr ? 'aurora-cosmic-card text-white' : 'bg-white border border-slate-200 text-[#0f1b4d]'
                  }`}
                >
                  {tr}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-xs font-bold text-[#0f1b4d]">
            Диктор дауысы: <span className="font-mono">{voiceVol}%</span>
            <input
              type="range"
              min={20}
              max={100}
              value={voiceVol}
              onChange={(e) => {
                onInteract();
                setVoiceVol(Number(e.target.value));
              }}
              className="w-full accent-blue-600 mt-1"
            />
          </label>

          <label className="block text-xs font-bold text-[#0f1b4d]">
            Фондық музыка: <span className="font-mono">{bgmVol}%</span>
            <input
              type="range"
              min={0}
              max={100}
              value={bgmVol}
              onChange={(e) => {
                onInteract();
                setBgmVol(Number(e.target.value));
              }}
              className="w-full accent-violet-600 mt-1"
            />
          </label>

          <div className={`text-xs font-bold ${audioBalanced ? 'text-emerald-700' : 'text-amber-700'}`}>
            {audioBalanced
              ? '✔ Дыбыс балансы тамаша (дауыс анық естіледі)'
              : '⚠ Музыка диктор дауысын басып кетпеуі үшін 35%-дан төмен қойыңыз'}
          </div>
        </div>
      </div>

      {/* Interactive Timeline Strip */}
      <div className="rounded-2xl bg-slate-900 p-3.5 text-white space-y-2">
        <div className="text-[11px] font-mono text-cyan-300">TIMELINE TRACK (V1 + A1)</div>
        <div className="flex gap-1.5 overflow-x-auto">
          {clips.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                onInteract();
                setClips((prev) =>
                  prev.map((x) => (x.id === c.id ? { ...x, sec: x.sec >= 7 ? 3 : x.sec + 1 } : x))
                );
              }}
              style={{ flex: c.sec }}
              className={`min-w-[110px] rounded-xl bg-gradient-to-r ${c.color} px-3 py-2.5 text-left text-xs font-bold cursor-pointer hover:brightness-110`}
            >
              <div className="truncate">{c.label}</div>
              <div className="font-mono text-[10px] text-white/85">{c.sec}с (ұзарту)</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   10. ПРАКТИКУМ: ЖОБАНЫ ӘЗІРЛЕУ ЖӘНЕ ҚОРҒАУ
   ============================================================================ */
export function Lesson10Lab({ onInteract }: LabUnitProps) {
  const [pitchMins, setPitchMins] = useState([1, 2, 1, 1]);
  const labels = ['Мәселе және мақсат', 'Шешім және демо', 'Қолданылған құралдар', 'Сұрақ-жауап'];
  const total = pitchMins.reduce((a, b) => a + b, 0);

  const [rubric, setRubric] = useState<Record<string, boolean>>({
    goal: true,
    demo: true,
    design: false,
    sources: false,
  });
  const readiness = Object.values(rubric).filter(Boolean).length * 25;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-violet-600" />
            <span>Қорғау регламентін бөлу (Норма: 5 мин)</span>
          </span>
          <span className={`font-mono text-xs font-extrabold ${total === 5 ? 'text-emerald-700' : 'text-amber-700'}`}>
            Жиыны: {total} мин
          </span>
        </div>

        <div className="space-y-2.5">
          {labels.map((lbl, idx) => (
            <div key={lbl} className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0f1b4d]">{lbl}</span>
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    onInteract();
                    setPitchMins((prev) => prev.map((v, j) => (j === idx ? Math.max(1, v - 1) : v)));
                  }}
                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  −
                </button>
                <span className="w-10 text-center tabular-nums">{pitchMins[idx]} м</span>
                <button
                  type="button"
                  onClick={() => {
                    onInteract();
                    setPitchMins((prev) => prev.map((v, j) => (j === idx ? Math.min(4, v + 1) : v)));
                  }}
                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-cyan-200 uppercase tracking-wider">
            Жоба қорғау чек-парағы
          </span>
          <span className="font-mono text-sm font-extrabold">{readiness}%</span>
        </div>

        {[
          ['goal', 'Жоба мақсаты мен өзектілігі нақты айтылды'],
          ['demo', 'Дайын өнім/бейне тікелей көрсетілді'],
          ['design', 'Слайд пен аудио-бейне сапасы тексерілді'],
          ['sources', 'Дереккөздер мен авторлық құқық сақталды'],
        ].map(([k, txt]) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              onInteract();
              setRubric((prev) => ({ ...prev, [k]: !prev[k] }));
            }}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer ${
              rubric[k]
                ? 'bg-emerald-500/25 border-emerald-300/40 text-emerald-100'
                : 'bg-white/10 border-white/20 text-white/85'
            }`}
          >
            <CheckCircle2 className={`w-4 h-4 shrink-0 ${rubric[k] ? 'text-emerald-300' : 'text-white/40'}`} />
            <span>{txt}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
