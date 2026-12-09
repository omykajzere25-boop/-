import { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Coins,
  Globe,
  Network,
  Rocket,
  Server,
  ShieldCheck,
  Target,
  TrendingUp,
  Wifi,
  Zap,
} from 'lucide-react';

interface LabUnitProps {
  onInteract: () => void;
}

/* ============================================================================
   24. СТАРТАП ЖОБАЛАРЫНЫҢ МАҚСАТТАРЫ (SMART + LEAN CANVAS)
   ============================================================================ */
export function Lesson24Lab({ onInteract }: LabUnitProps) {
  const [idea, setIdea] = useState<'ubt' | 'lang' | 'eco'>('ubt');
  const [smart, setSmart] = useState<Record<string, boolean>>({
    s: true,
    m: true,
    a: true,
    r: true,
    t: false,
  });

  const ideas = {
    ubt: {
      title: 'ҰБТ-ға бейімді дайындық платформасы',
      audience: '10–11 сынып оқушылары',
      value: 'Қатемен жұмыс және дербес оқу жоспары',
    },
    lang: {
      title: 'Қазақ тілін сөйлесу арқылы үйрету боты',
      audience: 'Студенттер мен мектеп оқушылары',
      value: 'Күнделікті 10 минуттық интерактивті диалог',
    },
    eco: {
      title: 'Мектептегі Эко-қалдық сұрыптау трекері',
      audience: 'Мектеп оқушылары мен эко-клубтар',
      value: 'Қайта өңдеуге тапсырғаны үшін сынып рейтингі',
    },
  }[idea];

  const smartCount = Object.values(smart).filter(Boolean).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-5 items-start">
      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3 text-xs">
        <div className="font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <Target className="w-4 h-4 text-blue-700" />
          <span>Стартап бағытын таңдаңыз</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ['ubt', 'EdTech ҰБТ'],
              ['lang', 'Тіл үйрену'],
              ['eco', 'EcoTech'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                onInteract();
                setIdea(id);
              }}
              className={`min-h-[38px] rounded-xl font-bold cursor-pointer ${
                idea === id ? 'aurora-cosmic-card text-white' : 'bg-white border border-slate-200 text-[#0f1b4d]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-3.5 space-y-1.5">
          <div className="text-sm font-extrabold text-[#0f1b4d]">{ideas.title}</div>
          <div className="text-slate-600">
            <strong className="text-[#0f1b4d]">Аудитория:</strong> {ideas.audience}
          </div>
          <div className="text-slate-600">
            <strong className="text-[#0f1b4d]">Бірегей құндылық:</strong> {ideas.value}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-cyan-200 uppercase tracking-wider">SMART мақсат тексеруі</span>
          <span className="font-mono">{smartCount}/5</span>
        </div>

        {[
          ['s', 'S — Нақты (Specific): Не жасаймыз?'],
          ['m', 'M — Өлшенетін (Measurable): 500 оқушы тарту'],
          ['a', 'A — Қолжетімді (Achievable): Ресурс жеткілікті'],
          ['r', 'R — Өзекті (Relevant): Нақты мәселені шешеді'],
          ['t', 'T — Мерзімді (Time-bound): 3 ай ішінде іске қосу'],
        ].map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              onInteract();
              setSmart((prev) => ({ ...prev, [k]: !prev[k] }));
            }}
            className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between cursor-pointer ${
              smart[k]
                ? 'bg-emerald-500/25 border-emerald-300/40 text-emerald-100'
                : 'bg-white/10 border-white/20 text-white/80'
            }`}
          >
            <span>{lbl}</span>
            <span>{smart[k] ? '✔' : '○'}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   25. СТАРТАПТЫ КОММЕРЦИЯЛАНДЫРУ ЖӘНЕ ЮНИТ-ЭКОНОМИКА
   ============================================================================ */
export function Lesson25Lab({ onInteract }: LabUnitProps) {
  const [model, setModel] = useState<'sub' | 'freemium' | 'b2b'>('sub');
  const [users, setUsers] = useState(250);
  const [price, setPrice] = useState(2500);
  const [costs, setCosts] = useState(220000);

  const payingUsers = model === 'freemium' ? Math.round(users * 0.25) : users;
  const revenue = payingUsers * price;
  const profit = revenue - costs;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-5 items-center">
      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3 text-xs">
        <div className="font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <Coins className="w-4 h-4 text-blue-700" />
          <span>Монетизация моделін баптау</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              ['sub', 'Жазылым'],
              ['freemium', 'Freemium (25%)'],
              ['b2b', 'B2B Мектеп'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                onInteract();
                setModel(id);
              }}
              className={`min-h-[38px] rounded-xl font-bold cursor-pointer ${
                model === id ? 'aurora-cosmic-card text-white' : 'bg-white border border-slate-200 text-[#0f1b4d]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <label className="block font-bold text-[#0f1b4d]">
          Пайдаланушылар: <span className="font-mono">{users}</span>
          <input
            type="range"
            min={50}
            max={1000}
            step={25}
            value={users}
            onChange={(e) => {
              onInteract();
              setUsers(Number(e.target.value));
            }}
            className="w-full mt-1 accent-blue-600"
          />
        </label>

        <label className="block font-bold text-[#0f1b4d]">
          Айлық баға: <span className="font-mono">{price.toLocaleString('ru-RU')} ₸</span>
          <input
            type="range"
            min={500}
            max={8000}
            step={500}
            value={price}
            onChange={(e) => {
              onInteract();
              setPrice(Number(e.target.value));
            }}
            className="w-full mt-1 accent-violet-600"
          />
        </label>

        <label className="block font-bold text-[#0f1b4d]">
          Айлық шығындар: <span className="font-mono">{costs.toLocaleString('ru-RU')} ₸</span>
          <input
            type="range"
            min={50000}
            max={800000}
            step={25000}
            value={costs}
            onChange={(e) => {
              onInteract();
              setCosts(Number(e.target.value));
            }}
            className="w-full mt-1 accent-amber-600"
          />
        </label>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-5 space-y-4">
        <div className="flex items-center justify-between text-xs font-bold text-cyan-200">
          <span className="inline-flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4" />
            <span>Айлық қаржылық есеп</span>
          </span>
          <span className="font-mono">{payingUsers} төлейтін клиент</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white/10 border border-white/20 p-3">
            <div className="text-[11px] text-white/75">Жалпы түсім</div>
            <div className="font-mono text-lg font-extrabold text-cyan-200 tabular-nums">
              {revenue.toLocaleString('ru-RU')} ₸
            </div>
          </div>
          <div
            className={`rounded-xl border p-3 ${
              profit >= 0 ? 'bg-emerald-500/20 border-emerald-300/40' : 'bg-rose-500/20 border-rose-300/40'
            }`}
          >
            <div className="text-[11px] text-white/75">Таза пайда</div>
            <div className="font-mono text-lg font-extrabold text-white tabular-nums">
              {profit >= 0 ? `+${profit.toLocaleString('ru-RU')}` : profit.toLocaleString('ru-RU')} ₸
            </div>
          </div>
        </div>

        <p className="text-xs text-white/85 leading-relaxed">
          {profit >= 0
            ? '✔ Стартап өзін-өзі ақтап, таза пайда әкеліп тұр!'
            : '⚠ Шығын түсімнен жоғары — бағаны немесе төлейтін аудиторияны арттырыңыз.'}
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
   26. БІЛІМ БЕРУ СТАРТАПЫ: MVP ҚҰРАСТЫРУ ПРАКТИКУМЫ (100 САҒАТ БЮДЖЕТ)
   ============================================================================ */
export function Lesson26Lab({ onInteract }: LabUnitProps) {
  const features = [
    { id: 'auth', name: 'Оқушы аккаунты мен кіру', hours: 15, core: true },
    { id: 'quiz', name: 'Интерактивті тест модулі', hours: 30, core: true },
    { id: 'progress', name: 'Баға және үлгерім кестесі', hours: 25, core: true },
    { id: 'ai', name: 'Жеке ЖИ-репетитор чаты', hours: 45, core: false },
    { id: 'vr', name: '3D/VR виртуалды мұражай', hours: 50, core: false },
  ];

  const [selected, setSelected] = useState<Record<string, boolean>>({
    auth: true,
    quiz: true,
    progress: true,
  });

  const usedHours = features.filter((f) => selected[f.id]).reduce((s, f) => s + f.hours, 0);
  const coreCount = features.filter((f) => f.core && selected[f.id]).length;
  const withinBudget = usedHours <= 100 && coreCount === 3;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <Rocket className="w-4 h-4 text-violet-700" />
          <span>MVP 1-нұсқа функцияларын таңдаңыз (Лимит: 100 сағат)</span>
        </div>
        <span
          className={`font-mono text-xs font-extrabold tabular-nums ${
            usedHours <= 100 ? 'text-emerald-700' : 'text-rose-600'
          }`}
        >
          Жұмсалды: {usedHours} / 100 сағат
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {features.map((f) => {
          const on = !!selected[f.id];
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                onInteract();
                setSelected((prev) => ({ ...prev, [f.id]: !prev[f.id] }));
              }}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                on ? 'aurora-cosmic-card border-transparent text-white shadow-sm' : 'bg-white border-slate-200 text-[#0f1b4d]'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[11px] opacity-85 mb-1">
                <span>{f.core ? 'MVP Негізгі' : 'v2 Қосымша'}</span>
                <span>{f.hours} сағ</span>
              </div>
              <div className="text-xs sm:text-sm font-bold">{f.name}</div>
            </button>
          );
        })}
      </div>

      <div
        className={`rounded-2xl p-4 border text-xs sm:text-sm font-bold ${
          withinBudget
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
            : usedHours > 100
              ? 'bg-rose-50 border-rose-300 text-rose-900'
              : 'bg-amber-50 border-amber-300 text-amber-900'
        }`}
      >
        {withinBudget
          ? '✔ Тамаша MVP! Барлық негізгі функциялар 100 сағаттық бюджетке сыйды — өнімді нарыққа шығаруға болады.'
          : usedHours > 100
            ? '✖ Бюджеттен асып кеттіңіз! MVP үшін тек ең маңызды функцияларды қалдырыңыз.'
            : '⚠ Негізгі 3 MVP функциясын толық қосыңыз.'}
      </div>
    </div>
  );
}

/* ============================================================================
   27. КОМПЬЮТЕРЛІК ЖЕЛІЛЕР ТОПОЛОГИЯСЫ (ЖҰЛДЫЗ, САҚИНА, ШИНА)
   ============================================================================ */
export function Lesson27Lab({ onInteract }: LabUnitProps) {
  const [topo, setTopo] = useState<'star' | 'ring' | 'bus'>('star');
  const [fault, setFault] = useState(false);
  const [packetSent, setPacketSent] = useState(false);

  const survivesFault = topo === 'star';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5 items-center">
      <div className="rounded-2xl bg-slate-950 border border-indigo-900 p-4 text-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-cyan-300 inline-flex items-center gap-1.5">
            <Network className="w-4 h-4" />
            <span>Топология: {topo === 'star' ? 'Жұлдыз (Star)' : topo === 'ring' ? 'Сақина (Ring)' : 'Шина (Bus)'}</span>
          </span>
          <div className="flex gap-1">
            {(
              [
                ['star', 'Жұлдыз'],
                ['ring', 'Сақина'],
                ['bus', 'Шина'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onInteract();
                  setTopo(id);
                  setPacketSent(false);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  topo === id ? 'bg-cyan-400 text-[#0f1b4d]' : 'bg-white/10 text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <svg viewBox="0 0 260 160" className="w-full h-44 rounded-xl bg-slate-900 border border-white/10">
          {topo === 'star' && (
            <g>
              <line x1="130" y1="80" x2="50" y2="35" stroke={fault ? '#ef4444' : '#38bdf8'} strokeWidth="2.5" strokeDasharray={fault ? '4 4' : undefined} />
              <line x1="130" y1="80" x2="210" y2="35" stroke="#38bdf8" strokeWidth="2.5" />
              <line x1="130" y1="80" x2="50" y2="128" stroke="#38bdf8" strokeWidth="2.5" />
              <line x1="130" y1="80" x2="210" y2="128" stroke="#38bdf8" strokeWidth="2.5" />
              <circle cx="130" cy="80" r="16" fill="#6366f1" stroke="#ffffff" strokeWidth="2" />
              <text x="130" y="84" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">Switch</text>
            </g>
          )}
          {topo === 'ring' && (
            <g>
              <polygon
                points="50,35 210,35 210,128 50,128"
                fill="none"
                stroke={fault ? '#ef4444' : '#38bdf8'}
                strokeWidth="2.5"
                strokeDasharray={fault ? '5 4' : undefined}
              />
            </g>
          )}
          {topo === 'bus' && (
            <g>
              <line x1="25" y1="80" x2="235" y2="80" stroke={fault ? '#ef4444' : '#38bdf8'} strokeWidth="4" strokeDasharray={fault ? '6 4' : undefined} />
              {[50, 210].map((x) => (
                <g key={x}>
                  <line x1={x} y1="80" x2={x} y2="35" stroke="#94a3b8" strokeWidth="2" />
                  <line x1={x} y1="80" x2={x} y2="128" stroke="#94a3b8" strokeWidth="2" />
                </g>
              ))}
            </g>
          )}

          {[
            { x: 50, y: 35, label: 'PC1' },
            { x: 210, y: 35, label: 'PC2' },
            { x: 50, y: 128, label: 'PC3' },
            { x: 210, y: 128, label: 'PC4' },
          ].map((n) => (
            <g key={n.label}>
              <rect x={n.x - 18} y={n.y - 12} width="36" height="24" rx="6" fill="#1e293b" stroke={packetSent ? '#22d3ee' : '#60a5fa'} strokeWidth="2" />
              <text x={n.x} y={n.y + 3} textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
                {n.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3 text-xs">
        <div className="font-extrabold text-[#0f1b4d]">Ақауға төзімділік сынағы</div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              onInteract();
              setPacketSent(true);
            }}
            className="flex-1 min-h-[40px] px-3 rounded-xl aurora-cosmic-card text-white font-bold cursor-pointer"
          >
            Пакет жіберу (PC2 → PC4)
          </button>
          <button
            type="button"
            onClick={() => {
              onInteract();
              setFault((f) => !f);
            }}
            className={`min-h-[40px] px-3 rounded-xl border font-bold cursor-pointer ${
              fault ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white border-slate-200 text-[#0f1b4d]'
            }`}
          >
            {fault ? 'Кабельді қалпына келтіру' : '1 кабельді үзу'}
          </button>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-3 font-semibold leading-relaxed text-[#0f1b4d]">
          {fault
            ? survivesFault
              ? '✔ Жұлдыз топологиясында 1 кабель үзілсе де, қалған PC2–PC4 компьютерлері Switch арқылы үздіксіз жұмыс істей береді!'
              : '✖ Ақау! Магистраль немесе сақина үзілгенде бүкіл желі байланысы тоқтап қалды.'
            : 'Қалыпты күй: Барлық тораптар пакет алмасуға дайын.'}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   28. ХАТТАМАЛАР, IP-АДРЕС ЖӘНЕ DNS (DNS ТРЕЙСЕР + IPv4 БИТ ҚҰРАСТЫРҒЫШ)
   ============================================================================ */
export function Lesson28Lab({ onInteract }: LabUnitProps) {
  const [domain, setDomain] = useState<'egov.kz' | 'bilimland.kz' | 'satbayev.edu.kz'>('egov.kz');
  const [octets, setOctets] = useState([192, 168, 1, 10]);

  const dnsMap = {
    'egov.kz': '195.12.114.22',
    'bilimland.kz': '185.146.3.41',
    'satbayev.edu.kz': '91.195.226.18',
  };

  const [a, b] = octets;
  const ipClass = a < 128 ? 'A' : a < 192 ? 'B' : a < 224 ? 'C' : 'D/E';
  const isPrivate = a === 10 || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168);

  return (
    <div className="space-y-5">
      {/* DNS Resolver Visual Chain */}
      <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-cyan-200 inline-flex items-center gap-1.5">
            <Globe className="w-4 h-4" />
            <span>DNS Сұрау маршруты (Домен → IP)</span>
          </span>
          <div className="flex gap-1.5">
            {(['egov.kz', 'bilimland.kz', 'satbayev.edu.kz'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  onInteract();
                  setDomain(d);
                }}
                className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                  domain === d ? 'bg-white text-[#0f1b4d]' : 'bg-white/15 text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
          <div className="rounded-xl bg-white/10 p-2.5">1. Браузер: {domain}</div>
          <div className="rounded-xl bg-white/10 p-2.5">2. Root + .kz TLD</div>
          <div className="rounded-xl bg-white/10 p-2.5">3. DNS Жауап</div>
          <div className="rounded-xl bg-emerald-500/25 border border-emerald-300/40 p-2.5 font-extrabold text-emerald-200">
            IP: {dnsMap[domain]}
          </div>
        </div>
      </div>

      {/* IPv4 Binary Toggler */}
      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#0f1b4d]">
            IPv4 Екілік бит құрастырғышы (биттерді басып өзгертіңіз)
          </span>
          <span className="font-mono text-sm font-extrabold text-blue-700 tabular-nums">
            {octets.join('.')} · Класс {ipClass} · {isPrivate ? 'Жеке (Private)' : 'Жалпы (Public)'}
          </span>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {octets.map((val, k) => (
            <div key={k} className="text-center bg-white rounded-xl p-2 border border-blue-100">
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
                      className={`w-6 h-8 rounded-md font-mono text-xs font-bold cursor-pointer ${
                        isOn ? 'aurora-cosmic-card text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {isOn ? 1 : 0}
                    </button>
                  );
                })}
              </div>
              <div className="font-mono font-extrabold text-xs text-[#0f1b4d] mt-1 tabular-nums">
                {val}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   29. ЖЕРГІЛІКТІ (LAN) ЖӘНЕ ҒАЛАМДЫҚ (WAN) ЖЕЛІЛЕР (ӨТКІЗУ ҚАБІЛЕТІ)
   ============================================================================ */
export function Lesson29Lab({ onInteract }: LabUnitProps) {
  const [netType, setNetType] = useState<'lan_gb' | 'lan_wifi' | 'wan_fiber' | 'wan_4g'>('lan_gb');
  const [fileMb, setFileMb] = useState(500);

  const specs = {
    lan_gb: { name: 'LAN · Кабельді Ethernet (1 Gbps)', mbps: 1000, ping: 1, scope: '1 кабинет / мектеп іші' },
    lan_wifi: { name: 'LAN · Wi-Fi 6 (300 Mbps)', mbps: 300, ping: 4, scope: 'Ғимарат ішінде' },
    wan_fiber: { name: 'WAN · Оптикалық интернет (100 Mbps)', mbps: 100, ping: 18, scope: 'Қалалар мен елдер арасы' },
    wan_4g: { name: 'WAN · Мобильді 4G LTE (25 Mbps)', mbps: 25, ping: 45, scope: 'Кең аумақты байланыс' },
  }[netType];

  const transferSec = (fileMb * 8) / specs.mbps;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-5 items-center">
      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3 text-xs">
        <div className="font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <Wifi className="w-4 h-4 text-blue-700" />
          <span>Желі арнасын және файл көлемін таңдаңыз</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {(
            [
              ['lan_gb', 'LAN · Ethernet 1 Gbps'],
              ['lan_wifi', 'LAN · Wi-Fi 300 Mbps'],
              ['wan_fiber', 'WAN · Оптика 100 Mbps'],
              ['wan_4g', 'WAN · 4G LTE 25 Mbps'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                onInteract();
                setNetType(id);
              }}
              className={`min-h-[40px] px-3 rounded-xl font-bold text-left cursor-pointer ${
                netType === id ? 'aurora-cosmic-card text-white' : 'bg-white border border-slate-200 text-[#0f1b4d]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <label className="block font-bold text-[#0f1b4d]">
          Жіберілетін файл көлемі: <span className="font-mono">{fileMb} МБ</span>
          <input
            type="range"
            min={50}
            max={2000}
            step={50}
            value={fileMb}
            onChange={(e) => {
              onInteract();
              setFileMb(Number(e.target.value));
            }}
            className="w-full mt-1 accent-blue-600"
          />
        </label>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-5 space-y-3">
        <div className="text-xs font-bold text-cyan-200">{specs.name}</div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white/10 p-3">
            <div className="text-[11px] text-white/75">Жүктеу уақыты</div>
            <div className="font-mono text-xl font-extrabold text-cyan-200 tabular-nums">
              {transferSec.toFixed(1)} сек
            </div>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <div className="text-[11px] text-white/75">Кідіріс (Ping)</div>
            <div className="font-mono text-xl font-extrabold text-emerald-200 tabular-nums">
              {specs.ping} ms
            </div>
          </div>
        </div>
        <div className="text-xs text-white/85 flex items-center gap-1.5">
          <Server className="w-4 h-4 text-cyan-300 shrink-0" />
          <span>Қамту аумағы: {specs.scope}</span>
        </div>
      </div>
    </div>
  );
}
