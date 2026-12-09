import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  Building2,
  CheckCircle2,
  Cpu,
  Eye,
  FileCheck2,
  Globe,
  KeyRound,
  Landmark,
  Link2,
  Lock,
  Mail,
  Monitor,
  Pickaxe,
  RotateCcw,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Timer,
  User,
  XCircle,
} from 'lucide-react';
import { hashStr } from '../../utils/storage';

interface LabUnitProps {
  onInteract: () => void;
}

/* ============================================================================
   0. ЖҰМЫС ОРНЫНЫҢ ЭРГОНОМИКАСЫ ЖӘНЕ АҚПАРАТТЫҚ ҚАУІПСІЗДІК (CIA ТРИАДА)
   ============================================================================ */
export function Lesson0Lab({ onInteract }: LabUnitProps) {
  const [tab, setTab] = useState<'desk' | 'cia'>('desk');

  // Clean workspace room configurator (no scary skeleton!)
  const [distMode, setDistMode] = useState<'close' | 'optimal' | 'far'>('close');
  const [heightMode, setHeightMode] = useState<'low' | 'eye' | 'high'>('low');
  const [lightMode, setLightMode] = useState<'glare' | 'side' | 'dark'>('glare');
  const [breakDone, setBreakDone] = useState(false);
  const [timerSec, setTimerSec] = useState<number | null>(null);

  useEffect(() => {
    if (timerSec === null) return;
    if (timerSec <= 0) {
      setTimerSec(null);
      setBreakDone(true);
      return;
    }
    const id = window.setTimeout(() => setTimerSec((s) => (s === null ? null : s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [timerSec]);

  const distOk = distMode === 'optimal';
  const heightOk = heightMode === 'eye';
  const lightOk = lightMode === 'side';
  const score =
    (distOk ? 30 : distMode === 'far' ? 15 : 8) +
    (heightOk ? 30 : 10) +
    (lightOk ? 25 : lightMode === 'dark' ? 10 : 5) +
    (breakDone ? 15 : 0);

  // CIA Incident Simulator
  const incidents = [
    {
      id: 'leak',
      title: 'Ашық баға журналы',
      desc: 'Сервердегі оқушылар тізімі мен ЖСН деректері құпиясөзсіз ашық сілтемеде тұр.',
      pillar: 'confidentiality' as const,
      defense: 'encrypt',
      options: [
        { id: 'encrypt', label: 'Рөл бойынша кіру + Шифрлау (TLS/AES)' },
        { id: 'ups', label: 'Үздіксіз қуат көзі (UPS) қосу' },
        { id: 'zip', label: 'Файлды қарапайым архивке салу' },
      ],
      tip: 'Құпиялылық (Confidentiality) деректі бөгде адамдардан қорғауды білдіреді.',
    },
    {
      id: 'tamper',
      title: 'Бағаны рұқсатсыз өзгерту',
      desc: 'Белгісіз біреу журнал файлын ашып, бағаны 60-тан 95-ке өзгерткен, жүйе мұны байқамаған.',
      pillar: 'integrity' as const,
      defense: 'hash',
      options: [
        { id: 'hash', label: 'Цифрлық қолтаңба (ЭЦҚ) және хэш-бақылау' },
        { id: 'curtain', label: 'Бөлме жарығын реттеу' },
        { id: 'speed', label: 'Интернет жылдамдығын арттыру' },
      ],
      tip: 'Тұтастық (Integrity) деректің бұрмаланбауын және түпнұсқалығын тексереді.',
    },
    {
      id: 'ddos',
      title: 'Емтихан кезінде сервер өшуі',
      desc: 'Жаппай бос сұраныстар (DDoS) салдарынан оқушылар тест платформасына кіре алмай қалды.',
      pillar: 'availability' as const,
      defense: 'firewall',
      options: [
        { id: 'firewall', label: 'Брандмауэр (сүзгі) және қосалқы сервер' },
        { id: 'rename', label: 'Файл атауын өзгерту' },
        { id: 'font', label: 'Қаріп өлшемін үлкейту' },
      ],
      tip: 'Қолжетімділік (Availability) жүйенің уақытылы үздіксіз жұмыс істеуін қамтамасыз етеді.',
    },
  ];
  const [incIdx, setIncIdx] = useState(0);
  const [pickedPillar, setPickedPillar] = useState<string | null>(null);
  const [pickedDef, setPickedDef] = useState<string | null>(null);
  const inc = incidents[incIdx];
  const incSolved = pickedPillar === inc.pillar && pickedDef === inc.defense;

  const monitorY = heightMode === 'eye' ? 54 : heightMode === 'high' ? 38 : 72;
  const monitorX = distMode === 'optimal' ? 230 : distMode === 'close' ? 185 : 275;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/80 gap-1">
          <button
            type="button"
            onClick={() => setTab('desk')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              tab === 'desk' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-[#0f1b4d]'
            }`}
          >
            <Monitor className="w-4 h-4" />
            <span>Жұмыс орны конструкторы</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('cia')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              tab === 'cia' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-600 hover:text-[#0f1b4d]'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>CIA Қауіпсіздік триадасы</span>
          </button>
        </div>

        <div className="text-xs font-bold text-slate-600 tabular-nums">
          {tab === 'desk' ? `Жайлылық индексі: ${score}%` : `Инцидент: ${incIdx + 1} / ${incidents.length}`}
        </div>
      </div>

      {tab === 'desk' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-5 items-start">
          {/* Modern Clean Illustrated Workspace Stage */}
          <div className="rounded-2xl overflow-hidden border border-blue-100 bg-gradient-to-b from-[#eef5ff] to-[#f8fbff] p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0f1b4d]">
                Интерактивті жұмыс үстелінің моделі
              </span>
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  setDistMode('optimal');
                  setHeightMode('eye');
                  setLightMode('side');
                  setBreakDone(true);
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 whitespace-nowrap cursor-pointer transition-colors"
              >
                Оңтайлы күйге келтіру
              </button>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-blue-100 bg-white">
              <svg viewBox="0 0 380 220" className="w-full h-auto block" role="img" aria-label="Жұмыс үстелінің моделі">
                <defs>
                  <linearGradient id="roomSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={lightMode === 'dark' ? '#0f172a' : '#eaf3ff'} />
                    <stop offset="100%" stopColor={lightMode === 'dark' ? '#1e293b' : '#f8fbff'} />
                  </linearGradient>
                  <linearGradient id="screenGlow" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>

                {/* Room Wall */}
                <rect x="0" y="0" width="380" height="220" fill="url(#roomSky)" />

                {/* Side Window (Optimal) or Back Glare Window */}
                {lightMode === 'side' && (
                  <g>
                    <rect x="308" y="18" width="54" height="84" rx="8" fill="#dbeafe" stroke="#60a5fa" strokeWidth="2" />
                    <line x1="335" y1="18" x2="335" y2="102" stroke="#93c5fd" strokeWidth="1.5" />
                    <line x1="308" y1="60" x2="362" y2="60" stroke="#93c5fd" strokeWidth="1.5" />
                    <path d="M308,30 L245,95 L245,148 L308,92 Z" fill="#fef08a" opacity="0.24" />
                  </g>
                )}

                {lightMode === 'glare' && (
                  <g>
                    <rect x="18" y="24" width="46" height="90" rx="8" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
                    <path d="M64,34 L225,75 L225,112 L64,98 Z" fill="#f59e0b" opacity="0.18" />
                    <text x="20" y="130" fontSize="10" fontWeight="700" fill="#b45309">
                      Экранға тіке сәуле!
                    </text>
                  </g>
                )}

                {/* Desk Lamp */}
                <path d="M312,148 L334,148 L328,142 L318,142 Z" fill="#475569" />
                <path d="M323,142 L323,106 L303,92" fill="none" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
                <polygon points="292,98 310,84 316,96" fill={lightMode === 'dark' ? '#94a3b8' : '#3b82f6'} />

                {/* Ergonomic Chair */}
                <rect x="78" y="136" width="52" height="10" rx="5" fill="#1e293b" />
                <rect x="74" y="84" width="11" height="58" rx="5.5" fill="#334155" />
                <line x1="104" y1="146" x2="104" y2="190" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
                <line x1="82" y1="194" x2="126" y2="194" stroke="#334155" strokeWidth="5" strokeLinecap="round" />

                {/* Stylized Smooth Student Silhouette (friendly rounded vector, NOT skeleton) */}
                <circle cx="110" cy="64" r="14" fill="#3b82f6" />
                <path d="M96,84 C96,78 122,78 124,96 L124,135 L96,135 Z" fill="#1d4ed8" />
                <path d="M114,96 L156,142 L182,142" fill="none" stroke="#60a5fa" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M110,136 L146,136 L148,186" fill="none" stroke="#1e3a8a" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />

                {/* Clean Eye Level Guide Line */}
                <line
                  x1="126"
                  y1="64"
                  x2={monitorX}
                  y2={monitorY + 12}
                  stroke={heightOk && distOk ? '#10b981' : '#f59e0b'}
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />

                {/* Desk Surface */}
                <rect x="136" y="148" width="214" height="10" rx="5" fill="#cbd5e1" />
                <rect x="150" y="158" width="8" height="44" rx="3" fill="#94a3b8" />
                <rect x="328" y="158" width="8" height="44" rx="3" fill="#94a3b8" />

                {/* Keyboard */}
                <rect x="172" y="142" width="44" height="6" rx="3" fill="#475569" />

                {/* Adjustable Monitor */}
                <rect x={monitorX + 8} y={monitorY + 54} width="8" height={148 - (monitorY + 54)} rx="3" fill="#64748b" />
                <rect x={monitorX - 4} y="143" width="32" height="5" rx="2.5" fill="#475569" />
                <rect x={monitorX - 2} y={monitorY} width="26" height="58" rx="6" fill="#0f172a" />
                <rect x={monitorX} y={monitorY + 4} width="6" height="50" rx="2" fill="url(#screenGlow)" />

                {/* Distance Badge on Floor */}
                <rect x="148" y="176" width="128" height="22" rx="6" fill={distOk ? '#ecfdf5' : '#fff7ed'} stroke={distOk ? '#10b981' : '#f59e0b'} />
                <text x="212" y="191" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={distOk ? '#047857' : '#b45309'}>
                  Қашықтық: {distMode === 'close' ? '35 см (жақын)' : distMode === 'optimal' ? '60 см (норма)' : '85 см (алыс)'}
                </text>
              </svg>
            </div>

            {/* Score & 20-20-20 Eye Break Widget */}
            <div className="rounded-xl bg-white border border-blue-100 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-700 grid place-items-center shrink-0">
                  <Eye className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-[#0f1b4d]">20-20-20 көз үзілісі</div>
                  <div className="text-[11px] text-slate-500">
                    {breakDone
                      ? '20 секундтық көз демалысы сәтті орындалды'
                      : 'Әр 20 мин сайын 6 м қашықтыққа 20 сек қараңыз'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  if (timerSec !== null) {
                    setTimerSec(null);
                  } else {
                    setBreakDone(false);
                    setTimerSec(5);
                  }
                }}
                className="min-h-[38px] px-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-bold text-blue-800 hover:bg-blue-100 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Timer className="w-3.5 h-3.5" />
                <span>
                  {timerSec !== null ? `Күту: ${timerSec}с` : breakDone ? 'Қайталау' : 'Үзілісті бастау'}
                </span>
              </button>
            </div>
          </div>

          {/* Clean Ergonomics Control Deck */}
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-50/90 border border-blue-100 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#0f1b4d]">1. Мониторға дейінгі қашықтық</span>
                <span className={`text-xs font-bold ${distOk ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {distOk ? 'Норма: 50–70 см' : 'Реттеу қажет'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['close', '35 см'],
                    ['optimal', '60 см'],
                    ['far', '85 см'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onInteract();
                      setDistMode(id);
                    }}
                    className={`min-h-[40px] rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      distMode === id
                        ? 'aurora-cosmic-card border-transparent text-white shadow-sm'
                        : 'bg-white border-slate-200 text-[#0f1b4d] hover:border-blue-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50/90 border border-blue-100 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#0f1b4d]">2. Монитор биіктігі</span>
                <span className={`text-xs font-bold ${heightOk ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {heightOk ? 'Көз деңгейінде' : 'Мойынға салмақ'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['low', 'Тым төмен'],
                    ['eye', 'Көз деңгейі'],
                    ['high', 'Тым биік'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onInteract();
                      setHeightMode(id);
                    }}
                    className={`min-h-[40px] rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      heightMode === id
                        ? 'aurora-cosmic-card border-transparent text-white shadow-sm'
                        : 'bg-white border-slate-200 text-[#0f1b4d] hover:border-blue-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50/90 border border-blue-100 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#0f1b4d]">3. Жарықтандыру бағыты</span>
                <span className={`text-xs font-bold ${lightOk ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {lightOk ? 'Шағылыс жоқ' : 'Көз шаршайды'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['glare', 'Арқадан'],
                    ['side', 'Бүйірден'],
                    ['dark', 'Қараңғы'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onInteract();
                      setLightMode(id);
                    }}
                    className={`min-h-[40px] rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                      lightMode === id
                        ? 'aurora-cosmic-card border-transparent text-white shadow-sm'
                        : 'bg-white border-slate-200 text-[#0f1b4d] hover:border-blue-300'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`rounded-2xl p-4 border ${
                score >= 85
                  ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
                  : 'bg-amber-50/90 border-amber-200 text-amber-950'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
                <span>Жалпы эргономика бағасы</span>
                <span className="tabular-nums">{score}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/80 overflow-hidden mb-2">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    score >= 85 ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                  style={{ width: `${score}%` }}
                />
              </div>
              <p className="text-xs font-medium leading-relaxed">
                {score >= 85
                  ? 'Тамаша! Монитор көз деңгейінде, 60 см қашықтықта және бүйір жарықпен реттелді.'
                  : 'Қауіпсіз жұмыс үшін 60 см қашықтықты, көз деңгейін және бүйірлік жарықты таңдаңыз.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* CIA Triad Interactive Defense */
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {incidents.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onInteract();
                  setIncIdx(idx);
                  setPickedPillar(null);
                  setPickedDef(null);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                  incIdx === idx
                    ? 'aurora-cosmic-card border-transparent text-white shadow-sm'
                    : 'bg-white border-slate-200 text-[#0f1b4d] hover:border-blue-300'
                }`}
              >
                {idx + 1}. {item.title}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-5 space-y-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-200 mb-1">
                Инцидент сценарийі
              </div>
              <h4 className="text-base font-extrabold">{inc.title}</h4>
              <p className="text-sm text-white/90 mt-1 leading-relaxed">{inc.desc}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/10 border border-white/20 p-3.5 space-y-2">
                <div className="text-xs font-bold text-cyan-200">1-қадам: Қай қасиет бұзылды?</div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['confidentiality', 'Құпиялылық'],
                      ['integrity', 'Тұтастық'],
                      ['availability', 'Қолжетімділік'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        onInteract();
                        setPickedPillar(id);
                      }}
                      className={`min-h-[40px] px-2 rounded-lg border text-xs font-bold cursor-pointer transition-all ${
                        pickedPillar === id
                          ? id === inc.pillar
                            ? 'bg-emerald-500 border-emerald-300 text-white'
                            : 'bg-rose-500 border-rose-300 text-white'
                          : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-white/10 border border-white/20 p-3.5 space-y-2">
                <div className="text-xs font-bold text-cyan-200">2-қадам: Қорғаныс шарасын таңдаңыз</div>
                <div className="space-y-1.5">
                  {inc.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onInteract();
                        setPickedDef(opt.id);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-all ${
                        pickedDef === opt.id
                          ? opt.id === inc.defense
                            ? 'bg-emerald-500 border-emerald-300 text-white'
                            : 'bg-rose-500 border-rose-300 text-white'
                          : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {incSolved && (
              <div className="rounded-xl bg-emerald-500/20 border border-emerald-300/40 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-300" />
                <span>Дұрыс! {inc.tip}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   1. КИБЕРҚАУІПСІЗДІК ЖӘНЕ КИБЕРМӘДЕНИЕТ
   ============================================================================ */
export function Lesson1Lab({ onInteract }: LabUnitProps) {
  const [tab, setTab] = useState<'pw' | 'phish'>('pw');
  const [pw, setPw] = useState('Qazaq2025!');
  const [twoFA, setTwoFA] = useState(true);
  const [simResult, setSimResult] = useState<'idle' | 'blocked' | 'breached' | 'safe'>('idle');

  const hasUpper = /[A-ZА-ЯӘІҢҒҮҰҚӨҺ]/.test(pw);
  const hasLower = /[a-zа-яәіңғүұқөһ]/.test(pw);
  const hasDigit = /\d/.test(pw);
  const hasSym = /[^a-zA-Zа-яА-ЯәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9]/.test(pw);
  const pwScore = Math.min(
    100,
    pw.length * 6 + (hasUpper ? 15 : 0) + (hasLower ? 10 : 0) + (hasDigit ? 15 : 0) + (hasSym ? 20 : 0)
  );
  const crackTime =
    pwScore >= 85 ? '400+ жыл' : pwScore >= 60 ? '3 ай' : pwScore >= 35 ? '4 сағат' : '2 секунд';

  const mails = [
    {
      id: '1',
      from: 'bonus@mail-verify.ru',
      subject: 'ШҰҒЫЛ: 500 000 ₸ сыйақы — 5 минут қалды!',
      urlShown: 'kaspi-bonus.kz/get',
      urlReal: 'http://steal-card-data.ru/login.php',
      isPhishing: true,
      clue: 'Шұғыл қысым, карта дерегін сұрау және жалған .ru домені.',
    },
    {
      id: '2',
      from: 'noreply@egov.kz',
      subject: 'Өтініш мәртебесі жаңартылды',
      urlShown: 'Сілтеме жоқ (egov.kz өзіңіз кіріңіз)',
      urlReal: 'egov.kz (ресми портал)',
      isPhishing: false,
      clue: 'Ресми .kz домені, құпиясөз немесе карта сұрамайды.',
    },
    {
      id: '3',
      from: 'support@eg0v-auth.top',
      subject: 'ЭЦҚ кілтіңіз бүгін бұғатталады!',
      urlShown: 'https://egov.kz/security',
      urlReal: 'https://eg0v-auth.top/panel',
      isPhishing: true,
      clue: '«eg0v» нөл әрпімен алмастырылған және күмәнді .top домені.',
    },
  ];
  const [mailIdx, setMailIdx] = useState(0);
  const [urlChecked, setUrlChecked] = useState(false);
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const mail = mails[mailIdx];

  return (
    <div className="space-y-4">
      <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/80 gap-1">
        <button
          type="button"
          onClick={() => setTab('pw')}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
            tab === 'pw' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>Құпиясөз және 2FA шабуылы</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('phish')}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
            tab === 'phish' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>Фишинг пошта инспекторы</span>
        </button>
      </div>

      {tab === 'pw' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl bg-slate-50/90 border border-blue-100 p-4 space-y-3">
            <label className="block text-xs font-extrabold text-[#0f1b4d]">
              Құпиясөзді енгізіп тексеріңіз:
            </label>
            <input
              type="text"
              value={pw}
              onChange={(e) => {
                onInteract();
                setPw(e.target.value);
                setSimResult('idle');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 bg-white font-mono text-sm font-bold text-[#0f1b4d]"
            />
            <div className="flex flex-wrap gap-1.5">
              {['123456', 'Astana2025', 'K#9mP!x2026q'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    onInteract();
                    setPw(preset);
                    setSimResult('idle');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-mono font-semibold text-slate-700 hover:border-blue-400 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="pt-2 space-y-1.5">
              <div className="flex justify-between text-xs font-bold tabular-nums">
                <span>Беріктік: {pwScore}%</span>
                <span className="text-blue-700">Бұзу уақыты: {crackTime}</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    pwScore >= 75 ? 'bg-emerald-500' : pwScore >= 45 ? 'bg-amber-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${pwScore}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold pt-1">
              {[
                ['Бас әріп (A-Z)', hasUpper],
                ['Кіші әріп (a-z)', hasLower],
                ['Сан (0-9)', hasDigit],
                ['Арнайы таңба (!@#)', hasSym],
              ].map(([lbl, ok]) => (
                <div key={String(lbl)} className={ok ? 'text-emerald-700' : 'text-slate-400'}>
                  {ok ? '✔' : '○'} {lbl}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-200 uppercase tracking-wider">
                  2FA Қорғаныс тесті
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onInteract();
                    setTwoFA((v) => !v);
                    setSimResult('idle');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    twoFA ? 'bg-emerald-500 text-white' : 'bg-white/15 text-white/80'
                  }`}
                >
                  2FA: {twoFA ? 'Қосулы' : 'Өшірулі'}
                </button>
              </div>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                Егер хакер құпиясөзді тапқан жағдайда, екі факторлы аутентификация (2FA) аккаунтты қалай қорғайтынын тексеріңіз.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onInteract();
                if (pwScore >= 80) setSimResult('safe');
                else if (twoFA) setSimResult('blocked');
                else setSimResult('breached');
              }}
              className="min-h-[44px] w-full rounded-xl bg-white text-[#0f1b4d] font-extrabold text-xs sm:text-sm hover:bg-cyan-50 cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <Smartphone className="w-4 h-4 text-blue-700" />
              <span>Бұзу әрекетін сынау</span>
            </button>

            {simResult !== 'idle' && (
              <div
                className={`rounded-xl p-3 text-xs font-semibold border ${
                  simResult === 'breached'
                    ? 'bg-rose-500/25 border-rose-300/40 text-rose-100'
                    : 'bg-emerald-500/25 border-emerald-300/40 text-emerald-100'
                }`}
              >
                {simResult === 'safe' &&
                  'Күрделі құпиясөз! Brute-force шабуылына төтеп берді.'}
                {simResult === 'blocked' &&
                  'Құпиясөз әлсіздеу болса да, 2FA (SMS/Authenticator коды) шабуылды тоқтатты!'}
                {simResult === 'breached' &&
                  'Қауіпті! Құпиясөз әлсіз және 2FA өшірулі — аккаунт бұзылды.'}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-blue-100 bg-slate-50/70 p-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {mails.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onInteract();
                  setMailIdx(idx);
                  setUrlChecked(false);
                  setVerdict(null);
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  mailIdx === idx ? 'aurora-cosmic-card border-transparent text-white' : 'bg-white border-slate-200 text-[#0f1b4d]'
                }`}
              >
                Хат #{idx + 1}: {m.from}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-white border border-blue-100 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div>
                <div className="text-sm font-extrabold text-[#0f1b4d]">{mail.subject}</div>
                <div className="font-mono text-xs text-slate-500">Жіберуші: {mail.from}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  setUrlChecked(true);
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-bold text-blue-800 hover:bg-blue-100 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Сілтемені тексеру</span>
              </button>
            </div>

            <div className="text-xs sm:text-sm text-slate-700">
              Көрсетілген сілтеме: <span className="font-mono font-bold text-blue-700">{mail.urlShown}</span>
            </div>

            {urlChecked && (
              <div className="rounded-xl bg-slate-900 text-cyan-200 px-3.5 py-2.5 font-mono text-xs">
                Нақты мақсатты URL: {mail.urlReal}
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  setVerdict(true);
                }}
                className="min-h-[40px] px-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold text-xs hover:bg-rose-100 cursor-pointer"
              >
                Бұл фишинг (Қауіпті)
              </button>
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  setVerdict(false);
                }}
                className="min-h-[40px] px-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs hover:bg-emerald-100 cursor-pointer"
              >
                Қауіпсіз ресми хат
              </button>
            </div>

            {verdict !== null && (
              <div
                className={`rounded-xl p-3 text-xs font-semibold ${
                  verdict === mail.isPhishing
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-rose-50 text-rose-900 border border-rose-200'
                }`}
              >
                {verdict === mail.isPhishing ? '✔ Дұрыс анықтадыңыз! ' : '✖ Қайта тексеріңіз: '}
                {mail.clue}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   2. ЖАСАНДЫ ИНТЕЛЛЕКТ НЕГІЗДЕРІ (k-NN КЛАССИФИКАТОР + ПРОМПТ)
   ============================================================================ */
export function Lesson2Lab({ onInteract }: LabUnitProps) {
  const [pts, setPts] = useState<{ x: number; y: number; cls: 'A' | 'B' }[]>([
    { x: 22, y: 74, cls: 'A' },
    { x: 32, y: 64, cls: 'A' },
    { x: 38, y: 78, cls: 'A' },
    { x: 28, y: 54, cls: 'A' },
    { x: 66, y: 34, cls: 'B' },
    { x: 76, y: 24, cls: 'B' },
    { x: 82, y: 40, cls: 'B' },
    { x: 70, y: 20, cls: 'B' },
  ]);
  const [probe, setProbe] = useState({ x: 50, y: 50 });
  const [kVal, setKVal] = useState<1 | 3 | 5>(3);
  const [hallucinationPick, setHallucinationPick] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const sorted = pts
    .map((p, i) => ({
      ...p,
      i,
      d: Math.hypot(p.x - probe.x, p.y - probe.y),
    }))
    .sort((a, b) => a.d - b.d);

  const neighbors = sorted.slice(0, kVal);
  const countA = neighbors.filter((n) => n.cls === 'A').length;
  const countB = neighbors.filter((n) => n.cls === 'B').length;
  const predicted = countA >= countB ? 'A' : 'B';

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    onInteract();
    const x = Math.round(Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.round(Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100)));
    setProbe({ x, y });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-5 items-start">
      <div className="rounded-2xl bg-slate-950 text-white p-4 space-y-3 border border-indigo-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-cyan-200 inline-flex items-center gap-1.5">
            <Brain className="w-4 h-4" />
            <span>k-NN Машиналық оқыту картасы</span>
          </div>
          <div className="inline-flex gap-1 bg-white/10 p-1 rounded-lg">
            {([1, 3, 5] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  onInteract();
                  setKVal(k);
                }}
                className={`px-2.5 py-1 rounded-md font-mono text-xs font-bold cursor-pointer ${
                  kVal === k ? 'bg-cyan-400 text-[#0f1b4d]' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                K={k}
              </button>
            ))}
          </div>
        </div>

        <svg
          ref={svgRef}
          viewBox="0 0 100 100"
          onClick={handleCanvasClick}
          className="w-full h-56 rounded-xl bg-slate-900 border border-white/15 cursor-crosshair"
        >
          {[25, 50, 75].map((g) => (
            <g key={g} opacity="0.18">
              <line x1={g} y1="0" x2={g} y2="100" stroke="#94a3b8" strokeWidth="0.4" />
              <line x1="0" y1={g} x2="100" y2={g} stroke="#94a3b8" strokeWidth="0.4" />
            </g>
          ))}

          {neighbors.map((n) => (
            <line
              key={n.i}
              x1={probe.x}
              y1={probe.y}
              x2={n.x}
              y2={n.y}
              stroke="#22d3ee"
              strokeWidth="0.8"
              strokeDasharray="1.8 1.5"
            />
          ))}

          {pts.map((p, idx) => (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r="3"
              fill={p.cls === 'A' ? '#38bdf8' : '#a855f7'}
              stroke="#ffffff"
              strokeWidth="0.7"
            />
          ))}

          <circle
            cx={probe.x}
            cy={probe.y}
            r="3.8"
            fill={predicted === 'A' ? '#38bdf8' : '#a855f7'}
            stroke="#fde047"
            strokeWidth="1.2"
          />
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-white/80">Картаның кез келген жерін басып нүктені жылжытыңыз</span>
          <span className="font-mono font-bold text-cyan-200 tabular-nums">
            Болжам: {predicted} ({countA} A · {countB} B)
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-2.5">
          <div className="text-xs font-extrabold text-[#0f1b4d]">ЖИ-ді оқыту нүктесін қосу</div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onInteract();
                setPts((prev) => [...prev, { x: probe.x, y: probe.y, cls: 'A' }]);
              }}
              className="px-3 py-2 rounded-xl bg-sky-100 text-sky-900 font-bold text-xs hover:bg-sky-200 cursor-pointer"
            >
              + «A» класына қосу
            </button>
            <button
              type="button"
              onClick={() => {
                onInteract();
                setPts((prev) => [...prev, { x: probe.x, y: probe.y, cls: 'B' }]);
              }}
              className="px-3 py-2 rounded-xl bg-violet-100 text-violet-900 font-bold text-xs hover:bg-violet-200 cursor-pointer"
            >
              + «B» класына қосу
            </button>
            <button
              type="button"
              onClick={() => {
                onInteract();
                setPts(pts.slice(0, 8));
              }}
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
            >
              Қалпына келтіру
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-2.5">
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            ЖИ галлюцинациясын (қате фактіні) табыңыз:
          </div>
          {[
            {
              id: 'c1',
              text: '1. Жасанды интеллект үлкен деректер негізінде заңдылықтарды анықтайды.',
              err: false,
            },
            {
              id: 'c2',
              text: '2. Тьюринг тесті 1995 жылы Google компаниясы тарапынан ойлап табылды.',
              err: true,
            },
            {
              id: 'c3',
              text: '3. Оқуда ЖИ жауаптарын оқулықпен салыстырып тексеру маңызды.',
              err: false,
            },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                onInteract();
                setHallucinationPick(c.id);
              }}
              className={`w-full text-left p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                hallucinationPick === c.id
                  ? c.err
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                    : 'bg-rose-50 border-rose-300 text-rose-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
              }`}
            >
              {c.text}
            </button>
          ))}
          {hallucinationPick === 'c2' && (
            <p className="text-xs font-bold text-emerald-700">
              ✔ Дұрыс! Тьюринг тестін Алан Тьюринг 1950 жылы ұсынған.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. BLOCKCHAIN ТЕХНОЛОГИЯСЫ (ТІЗБЕК + МАЙНИНГ + СМАРТ-КЕЛІСІМШАРТ)
   ============================================================================ */
function blockHash(id: number, prev: string, data: string, nonce: number) {
  return (Number(hashStr(`${id}|${prev}|${data}|${nonce}`)) >>> 0)
    .toString(16)
    .padStart(8, '0');
}

function mineNonce(id: number, prev: string, data: string) {
  for (let n = 0; n < 4000; n++) {
    if (blockHash(id, prev, data, n).startsWith('0')) return n;
  }
  return 0;
}

export function Lesson3Lab({ onInteract }: LabUnitProps) {
  const initBlocks = () => {
    const texts = ['Диплом #KZ-101 берілді', 'Сертификат #IT-204 расталды', 'Баға: 95 балл тіркелді'];
    const out: { id: number; data: string; nonce: number; prev: string }[] = [];
    let prev = '00000000';
    texts.forEach((data, idx) => {
      const nonce = mineNonce(idx + 1, prev, data);
      out.push({ id: idx + 1, data, nonce, prev });
      prev = blockHash(idx + 1, prev, data, nonce);
    });
    return out;
  };

  const [blocks, setBlocks] = useState(initBlocks);
  const [paid, setPaid] = useState(true);
  const [seat, setSeat] = useState(true);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-slate-600">
          Кез келген блоктың мәтінін өзгертіп көріңіз — хэш пен тізбек қалай бұзылатынын бақылаңыз
        </div>
        <button
          type="button"
          onClick={() => {
            onInteract();
            setBlocks(initBlocks());
          }}
          className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-[#0f1b4d] hover:bg-slate-200 inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Тізбекті қалпына келтіру</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {blocks.map((b, idx) => {
          const expectedPrev =
            idx === 0
              ? '00000000'
              : blockHash(blocks[idx - 1].id, blocks[idx - 1].prev, blocks[idx - 1].data, blocks[idx - 1].nonce);
          const curHash = blockHash(b.id, b.prev, b.data, b.nonce);
          const valid = b.prev === expectedPrev && curHash.startsWith('0');

          return (
            <div
              key={b.id}
              className={`rounded-2xl p-4 border-2 space-y-2.5 transition-all ${
                valid ? 'bg-emerald-50/60 border-emerald-300' : 'bg-rose-50/70 border-rose-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-extrabold text-[#0f1b4d]">БЛОК #{b.id}</span>
                <span className={`text-xs font-bold ${valid ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {valid ? '✔ Жарамды' : '✖ Бұзылды'}
                </span>
              </div>

              <input
                type="text"
                value={b.data}
                onChange={(e) => {
                  onInteract();
                  const val = e.target.value;
                  setBlocks((prev) => prev.map((x, j) => (j === idx ? { ...x, data: val } : x)));
                }}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#0f1b4d]"
              />

              <div className="font-mono text-[11px] text-slate-600 space-y-0.5 tabular-nums">
                <div>Prev: {b.prev}</div>
                <div className="font-bold text-[#0f1b4d]">Hash: {curHash}</div>
                <div>Nonce: {b.nonce}</div>
              </div>

              {!valid && (
                <button
                  type="button"
                  onClick={() => {
                    onInteract();
                    setBlocks((prev) => {
                      const next = [...prev];
                      let prevH =
                        idx === 0
                          ? '00000000'
                          : blockHash(next[idx - 1].id, next[idx - 1].prev, next[idx - 1].data, next[idx - 1].nonce);
                      const newNonce = mineNonce(next[idx].id, prevH, next[idx].data);
                      next[idx] = { ...next[idx], prev: prevH, nonce: newNonce };
                      return next;
                    });
                  }}
                  className="w-full py-2 rounded-xl aurora-cosmic-card text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Pickaxe className="w-3.5 h-3.5" />
                  <span>Майнинг (Nonce табу)</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Smart Contract Mini Executor */}
      <div className="rounded-2xl bg-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-bold text-cyan-300 font-mono">
            IF (Төлем == true AND Орын == true) → Билет беру
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onInteract();
                setPaid((v) => !v);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                paid ? 'bg-emerald-500 text-white' : 'bg-white/15 text-white/80'
              }`}
            >
              Төлем: {paid ? 'Төленді' : 'Жоқ'}
            </button>
            <button
              type="button"
              onClick={() => {
                onInteract();
                setSeat((v) => !v);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                seat ? 'bg-emerald-500 text-white' : 'bg-white/15 text-white/80'
              }`}
            >
              Орын: {seat ? 'Бар' : 'Толы'}
            </button>
          </div>
        </div>
        <div
          className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm ${
            paid && seat ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40' : 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
          }`}
        >
          {paid && seat ? '✔ Смарт-келісімшарт: Билет автоматты берілді' : '✖ Шарт орындалмады — қаражат қайтарылды'}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. ЭЛЕКТРОНДЫҚ ҮКІМЕТ (eGov.kz ПОРТАЛ + G2C/G2B/G2G)
   ============================================================================ */
export function Lesson4Lab({ onInteract }: LabUnitProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [urlError, setUrlError] = useState('');
  const [iin, setIin] = useState('060512500418');
  const [ecpSigned, setEcpSigned] = useState(false);
  const [service, setService] = useState('Мекенжай анықтамасы');
  const [govType, setGovType] = useState<'G2C' | 'G2B' | 'G2G'>('G2C');

  const sigHash = (Number(hashStr(`${iin}|${service}`)) >>> 0).toString(16).toUpperCase().padStart(8, '0');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5 items-start">
      <div className="rounded-2xl border border-blue-100 bg-slate-50/80 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
            <Landmark className="w-4 h-4 text-blue-700" />
            <span>eGov.kz Қызмет алу симуляторы · {step}/3-қадам</span>
          </div>
          {step > 1 && (
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setEcpSigned(false);
                setUrlError('');
              }}
              className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
            >
              Басынан бастау
            </button>
          )}
        </div>

        {step === 1 && (
          <div className="space-y-3 bg-white rounded-xl p-4 border border-blue-100">
            <div className="text-xs font-bold text-slate-600">
              Ресми Электрондық үкімет порталының мекенжайын таңдаңыз:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {['http://egov-bonus.top', 'https://egov.kz', 'https://eg0v-kz.ru'].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    onInteract();
                    if (u === 'https://egov.kz') {
                      setUrlError('');
                      setStep(2);
                    } else {
                      setUrlError(`${u} — жалған фишингтік сайт!`);
                    }
                  }}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 hover:border-blue-400 font-mono text-xs font-bold text-[#0f1b4d] cursor-pointer"
                >
                  {u}
                </button>
              ))}
            </div>
            {urlError && <div className="text-xs font-bold text-rose-600">{urlError}</div>}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3 bg-white rounded-xl p-4 border border-blue-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-xs font-bold text-[#0f1b4d] space-y-1">
                <span>ЖСН (12 цифр)</span>
                <input
                  type="text"
                  maxLength={12}
                  value={iin}
                  onChange={(e) => setIin(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3 py-2 rounded-xl border border-blue-200 font-mono text-sm"
                />
              </label>
              <label className="text-xs font-bold text-[#0f1b4d] space-y-1">
                <span>Қызмет түрі</span>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-blue-200 text-xs font-semibold bg-white"
                >
                  <option>Мекенжай анықтамасы</option>
                  <option>Сотталмағандығы туралы анықтама</option>
                  <option>Студенттік мәртебе анықтамасы</option>
                </select>
              </label>
            </div>
            <button
              type="button"
              onClick={() => {
                onInteract();
                if (iin.length === 12) {
                  setEcpSigned(true);
                  setStep(3);
                }
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl aurora-cosmic-card text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>ЭЦҚ-мен қол қойып, анықтама алу</span>
            </button>
          </div>
        )}

        {step === 3 && ecpSigned && (
          <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-white border-2 border-emerald-300 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-emerald-800 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>ЭЦҚ-мен расталған цифрлық құжат</span>
              </span>
              <span className="font-mono text-xs font-bold text-slate-500">QR-{sigHash}</span>
            </div>
            <div className="text-sm font-extrabold text-[#0f1b4d]">{service}</div>
            <div className="font-mono text-xs text-slate-600">ЖСН: {iin} · Хэш: {sigHash}</div>
          </div>
        )}
      </div>

      {/* G2C / G2B / G2G Explorer */}
      <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-4 space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-cyan-200">
          Электрондық үкімет модельдері
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(['G2C', 'G2B', 'G2G'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                onInteract();
                setGovType(g);
              }}
              className={`min-h-[40px] rounded-xl font-mono text-xs font-extrabold cursor-pointer transition-all ${
                govType === g ? 'bg-white text-[#0f1b4d]' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="rounded-xl bg-white/10 border border-white/20 p-3.5 text-xs sm:text-sm leading-relaxed space-y-1.5">
          <div className="font-extrabold text-cyan-200 inline-flex items-center gap-1.5">
            {govType === 'G2C' ? <User className="w-4 h-4" /> : govType === 'G2B' ? <Building2 className="w-4 h-4" /> : <Landmark className="w-4 h-4" />}
            <span>
              {govType === 'G2C'
                ? 'Мемлекет ↔ Азамат (Citizen)'
                : govType === 'G2B'
                  ? 'Мемлекет ↔ Бизнес (Business)'
                  : 'Мемлекет ↔ Мемлекет (Government)'}
            </span>
          </div>
          <p className="text-white/90">
            {govType === 'G2C'
              ? 'Азаматтарға онлайн анықтама, паспорт, жәрдемақы және салық қызметтерін кезексіз алу.'
              : govType === 'G2B'
                ? 'Кәсіпкерлер үшін ЖШС/ЖК тіркеу, лицензия рәсімдеу және электронды салық есептілігі.'
                : 'Министрліктер мен мекемелер арасындағы ақпараттық жүйелердің автоматты дерек алмасуы.'}
          </p>
        </div>
      </div>
    </div>
  );
}
