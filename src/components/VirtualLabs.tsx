import { useState, useRef } from 'react';
import { hashStr } from '../utils/storage';

interface LabProps {
  lessonIndex: number;
  onInteract: () => void;
}

export function hasVirtualLab(lessonIndex: number): boolean {
  return [0, 1, 2, 3, 4, 7, 11, 14, 27, 28].includes(lessonIndex);
}

/* ==================== 0. ЭРГОНОМИКА ЗЕРТХАНАСЫ ==================== */
function ErgonomicsLab({ onInteract }: { onInteract: () => void }) {
  const [dist, setDist] = useState(35);
  const [knee, setKnee] = useState(115);
  const [minutes, setMinutes] = useState(100);
  const [light, setLight] = useState<'back' | 'side' | 'dark'>('back');
  const [checked, setChecked] = useState<{
    index: number;
    tips: string[];
    isGood: boolean;
  } | null>(null);

  const C = { ok: '#12b7a6', w: '#f59e0b', b: '#ef4444' };
  const NM = { ok: 'Норма', w: 'Жуық', b: 'Түзетіңіз' };
  const rd = Math.PI / 180;
  const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const zoneStatus = (v: number, lo: number, hi: number, m: number): 'ok' | 'w' | 'b' =>
    v >= lo && v <= hi ? 'ok' : v >= lo - m && v <= hi + m ? 'w' : 'b';

  const HX = 118;
  const sn = Math.sin(knee * rd);
  const cs = Math.cos(knee * rd);
  const K: [number, number] = [HX + 72 * sn, 216];
  const H: [number, number] = [HX, 216 + 72 * cs];
  const F: [number, number] = [K[0], 300];

  const bt =
    4 +
    (dist > 70 ? (dist - 70) * 0.7 : 0) -
    (dist < 50 ? (50 - dist) * 0.25 : 0) +
    (minutes > 45 ? (minutes - 45) * 0.28 : 0);
  const sl = minutes > 45 ? (minutes - 45) * 0.22 : 0;
  const B = bt * rd;
  const dx = Math.sin(B);
  const dy = -Math.cos(B);
  const N: [number, number] = [H[0] + 112 * dx, H[1] + 112 * dy];
  const Sh: [number, number] = [H[0] + 88 * dx, H[1] + 88 * dy];
  const mid: [number, number] = [H[0] + 56 * dx - sl * Math.cos(B), H[1] + 56 * dy - sl * Math.sin(B)];
  const ga = (bt + 8 + (dist > 70 ? 6 : 0)) * rd;
  const E: [number, number] = [N[0] + 30 * Math.sin(ga), N[1] - 30 * Math.cos(ga)];
  const eye: [number, number] = [E[0] + 9, E[1] - 2];
  const M = eye[0] + dist * 4;
  const ang = Math.atan2(112 - eye[1], M - eye[0]) / rd;
  const ge = Math.max(0, Math.abs(ang - 10) - 8);

  const eyeStrain = clamp(
    (dist < 50 ? (50 - dist) * 2.2 : dist > 70 ? (dist - 70) * 1.6 : 0) +
      (light === 'back' ? 34 : light === 'dark' ? 26 : 0) +
      (minutes > 45 ? (minutes - 45) * 0.5 : 0) +
      ge * 1.1
  );
  const spineHealth = clamp(
    100 -
      (knee < 90 ? (90 - knee) * 1.5 : knee > 100 ? (knee - 100) * 1.5 : 0) -
      (minutes > 45 ? (minutes - 45) * 0.7 : 0) -
      (dist > 70 ? (dist - 70) * 0.8 : 0) -
      ge * 0.9
  );
  const index = Math.round((spineHealth + 100 - eyeStrain) / 2);

  const sd = zoneStatus(dist, 50, 70, 10);
  const sk = zoneStatus(knee, 90, 100, 10);
  const sw: 'ok' | 'w' | 'b' = light === 'side' ? 'ok' : light === 'dark' ? 'w' : 'b';
  const stt: 'ok' | 'w' | 'b' = minutes <= 45 ? 'ok' : minutes <= 75 ? 'w' : 'b';
  const ss: 'ok' | 'w' | 'b' = spineHealth >= 75 ? 'ok' : spineHealth >= 50 ? 'w' : 'b';
  const sg: 'ok' | 'w' | 'b' = ge === 0 ? 'ok' : ge < 8 ? 'w' : 'b';
  const se: 'ok' | 'w' | 'b' = eyeStrain <= 25 ? 'ok' : eyeStrain <= 55 ? 'w' : 'b';
  const ixStatus: 'ok' | 'w' | 'b' = index >= 90 ? 'ok' : index >= 65 ? 'w' : 'b';

  const cd = C[sd];
  const ck = C[sk];
  const cw = C[sw];
  const ct = C[stt];
  const cs2 = C[ss];
  const cg = C[sg];

  const f = (n: number) => n.toFixed(1);
  const polyPts = (arr: [number, number][]) => arr.map((p) => `${f(p[0])},${f(p[1])}`).join(' ');
  const gz = (a: number): [number, number] => [
    eye[0] + Math.hypot(M - eye[0], 112 - eye[1]) * Math.cos(a * rd),
    eye[1] + Math.hypot(M - eye[0], 112 - eye[1]) * Math.sin(a * rd),
  ];
  const g1 = gz(ang + 14);
  const g2 = gz(ang - 14);
  const hand: [number, number] = [Sh[0] + 85, 190];
  const el2: [number, number] = [Sh[0] + 26, Sh[1] + 46];
  const p1: [number, number] = [K[0] + 24 * -sn, K[1] + 24 * cs];

  const handleCheck = () => {
    onInteract();
    const tips: string[] = [];
    if (sd === 'b' || sd === 'w') {
      tips.push(
        dist < 50
          ? 'Мониторға тым жақынсыз: қашықтықты 50–70 см-ге дейін ұлғайтыңыз.'
          : 'Монитор тым алыс, денені алға еңкейтуге тура келеді: оны 50–70 см-ге жақындатыңыз.'
      );
    }
    if (sk !== 'ok') {
      tips.push(
        knee < 90
          ? 'Орындық тым төмен: тізе бұрышын 90°–100°-қа дейін көтеріңіз.'
          : 'Орындық тым биік, аяқ керіліп тұр: тізе бұрышын 90°–100°-қа дейін төмендетіңіз.'
      );
    }
    if (sg !== 'ok' && sk === 'ok') {
      tips.push('Экран көз деңгейіне сәйкес емес: орындық биіктігі мен қашықтықты қайта реттеңіз.');
    }
    if (light === 'back') {
      tips.push('Терезе арқада тұр, сондықтан экранда шағылыс пайда болады: терезені бүйірден орналастырыңыз.');
    }
    if (light === 'dark') {
      tips.push('Қараңғы бөлмеде экран көзді тез шаршатады: бүйірден түсетін жарық қосыңыз.');
    }
    if (minutes > 45) {
      tips.push('Үзіліссіз жұмыс 45 минуттан асты: үзіліс жасап, 20-20-20 ережесімен көзге жаттығу жасаңыз.');
    }
    setChecked({ index, tips, isGood: index >= 90 });
  };

  const handleReset = () => {
    onInteract();
    setDist(60);
    setKnee(95);
    setMinutes(30);
    setLight('side');
    setChecked(null);
  };

  const pillBadge = (st: 'ok' | 'w' | 'b') => (
    <span
      className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full text-white"
      style={{ backgroundColor: C[st] }}
    >
      {NM[st]}
    </span>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: 'Көзге түсетін салмақ', val: eyeStrain, st: se },
          { label: 'Омыртқа күйі', val: spineHealth, st: ss },
          { label: 'Эргономика индексі', val: index, st: ixStatus },
        ].map((m) => (
          <div key={m.label} className="bg-slate-50 border border-blue-100 rounded-2xl p-3.5">
            <div className="text-xs font-semibold text-slate-500">{m.label}</div>
            <div className="text-2xl font-extrabold text-[#0f1b4d] tabular-nums my-1">
              {Math.round(m.val)}%
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.round(m.val)}%`, backgroundColor: C[m.st] }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-blue-100 bg-gradient-to-br from-sky-50 to-blue-50/70 p-2">
          <svg viewBox="0 0 560 340" className="w-full h-auto block">
            <defs>
              <linearGradient id="ergScreenGrad" x1="0" x2="1">
                <stop offset="0" stopColor="#9fd0ff" />
                <stop offset="1" stopColor="#2f7bff" />
              </linearGradient>
              <linearGradient id="ergDeskGrad" x1="0" y1="0" y2="1">
                <stop offset="0" stopColor="#fff" />
                <stop offset="1" stopColor="#cfe2ff" />
              </linearGradient>
              <filter id="ergGlow">
                <feGaussianBlur stdDeviation="7" />
              </filter>
            </defs>

            <line x1="0" y1="300" x2="560" y2="300" stroke="#9db9ea" strokeWidth="1.5" />

            {light === 'back' && (
              <>
                <rect x="6" y="28" width="24" height="146" rx="5" fill="#e8f4ff" stroke={cw} strokeWidth="2.5" />
                <polygon points={`30,50 30,150 ${f(M - 6)},138 ${f(M - 6)},86`} fill={cw} opacity="0.2" />
                <circle cx={f(M - 9)} cy="104" r="11" fill={cw} opacity="0.6" filter="url(#ergGlow)" />
                <text x="36" y="24" fontSize="12" fill={cw} fontWeight="700">Шағылыс</text>
              </>
            )}
            {light === 'side' && (
              <>
                <rect x="230" y="10" width="150" height="14" rx="6" fill="#e8f4ff" stroke={cw} strokeWidth="2.5" />
                <polygon points="240,24 370,24 330,196 220,196" fill={cw} opacity="0.13" />
              </>
            )}
            {light === 'dark' && (
              <rect x="230" y="10" width="150" height="14" rx="6" fill="none" stroke={cw} strokeWidth="2" strokeDasharray="5 4" />
            )}

            <rect x="175" y="196" width="375" height="10" rx="5" fill="url(#ergDeskGrad)" stroke="#8fb0ea" />
            <rect x="300" y="206" width="7" height="94" fill="#b9cff3" />
            <rect x="520" y="206" width="8" height="94" fill="#b9cff3" />
            <rect x={f(hand[0] - 26)} y="189" width="72" height="7" rx="3" fill="#a9c6f2" />

            <line x1={f(H[0] - 24)} y1={f(H[1] + 6)} x2={f(H[0] - 36)} y2={f(H[1] - 114)} stroke="#a9c6f2" strokeWidth="7" strokeLinecap="round" />
            <line x1={f(H[0] - 22)} y1={f(H[1] + 10)} x2={f(H[0] + 52)} y2={f(H[1] + 8)} stroke={ck} strokeWidth="9" strokeLinecap="round" />
            <line x1={f(H[0] + 14)} y1={f(H[1] + 14)} x2={f(H[0] + 14)} y2="290" stroke="#a9c6f2" strokeWidth="6" />
            <line x1={f(H[0] - 26)} y1="292" x2={f(H[0] + 54)} y2="292" stroke="#a9c6f2" strokeWidth="5" strokeLinecap="round" />

            <polyline points={polyPts([H, K, F])} fill="none" stroke={ck} strokeWidth="14" opacity="0.18" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={polyPts([H, K, F, [F[0] + 24, 300]])} fill="none" stroke={ck} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

            <path d={`M${f(p1[0])} ${f(p1[1])}A24 24 0 0 0 ${f(K[0])} ${f(K[1] + 24)}`} fill="none" stroke={ck} strokeWidth="2.5" />
            <text x={f(K[0] - 42)} y={f(K[1] + 24)} fontSize="12" fontWeight="700" fill={ck}>{knee}°</text>

            <polyline points={polyPts([Sh, el2, hand])} fill="none" stroke="#7da2e8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
            <path d={`M${f(H[0])} ${f(H[1])}Q${f(mid[0])} ${f(mid[1])} ${f(N[0])} ${f(N[1])}`} fill="none" stroke={cs2} strokeWidth="18" opacity="0.16" strokeLinecap="round" />
            <path d={`M${f(H[0])} ${f(H[1])}Q${f(mid[0])} ${f(mid[1])} ${f(N[0])} ${f(N[1])}`} fill="none" stroke={cs2} strokeWidth="5" strokeLinecap="round" />

            <line x1={f(N[0])} y1={f(N[1])} x2={f(E[0])} y2={f(E[1])} stroke={cs2} strokeWidth="4" />
            <circle cx={f(E[0])} cy={f(E[1])} r="15" fill="#fff" fillOpacity="0.85" stroke={cg} strokeWidth="3" />
            <circle cx={f(eye[0])} cy={f(eye[1])} r="3.5" fill={cg} />

            {[H, Sh, K, F].map((p, idx) => (
              <circle key={idx} cx={f(p[0])} cy={f(p[1])} r="5" fill="#fff" stroke={cs2} strokeWidth="2.5" />
            ))}

            {light === 'dark' && <rect width="560" height="300" fill="#0d2150" opacity="0.42" />}

            <polygon points={polyPts([eye, g1, g2])} fill={cg} opacity="0.16" />
            <line x1={f(eye[0])} y1={f(eye[1])} x2={f(M)} y2="112" stroke={cg} strokeWidth="2" strokeDasharray="6 5" />
            <text x={f(eye[0] + 36)} y={f(eye[1] - 12)} fontSize="12" fontWeight="700" fill={cg}>
              Көру бұрышы {Math.round(ang)}°
            </text>

            <rect x={f(M - 6)} y="80" width="12" height="64" rx="4" fill={cd} opacity="0.55" filter="url(#ergGlow)" />
            <rect x={f(M - 6)} y="80" width="12" height="64" rx="4" fill="url(#ergScreenGrad)" stroke={cd} strokeWidth="2.5" />
            <line x1={f(M + 6)} y1="144" x2={f(M + 6)} y2="196" stroke="#8fb0ea" strokeWidth="6" />
            <rect x={f(M - 14)} y="192" width="40" height="5" rx="2" fill="#8fb0ea" />

            <rect x={f(eye[0] + 200)} y="254" width="80" height="9" rx="4" fill={C.ok} opacity="0.25" />
            <line x1={f(eye[0])} y1="258" x2={f(M)} y2="258" stroke={cd} strokeWidth="3" strokeLinecap="round" />
            <circle cx={f(M)} cy="258" r="5" fill={cd} />
            <text x={f((eye[0] + M) / 2 - 24)} y="246" fontSize="13" fontWeight="800" fill={cd}>{dist} см</text>
            <text x={f(eye[0] + 200)} y="278" fontSize="10" fill="#5b78b5">норма 50–70</text>

            <rect x="410" y="14" width="138" height="48" rx="14" fill="#fff" fillOpacity="0.88" stroke={ct} strokeWidth="2" />
            <text x="424" y="34" fontSize="13" fontWeight="800" fill={ct}>⏱ {minutes} мин</text>
            <rect x="424" y="44" width="110" height="6" rx="3" fill="#dbe7fb" />
            <rect x="424" y="44" width={f((110 * minutes) / 120)} height="6" rx="3" fill={ct} />
          </svg>
        </div>

        <div className="lg:col-span-5 bg-slate-50/90 border border-blue-100 rounded-2xl p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs font-bold text-[#0f1b4d] mb-1">
              <span>📏 Мониторға дейінгі қашықтық</span>
              <span className="tabular-nums">{dist} см</span>
            </div>
            <input
              type="range"
              min={30}
              max={80}
              value={dist}
              onChange={(e) => {
                setDist(+e.target.value);
                setChecked(null);
                onInteract();
              }}
              className="w-full accent-blue-600"
            />
            <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
              <span>Норма: 50–70 см</span>
              {pillBadge(sd)}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-[#0f1b4d] mb-1">
              <span>🪑 Тізе бұрышы</span>
              <span className="tabular-nums">{knee}°</span>
            </div>
            <input
              type="range"
              min={70}
              max={120}
              value={knee}
              onChange={(e) => {
                setKnee(+e.target.value);
                setChecked(null);
                onInteract();
              }}
              className="w-full accent-blue-600"
            />
            <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
              <span>Норма: 90°–100°</span>
              {pillBadge(sk)}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold text-[#0f1b4d] mb-2">
              <span>🪟 Жарықтандыру және терезе</span>
              {pillBadge(sw)}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['back', 'Терезе арқада'],
                  ['side', 'Бүйірден'],
                  ['dark', 'Қараңғы'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setLight(val);
                    setChecked(null);
                    onInteract();
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    light === val
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-transparent shadow-sm'
                      : 'bg-white text-[#0f1b4d] border-blue-100 hover:bg-blue-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-[#0f1b4d] mb-1">
              <span>⏱ Үзіліссіз жұмыс уақыты</span>
              <span className="tabular-nums">{minutes} мин</span>
            </div>
            <input
              type="range"
              min={15}
              max={120}
              value={minutes}
              onChange={(e) => {
                setMinutes(+e.target.value);
                setChecked(null);
                onInteract();
              }}
              className="w-full accent-blue-600"
            />
            <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
              <span>Норма: 45 минутқа дейін</span>
              {pillBadge(stt)}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleCheck}
          className="px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold shadow-md hover:brightness-110 cursor-pointer"
        >
          Тексеру
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="px-5 py-2.5 rounded-full bg-white border border-blue-200 text-[#0f1b4d] text-sm font-bold hover:bg-blue-50 cursor-pointer"
        >
          Нормаға келтіру
        </button>
      </div>

      {checked && (
        <div
          className={`rounded-2xl p-4 border text-sm ${
            checked.isGood
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="font-extrabold mb-1">
            {checked.isGood
              ? `Құттықтаймыз! Эргономика индексі: ${checked.index}%`
              : `Индекс: ${checked.index}%. 90%-ға жету үшін түзетіңіз:`}
          </div>
          {checked.tips.length === 0 ? (
            <p>
              Монитор 50–70 см қашықтықта, тізе бұрышы 90°–100°, жарық бүйірден түседі және жұмыс
              45 минуттан аспайды.
            </p>
          ) : (
            <ul className="list-disc pl-5 space-y-1 mt-1">
              {checked.tips.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/* ==================== 1. КИБЕРҚАУІПСІЗДІК ЖӘНЕ ФИШИНГ ==================== */
const PHISHING_MAILS: { from: string; text: string; isPhishing: boolean; reason: string }[] = [
  {
    from: 'bonus@mail-verify.ru',
    text: 'Құттықтаймыз! 500 000 ₸ ұттыңыз. 10 минут ішінде сілтемеге кіріп, карта нөмірін жазыңыз!',
    isPhishing: true,
    reason: 'Асығыстыру, карта сұрау және күмәнді домен — фишинг белгілері.',
  },
  {
    from: 'curator@college.kz',
    text: 'Ертең сабақ 10:00-ге ауысты. Аудитория өзгермейді.',
    isPhishing: false,
    reason: 'Таныс жіберуші, сілтеме мен құпия сұрау жоқ.',
  },
  {
    from: 'support@college-help.kz.top',
    text: 'Құпия сөзіңіз бүгін жойылады. Сақтау үшін төмендегі формаға енгізіңіз.',
    isPhishing: true,
    reason: 'Домен «.top» аяқталады, нағыз қызмет құпия сөзді хатпен сұрамайды.',
  },
  {
    from: 'noreply@egov.kz',
    text: 'Өтінішіңіздің күйі өзгерді. Жеке кабинетке өзіңіз кіріп қараңыз.',
    isPhishing: false,
    reason: 'Сілтеме мен құпия деректер сұралмайды, сайтқа өзіңіз кіресіз.',
  },
];

function CyberSecurityLab({ onInteract }: { onInteract: () => void }) {
  const [pw, setPw] = useState('');
  const [answers, setAnswers] = useState<Record<number, boolean>>({});

  const pool =
    (/[a-zа-яәіңғүұқөһ]/.test(pw) ? 30 : 0) +
    (/[A-ZА-ЯӘІҢҒҮҰҚӨҺ]/.test(pw) ? 30 : 0) +
    (/\d/.test(pw) ? 10 : 0) +
    (/[^\wа-яәіңғүұқөһ]/i.test(pw) ? 32 : 0);
  const bad = ['123456', 'qwerty', 'password', '111111', 'almaty', 'qazaq', 'astana'].some((x) =>
    pw.toLowerCase().includes(x)
  );
  const bits = pw.length * Math.log2(pool || 1) - (bad ? 25 : 0);
  const sec = 2 ** Math.max(bits, 0) / 1e10;
  const crackTime = !pw
    ? '—'
    : sec < 1
      ? 'бір сәтте'
      : sec < 60
        ? `${Math.round(sec)} секунд`
        : sec < 3600
          ? `${Math.round(sec / 60)} минут`
          : sec < 86400
            ? `${Math.round(sec / 3600)} сағат`
            : sec < 3.15e7
              ? `${Math.round(sec / 86400)} күн`
              : sec < 3.15e9
                ? `${Math.round(sec / 3.15e7)} жыл`
                : 'ғасырлар бойы';
  const score = Math.min(100, Math.max(0, bits * 1.2));
  const correctPhish = Object.entries(answers).filter(
    ([idx, chosen]) => PHISHING_MAILS[+idx].isPhishing === chosen
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <input
          type="text"
          value={pw}
          onChange={(e) => {
            setPw(e.target.value);
            onInteract();
          }}
          placeholder="Құпия сөзді теріп көріңіз (ешқайда жіберілмейді)"
          autoComplete="off"
          className="w-full px-4 py-3 rounded-xl border border-blue-200 bg-slate-50 font-mono text-sm focus:bg-white focus:border-blue-500"
        />
        <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden my-3">
          <div
            className="h-full transition-all duration-300 rounded-full"
            style={{
              width: `${score}%`,
              backgroundColor: score < 40 ? '#e11d48' : score < 70 ? '#d97706' : '#059669',
            }}
          />
        </div>
        <div className="font-bold text-base text-[#0f1b4d]">Бұзу уақыты: {crackTime}</div>
        <div className="text-xs font-semibold text-slate-600 mt-1 flex flex-wrap gap-3">
          <span>{pw.length >= 12 ? '✔ 12+ таңба' : '✖ 12+ таңба'}</span>
          <span>{/\d/.test(pw) ? '✔ сан' : '✖ сан'}</span>
          <span>{/[^\wа-яәіңғүұқөһ]/i.test(pw) ? '✔ символ' : '✖ символ'}</span>
          <span>{bad ? '✖ танымал үлгі' : '✔ танымал емес'}</span>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 space-y-3">
        <div className="font-bold text-sm text-[#0f1b4d]">
          Фишингті тап: {correctPhish} / {PHISHING_MAILS.length}
        </div>
        {PHISHING_MAILS.map((mail, idx) => {
          const answered = answers[idx] !== undefined;
          const ok = answered && answers[idx] === mail.isPhishing;
          return (
            <div
              key={idx}
              className={`rounded-2xl p-4 border transition-colors ${
                !answered
                  ? 'bg-white border-slate-200'
                  : ok
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-rose-50 border-rose-300'
              }`}
            >
              <div className="text-xs font-mono text-slate-500">{mail.from}</div>
              <p className="text-sm font-medium text-[#0f1b4d] my-1.5">{mail.text}</p>
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    onInteract();
                    setAnswers((prev) => ({ ...prev, [idx]: true }));
                  }}
                  className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
                >
                  Жалған
                </button>
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    onInteract();
                    setAnswers((prev) => ({ ...prev, [idx]: false }));
                  }}
                  className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
                >
                  Шын
                </button>
              </div>
              {answered && (
                <p className={`text-xs font-semibold mt-2 ${ok ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {ok ? '✔ Дұрыс. ' : '✖ Қате. '}
                  {mail.reason}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== 2. ЖИ ЖІКТЕУШІ (k-NN) ==================== */
const TEST_POINTS: [number, number, 'A' | 'B'][] = [
  [22, 62, 'A'],
  [35, 50, 'A'],
  [28, 78, 'A'],
  [44, 66, 'A'],
  [60, 26, 'B'],
  [75, 38, 'B'],
  [68, 18, 'B'],
  [82, 30, 'B'],
  [52, 45, 'A'],
  [55, 35, 'B'],
];

function MLClassifierLab({ onInteract }: { onInteract: () => void }) {
  const [cls, setCls] = useState<'A' | 'B'>('A');
  const [pts, setPts] = useState<[number, number, 'A' | 'B'][]>([]);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const predict = (x: number, y: number): 'A' | 'B' | null => {
    if (pts.length < 3) return null;
    const nearest = pts
      .map((t) => ({ d: (t[0] - x) ** 2 + (t[1] - y) ** 2, label: t[2] }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    return nearest.filter((q) => q.label === 'A').length > 1 ? 'A' : 'B';
  };

  let correct = 0;
  TEST_POINTS.forEach((t) => {
    if (predict(t[0], t[1]) === t[2]) correct++;
  });
  const acc = pts.length < 3 ? 0 : Math.round((correct / TEST_POINTS.length) * 100);

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        Оқыту: бір түрді таңдап, кескін өрісіне басып мысал қосыңыз. Көлденең ось: ұзындық, тік
        ось: дөңгелектік. Жүйе мысалдарға қарап жаңа нүктелерді болжайды.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCls('A')}
          className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
            cls === 'A'
              ? 'bg-rose-600 text-white shadow'
              : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          🍎 Алма мысалы
        </button>
        <button
          type="button"
          onClick={() => setCls('B')}
          className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
            cls === 'B'
              ? 'bg-amber-500 text-white shadow'
              : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          🍌 Банан мысалы
        </button>
        <button
          type="button"
          onClick={() => setPts([])}
          className="px-4 py-2 rounded-full text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Тазалау
        </button>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        onClick={(e) => {
          const rect = svgRef.current?.getBoundingClientRect();
          if (!rect) return;
          onInteract();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          setPts((prev) => [...prev, [x, y, cls]]);
        }}
        className="w-full h-60 rounded-2xl bg-white border border-blue-100 cursor-crosshair"
      >
        {pts.length >= 3 &&
          Array.from({ length: 20 }).map((_, xi) =>
            Array.from({ length: 20 }).map((__, yi) => {
              const x = xi * 5;
              const y = yi * 5;
              const p = predict(x + 2.5, y + 2.5);
              return (
                <rect
                  key={`${xi}-${yi}`}
                  x={x}
                  y={y}
                  width="5"
                  height="5"
                  fill={p === 'A' ? '#e0446a' : '#e8b400'}
                  opacity="0.16"
                />
              );
            })
          )}

        {pts.map((t, idx) => (
          <circle
            key={idx}
            cx={t[0]}
            cy={t[1]}
            r="2.4"
            fill={t[2] === 'A' ? '#e0446a' : '#e8b400'}
            stroke="#fff"
            strokeWidth="0.6"
          />
        ))}

        {TEST_POINTS.map((t, idx) => {
          const p = predict(t[0], t[1]);
          return (
            <rect
              key={idx}
              x={t[0] - 2}
              y={t[1] - 2}
              width="4"
              height="4"
              fill="none"
              stroke={p === null ? '#94a3b8' : p === t[2] ? '#16a37a' : '#e0446a'}
              strokeWidth="0.9"
            />
          );
        })}
      </svg>

      <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
        <div
          className="h-full transition-all duration-300 rounded-full"
          style={{
            width: `${acc}%`,
            backgroundColor: acc >= 80 ? '#16a37a' : acc >= 50 ? '#d97706' : '#e0446a',
          }}
        />
      </div>
      <div className="text-sm font-bold text-[#0f1b4d]">
        {pts.length < 3
          ? 'Кемінде 3 мысал қосыңыз.'
          : `Мысал: ${pts.length}. Сынақ нүктелерінің (төртбұрыштар) ${correct} / ${TEST_POINTS.length} дұрыс болжанды = ${acc}%.`}
      </div>
    </div>
  );
}

/* ==================== 3. BLOCKCHAIN ТІЗБЕГІ ==================== */
function BlockchainLab({ onInteract }: { onInteract: () => void }) {
  const hx = (s: string) => (Number(hashStr(s)) >>> 0).toString(16).padStart(8, '0');
  const [blocks, setBlocks] = useState([
    'Алма → Айгүл: 5 токен',
    'Айгүл → Бақыт: 2 токен',
    'Бақыт → Дәурен: 1 токен',
  ]);
  const computeHashes = (arr: string[]) => {
    let prev = '0';
    return arr.map((d) => {
      prev = hx(prev + d);
      return prev;
    });
  };
  const [sealedPrev, setSealedPrev] = useState<string[]>(() => {
    const h = computeHashes(['Алма → Айгүл: 5 токен', 'Айгүл → Бақыт: 2 токен', 'Бақыт → Дәурен: 1 токен']);
    return ['0', h[0], h[1]];
  });

  const liveHashes = computeHashes(blocks);

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        Блок мәтінін өзгертіп көріңіз — хэш өзгеріп, келесі блоктармен байланыс үзіледі.
      </p>
      {blocks.map((data, k) => {
        const ok = k === 0 || sealedPrev[k] === liveHashes[k - 1];
        return (
          <div
            key={k}
            className={`rounded-2xl p-4 border-2 transition-colors ${
              ok ? 'border-emerald-400 bg-emerald-50/70' : 'border-rose-400 bg-rose-50/80'
            }`}
          >
            <div className="font-bold text-sm text-[#0f1b4d] mb-2">
              Блок {k + 1} {ok ? '✅ Жарамды' : '❌ Тізбек үзілді'}
            </div>
            <textarea
              value={data}
              onChange={(e) => {
                onInteract();
                const next = [...blocks];
                next[k] = e.target.value;
                setBlocks(next);
              }}
              rows={2}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <div className="font-mono text-[11px] text-slate-500 mt-2 break-all">
              Алдыңғы хэш: {sealedPrev[k]}
            </div>
            <div className="font-mono text-[11px] text-slate-700 break-all">
              Ағымдағы хэш: {liveHashes[k]}
            </div>
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => {
          onInteract();
          const h = computeHashes(blocks);
          setSealedPrev(['0', h[0], h[1]]);
        }}
        className="px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold shadow cursor-pointer"
      >
        Тізбекті қайта бекіту
      </button>
    </div>
  );
}

/* ==================== 4. EGOV.KZ СИМУЛЯТОРЫ ==================== */
const EGOV_STEPS: { q: string; opts: string[]; ans: number; url: string; msg: string }[] = [
  {
    q: 'Қай мекенжайға кіресіз?',
    opts: ['egov.kz', 'egov-kz.help', 'Іздеуден шыққан алғашқы жарнама'],
    ans: 0,
    url: 'egov.kz',
    msg: 'Ресми сайт — egov.kz. Ұқсас домендер жалған болуы мүмкін.',
  },
  {
    q: 'Қалай жүйеге кіресіз?',
    opts: ['ЭЦҚ немесе SMS-код арқылы', 'Тек ЖСН жазамын', 'Құпия сөзді досқа бердім'],
    ans: 0,
    url: 'egov.kz › Кіру',
    msg: 'Жүйе тек ЭЦҚ, бір реттік SMS-код сияқты қауіпсіз тәсілмен кіргізеді.',
  },
  {
    q: 'Қызметті қалай табасыз?',
    opts: ['Іздеу: «Туу туралы анықтама»', 'Қызметті басқа сайттан іздеймін', 'Төлем жасап, делдалға беремін'],
    ans: 0,
    url: 'egov.kz › Қызметтер',
    msg: 'Қызметті тек портал ішінде іздеңіз, делдалға төлем жасамаңыз.',
  },
  {
    q: 'Өтінішті жібермес бұрын не істейсіз?',
    opts: ['Деректерді тексеремін', 'Тексермей «Жіберу» басамын', 'Парольді хатқа жазамын'],
    ans: 0,
    url: 'Өтінішті рәсімдеу',
    msg: 'Алдымен ЖСН, аты-жөні мен мекенжайды тексеріңіз.',
  },
  {
    q: 'Нәтижені қайдан көресіз?',
    opts: ['Жеке кабинет › Менің өтініштерім', 'Күтемін, хабар келер деп', 'Бейтаныс сілтеме арқылы'],
    ans: 0,
    url: 'Жеке кабинет',
    msg: 'Нәтиже жеке кабинетте сақталады. Құжат ЭЦҚ-мен расталады.',
  },
];

function EGovLab({ onInteract }: { onInteract: () => void }) {
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [orderNum] = useState(() => Math.floor(Math.random() * 9e6 + 1e6));

  if (step >= EGOV_STEPS.length) {
    return (
      <div className="rounded-2xl border border-blue-200 overflow-hidden bg-white">
        <div className="bg-blue-50 px-4 py-2.5 flex items-center gap-2 font-mono text-xs text-slate-600 border-b border-blue-100">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2">egov.kz › Жеке кабинет</span>
        </div>
        <div className="p-6 text-center space-y-3">
          <div className="text-xl font-extrabold text-emerald-700">🎉 Өтініш қабылданды</div>
          <p className="text-sm text-slate-600">
            Өтініш № <span className="font-mono font-bold">{orderNum}</span>. Күйін жеке
            кабинеттен қарайсыз.
          </p>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setFeedback('');
            }}
            className="px-4 py-2 rounded-full border border-blue-200 text-sm font-bold text-blue-700 hover:bg-blue-50 cursor-pointer"
          >
            Қайта өту
          </button>
        </div>
      </div>
    );
  }

  const cur = EGOV_STEPS[step];
  return (
    <div className="rounded-2xl border border-blue-200 overflow-hidden bg-white">
      <div className="bg-blue-50 px-4 py-2.5 flex items-center gap-2 font-mono text-xs text-slate-600 border-b border-blue-100">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
        <span className="ml-2">{cur.url}</span>
      </div>
      <div className="p-5 space-y-3">
        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${(step / EGOV_STEPS.length) * 100}%` }}
          />
        </div>
        <h4 className="font-bold text-[#0f1b4d]">
          {step + 1}/{EGOV_STEPS.length}. {cur.q}
        </h4>
        <div className="space-y-2">
          {cur.opts.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                onInteract();
                if (idx === cur.ans) {
                  setFeedback('✔ ' + cur.msg);
                  window.setTimeout(() => {
                    setStep((s) => s + 1);
                    setFeedback('');
                  }, 950);
                } else {
                  setFeedback('✖ Қауіпті таңдау. ' + cur.msg);
                }
              }}
              className="w-full text-left px-4 py-2.5 rounded-xl border border-blue-100 bg-slate-50 hover:bg-blue-50 text-sm font-semibold text-[#0f1b4d] transition-colors cursor-pointer"
            >
              {opt}
            </button>
          ))}
        </div>
        {feedback && <p className="text-sm font-semibold text-blue-700">{feedback}</p>}
      </div>
    </div>
  );
}

/* ==================== 7. ЭЛЕКТРОНДЫҚ КЕСТЕ ==================== */
function SpreadsheetLab({ onInteract }: { onInteract: () => void }) {
  const subjects = ['Математика', 'Физика', 'Информатика', 'Тарих', 'Ағылшын'];
  const [vals, setVals] = useState([78, 45, 92, 60, 85]);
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
      const fn = new Function(
        'SUM',
        'AVERAGE',
        'MAX',
        'MIN',
        'IF',
        'return ' + f
      );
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
      return '⚠ Формула қате';
    }
  };

  const presets = [
    '=AVERAGE(B2:B6)',
    '=MAX(B2:B6)',
    '=MIN(B2:B6)',
    '=SUM(B2:B6)',
    '=IF(B3>=50,"Өтті","Құлады")',
  ];

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-200 px-3 py-1.5" />
              <th className="border border-slate-200 px-3 py-1.5">A</th>
              <th className="border border-slate-200 px-3 py-1.5">B</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((sub, idx) => (
              <tr key={sub}>
                <th className="border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono">
                  {idx + 2}
                </th>
                <td className="border border-slate-200 px-3 py-1.5">{sub}</td>
                <td className="border border-slate-200 p-1 bg-amber-50/70">
                  <input
                    type="number"
                    value={vals[idx]}
                    onChange={(e) => {
                      onInteract();
                      const next = [...vals];
                      next[idx] = Number(e.target.value) || 0;
                      setVals(next);
                    }}
                    className="w-20 px-2 py-1 bg-transparent font-mono text-right tabular-nums"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-2">
        <span className="font-mono font-bold text-blue-600">fx</span>
        <input
          type="text"
          value={formula}
          onChange={(e) => {
            onInteract();
            setFormula(e.target.value);
          }}
          className="w-full max-w-md px-3.5 py-2 rounded-xl border border-blue-200 font-mono text-sm"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              onInteract();
              setFormula(p);
            }}
            className="px-3 py-1.5 rounded-xl border border-blue-100 bg-white hover:bg-blue-50 font-mono text-xs font-semibold cursor-pointer"
          >
            {p}
          </button>
        ))}
      </div>

      <div className="font-mono text-2xl font-extrabold text-[#0f1b4d]">{evaluateFormula()}</div>
    </div>
  );
}

/* ==================== 11. 3D КУБ ИНСПЕКТОРЫ ==================== */
function Cube3DLab({ onInteract }: { onInteract: () => void }) {
  const [rot, setRot] = useState({ x: -25, y: 35 });
  const [size, setSize] = useState(100);
  const [color, setColor] = useState('#2563eb');
  const [wire, setWire] = useState(false);
  const dragRef = useRef<{ x: number; y: number } | null>(null);

  const faces = [
    { t: 'rotateY(0deg)', label: 'Алды' },
    { t: 'rotateY(90deg)', label: 'Оң' },
    { t: 'rotateY(180deg)', label: 'Арты' },
    { t: 'rotateY(-90deg)', label: 'Сол' },
    { t: 'rotateX(90deg)', label: 'Үсті' },
    { t: 'rotateX(-90deg)', label: 'Асты' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      <div
        onPointerDown={(e) => {
          dragRef.current = { x: e.clientX, y: e.clientY };
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          onInteract();
          const dx = e.clientX - dragRef.current.x;
          const dy = e.clientY - dragRef.current.y;
          dragRef.current = { x: e.clientX, y: e.clientY };
          setRot((r) => ({ x: r.x - dy * 0.6, y: r.y + dx * 0.6 }));
        }}
        onPointerUp={() => {
          dragRef.current = null;
        }}
        className="h-56 grid place-items-center cursor-grab active:cursor-grabbing select-none touch-none rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100"
        style={{ perspective: '700px' }}
      >
        <div
          className="relative w-36 h-36 preserve-3d"
          style={{
            transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg) scale(${size / 100})`,
          }}
        >
          {faces.map((f) => (
            <div
              key={f.label}
              className="absolute inset-0 grid place-items-center font-extrabold text-sm border-2"
              style={{
                transform: `${f.t} translateZ(72px)`,
                backgroundColor: wire ? 'transparent' : `${color}d9`,
                borderColor: wire ? color : '#ffffff',
                color: wire ? color : '#ffffff',
              }}
            >
              {f.label}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 text-sm">
        <p className="text-slate-600">Тінтуірмен (саусақпен) сүйреп айналдырыңыз</p>
        <label className="block font-semibold">
          Көлем: {size}%
          <input
            type="range"
            min={50}
            max={130}
            value={size}
            onChange={(e) => {
              onInteract();
              setSize(+e.target.value);
            }}
            className="w-full mt-1 accent-blue-600"
          />
        </label>
        <label className="flex items-center gap-3 font-semibold">
          <span>Түс:</span>
          <input
            type="color"
            value={color}
            onChange={(e) => {
              onInteract();
              setColor(e.target.value);
            }}
          />
        </label>
        <label className="flex items-center gap-2 font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={wire}
            onChange={(e) => {
              onInteract();
              setWire(e.target.checked);
            }}
          />
          <span>Сымды модель (wireframe)</span>
        </label>
        <div className="text-xs text-slate-500 font-semibold">
          8 төбе · 12 қыр · 6 жақ
        </div>
      </div>
    </div>
  );
}

/* ==================== 14. КОНТРАСТ ТЕКСЕРГІШ ==================== */
function ContrastLab({ onInteract }: { onInteract: () => void }) {
  const [fg, setFg] = useState('#1d4ed8');
  const [bg, setBg] = useState('#f0f7ff');

  const lum = (hex: string) => {
    const c = [1, 3, 5]
      .map((k) => parseInt(hex.slice(k, k + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };

  const x = lum(fg);
  const y = lum(bg);
  const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
      <div
        className="rounded-2xl p-6 border border-slate-200 transition-colors"
        style={{ color: fg, backgroundColor: bg }}
      >
        <h3 className="text-xl font-extrabold mb-1">Сандық дизайн</h3>
        <p className="text-sm">Мәтіннің оқылымдылығы түс контрастына байланысты.</p>
      </div>
      <div className="space-y-3 text-sm">
        <label className="flex items-center justify-between font-semibold">
          <span>Мәтін түсі</span>
          <input
            type="color"
            value={fg}
            onChange={(e) => {
              onInteract();
              setFg(e.target.value);
            }}
          />
        </label>
        <label className="flex items-center justify-between font-semibold">
          <span>Фон түсі</span>
          <input
            type="color"
            value={bg}
            onChange={(e) => {
              onInteract();
              setBg(e.target.value);
            }}
          />
        </label>
        <div className="font-mono text-2xl font-extrabold text-[#0f1b4d] tabular-nums">
          {ratio.toFixed(1)} : 1
        </div>
        <div className="font-bold text-sm">
          {ratio >= 7
            ? '✅ AAA — тамаша'
            : ratio >= 4.5
              ? '✅ AA — оқуға ыңғайлы'
              : '❌ Контраст әлсіз — түсті өзгертіңіз'}
        </div>
      </div>
    </div>
  );
}

/* ==================== 27/28. IPv4 ЕКІЛІК ҚҰРАСТЫРҒЫШ ==================== */
function BinaryIPLab({ onInteract }: { onInteract: () => void }) {
  const [octets, setOctets] = useState([192, 168, 1, 10]);

  const [a, b] = octets;
  const ipClass = a < 128 ? 'A' : a < 192 ? 'B' : a < 224 ? 'C' : 'D/E';
  const isPrivate = a === 10 || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Биттерді басып, IP-мекенжайды екілік жүйеде жинаңыз
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {octets.map((val, k) => (
          <div key={k} className="text-center">
            <div className="flex gap-1">
              {[128, 64, 32, 16, 8, 4, 2, 1].map((bit) => {
                const isOn = Boolean(val & bit);
                return (
                  <button
                    key={bit}
                    type="button"
                    onClick={() => {
                      onInteract();
                      setOctets((prev) => {
                        const next = [...prev];
                        next[k] ^= bit;
                        return next;
                      });
                    }}
                    className={`w-7 h-9 rounded-lg border font-mono text-sm font-bold cursor-pointer transition-colors ${
                      isOn
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-blue-50'
                    }`}
                  >
                    {isOn ? 1 : 0}
                  </button>
                );
              })}
            </div>
            <div className="font-mono font-bold text-sm text-[#0f1b4d] mt-1 tabular-nums">
              {val}
            </div>
          </div>
        ))}
      </div>
      <div className="text-center font-mono text-2xl font-extrabold text-[#0f1b4d] tabular-nums">
        {octets.join('.')}
      </div>
      <div className="text-center text-sm font-semibold text-blue-700">
        Класс {ipClass} · {isPrivate ? 'жеке (private) желі' : 'жалпы (public) IP'}
      </div>
    </div>
  );
}

export function VirtualLab({ lessonIndex, onInteract }: LabProps) {
  switch (lessonIndex) {
    case 0:
      return <ErgonomicsLab onInteract={onInteract} />;
    case 1:
      return <CyberSecurityLab onInteract={onInteract} />;
    case 2:
      return <MLClassifierLab onInteract={onInteract} />;
    case 3:
      return <BlockchainLab onInteract={onInteract} />;
    case 4:
      return <EGovLab onInteract={onInteract} />;
    case 7:
      return <SpreadsheetLab onInteract={onInteract} />;
    case 11:
      return <Cube3DLab onInteract={onInteract} />;
    case 14:
      return <ContrastLab onInteract={onInteract} />;
    case 27:
    case 28:
      return <BinaryIPLab onInteract={onInteract} />;
    default:
      return null;
  }
}
