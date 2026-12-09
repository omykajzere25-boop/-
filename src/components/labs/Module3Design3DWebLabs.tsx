import { useRef, useState } from 'react';
import {
  Box,
  CheckCircle2,
  Code2,
  Compass,
  Eye,
  Glasses,
  Globe,
  Layout,
  Monitor,
  Palette,
  Search,
  Smartphone,
  Sparkles,
} from 'lucide-react';

interface LabUnitProps {
  onInteract: () => void;
}

/* ============================================================================
   11. 3D МОДЕЛЬДЕУ ЖӘНЕ КЕҢІСТІК (ИНТЕРАКТИВТІ 3D КУБ ИНСПЕКТОРЫ)
   ============================================================================ */
export function Lesson11Lab({ onInteract }: LabUnitProps) {
  const [rot, setRot] = useState({ x: -24, y: 36 });
  const [size, setSize] = useState(100);
  const [color, setColor] = useState('#3b82f6');
  const [wire, setWire] = useState(false);
  const dragRef = useRef<{ x: number; y: number } | null>(null);

  const faces = [
    { t: 'rotateY(0deg)', label: 'Алды (+Z)' },
    { t: 'rotateY(90deg)', label: 'Оң (+X)' },
    { t: 'rotateY(180deg)', label: 'Арты (-Z)' },
    { t: 'rotateY(-90deg)', label: 'Сол (-X)' },
    { t: 'rotateX(90deg)', label: 'Үсті (+Y)' },
    { t: 'rotateX(-90deg)', label: 'Асты (-Y)' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr] gap-5 items-center">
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
        className="h-64 rounded-2xl bg-slate-950 border border-indigo-900 grid place-items-center cursor-grab active:cursor-grabbing select-none touch-none relative overflow-hidden"
        style={{ perspective: '760px' }}
      >
        <div className="absolute top-3 left-3 font-mono text-[11px] font-bold text-cyan-300 tabular-nums">
          X: {Math.round(rot.x)}° · Y: {Math.round(rot.y)}°
        </div>
        <div className="absolute bottom-3 left-3 text-[11px] text-white/65">
          Сүйреп 360° айналдырыңыз
        </div>

        <div
          className="relative w-32 h-32 preserve-3d"
          style={{
            transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg) scale(${size / 100})`,
          }}
        >
          {faces.map((f) => (
            <div
              key={f.label}
              className="absolute inset-0 grid place-items-center font-mono font-extrabold text-xs border-2 rounded-sm"
              style={{
                transform: `${f.t} translateZ(64px)`,
                backgroundColor: wire ? 'rgba(15, 23, 42, 0.25)' : `${color}d9`,
                borderColor: wire ? '#38bdf8' : '#ffffff',
                color: '#ffffff',
              }}
            >
              {f.label}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3.5 text-xs">
        <div className="font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <Box className="w-4 h-4 text-blue-700" />
          <span>3D Объект параметрлері</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            ['Изометрия', -24, 36],
            ['Алдынан', 0, 0],
            ['Үстінен', -85, 0],
          ].map(([lbl, rx, ry]) => (
            <button
              key={String(lbl)}
              type="button"
              onClick={() => {
                onInteract();
                setRot({ x: Number(rx), y: Number(ry) });
              }}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 font-bold text-[#0f1b4d] cursor-pointer"
            >
              {lbl}
            </button>
          ))}
        </div>

        <label className="block font-bold text-[#0f1b4d]">
          Масштаб (Scale): <span className="font-mono">{size}%</span>
          <input
            type="range"
            min={55}
            max={135}
            value={size}
            onChange={(e) => {
              onInteract();
              setSize(Number(e.target.value));
            }}
            className="w-full mt-1 accent-blue-600"
          />
        </label>

        <div className="flex items-center justify-between">
          <span className="font-bold text-[#0f1b4d]">Полигон түсі</span>
          <input
            type="color"
            value={color}
            onChange={(e) => {
              onInteract();
              setColor(e.target.value);
            }}
            className="w-9 h-7 rounded cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            onInteract();
            setWire((v) => !v);
          }}
          className={`w-full py-2 rounded-xl border font-bold cursor-pointer ${
            wire
              ? 'aurora-cosmic-card border-transparent text-white'
              : 'bg-white border-slate-200 text-[#0f1b4d]'
          }`}
        >
          {wire ? '✔ Сымды тор (Wireframe) қосулы' : 'Сымды тор (Wireframe) режимі'}
        </button>

        <div className="font-mono text-[11px] font-bold text-slate-600 pt-1 tabular-nums">
          Топология: 8 төбе (Vertices) · 12 қыр (Edges) · 6 жақ (Faces)
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   12. ВИРТУАЛДЫ ТУР МЕН СФЕРАЛЫҚ ПАНОРАМА ҚҰРУ
   ============================================================================ */
export function Lesson12Lab({ onInteract }: LabUnitProps) {
  const [scene, setScene] = useState<'hall' | 'lab' | 'library'>('hall');
  const [pan, setPan] = useState(140);
  const [activeSpot, setActiveSpot] = useState<string | null>(null);

  const scenes = {
    hall: {
      title: 'Орталық холл · 360°',
      bg: 'from-sky-900 via-indigo-900 to-slate-900',
      spots: [
        { deg: 90, label: 'Информатика кабинетіне кіру', next: 'lab' as const, info: 'Заманауи ДК және интерактивті панельдер аймағы.' },
        { deg: 250, label: 'Цифрлық кітапханаға өту', next: 'library' as const, info: 'Электрондық оқулықтар мен VR оқу бұрышы.' },
      ],
    },
    lab: {
      title: 'IT Зертхана · 360°',
      bg: 'from-cyan-900 via-blue-950 to-indigo-950',
      spots: [
        { deg: 120, label: '3D Принтер және робототехника', next: 'hall' as const, info: 'Оқушылар 3D модельдерді басып шығаратын стенд (Холлға оралу).' },
      ],
    },
    library: {
      title: 'Цифрлық кітапхана · 360°',
      bg: 'from-violet-950 via-purple-900 to-slate-900',
      spots: [
        { deg: 200, label: 'Орталық холлға шығу', next: 'hall' as const, info: 'Бастапқы панорамалық нүктеге оралу.' },
      ],
    },
  };

  const cur = scenes[scene];

  return (
    <div className="space-y-4">
      <div className={`rounded-2xl bg-gradient-to-r ${cur.bg} text-white p-5 relative overflow-hidden min-h-[210px] flex flex-col justify-between`}>
        <div className="flex flex-wrap items-center justify-between gap-2 z-10">
          <span className="font-mono text-xs font-bold text-cyan-200 inline-flex items-center gap-1.5">
            <Compass className="w-4 h-4" />
            <span>{cur.title} · Бағыт: {pan}°</span>
          </span>
          <div className="flex gap-1.5">
            {(['hall', 'lab', 'library'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  onInteract();
                  setScene(s);
                  setActiveSpot(null);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                  scene === s ? 'bg-white text-[#0f1b4d]' : 'bg-white/15 text-white'
                }`}
              >
                {s === 'hall' ? 'Холл' : s === 'lab' ? 'IT зал' : 'Кітапхана'}
              </button>
            ))}
          </div>
        </div>

        {/* Panning Panorama Strip */}
        <div className="my-4 relative h-24 rounded-xl bg-white/10 border border-white/20 overflow-hidden flex items-center justify-center">
          <div
            className="flex items-center gap-6 transition-transform duration-200 px-6"
            style={{ transform: `translateX(${(180 - pan) * 0.45}px)` }}
          >
            <div className="w-24 h-14 rounded-lg bg-white/10 border border-white/20 grid place-items-center text-[11px] font-mono">
              Солтүстік (0°)
            </div>
            {cur.spots.map((sp) => (
              <button
                key={sp.label}
                type="button"
                onClick={() => {
                  onInteract();
                  setActiveSpot(sp.info);
                  setScene(sp.next);
                }}
                className="px-3.5 py-2 rounded-xl bg-cyan-400 text-[#0f1b4d] font-extrabold text-xs shadow-md hover:bg-cyan-300 cursor-pointer whitespace-nowrap"
              >
                📍 {sp.label} ({sp.deg}°)
              </button>
            ))}
            <div className="w-24 h-14 rounded-lg bg-white/10 border border-white/20 grid place-items-center text-[11px] font-mono">
              Оңтүстік (180°)
            </div>
          </div>
        </div>

        <label className="block text-xs font-bold text-white/90">
          Панорама камерасын айналдыру (0° – 360°):
          <input
            type="range"
            min={0}
            max={360}
            value={pan}
            onChange={(e) => {
              onInteract();
              setPan(Number(e.target.value));
            }}
            className="w-full mt-1 accent-cyan-400"
          />
        </label>
      </div>

      {activeSpot && (
        <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-2.5 text-xs font-bold text-[#0f1b4d]">
          Hotspot белсендірілді: {activeSpot}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   13. БІЛІМ БЕРУДЕГІ VR ЖӘНЕ AR ТЕХНОЛОГИЯЛАРЫ
   ============================================================================ */
export function Lesson13Lab({ onInteract }: LabUnitProps) {
  const [mode, setMode] = useState<'AR' | 'VR'>('AR');
  const [scale, setScale] = useState(100);
  const [picks, setPicks] = useState<Record<string, 'AR' | 'VR'>>({});

  const cases = [
    { id: 'c1', text: 'Оқулық бетіне телефон бағыттап, 3D жүрек моделін үстелде көру', ans: 'AR' as const },
    { id: 'c2', text: 'Шлем киіп, ежелгі Отырар қаласының ішінде толық серуендеу', ans: 'VR' as const },
    { id: 'c3', text: 'Сынып тақтасының алдына Күн жүйесін проекциялап көрсету', ans: 'AR' as const },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-5 items-start">
      <div className="rounded-2xl border border-blue-100 overflow-hidden bg-white">
        <div className="p-3.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200 gap-1">
            {(['AR', 'VR'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  onInteract();
                  setMode(m);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                  mode === m ? 'aurora-cosmic-card text-white' : 'text-slate-600'
                }`}
              >
                {m === 'AR' ? 'AR (Толықтырылған)' : 'VR (Виртуалды)'}
              </button>
            ))}
          </div>
          <span className="font-mono text-xs font-bold text-blue-700">Масштаб: {scale}%</span>
        </div>

        <div
          className={`h-52 grid place-items-center p-5 text-center transition-all ${
            mode === 'AR'
              ? 'bg-gradient-to-br from-sky-100 via-amber-50 to-emerald-50 text-[#0f1b4d]'
              : 'bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0c4a6e] text-white'
          }`}
        >
          <div className="space-y-2 transition-transform" style={{ transform: `scale(${scale / 100})` }}>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-600 text-white grid place-items-center shadow-lg">
              <Glasses className="w-8 h-8" />
            </div>
            <div className="text-sm font-extrabold">
              {mode === 'AR'
                ? 'Нақты сынып + 3D цифрлық нысан'
                : '100% Виртуалды ғарыш зертханасы'}
            </div>
            <div className="text-xs opacity-80">
              {mode === 'AR'
                ? 'Смартфон камерасы арқылы қоршаған ортаға 3D модель қосылады'
                : 'VR шлем сыртқы әлемді толық алмастырып, жаңа ортаға енгізеді'}
            </div>
          </div>
        </div>

        <div className="p-3.5 bg-slate-50 border-t border-slate-100">
          <input
            type="range"
            min={75}
            max={125}
            value={scale}
            onChange={(e) => {
              onInteract();
              setScale(Number(e.target.value));
            }}
            className="w-full accent-blue-600"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-4 space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-cyan-200">
          Сабақ жағдаятын ажыратыңыз (AR / VR)
        </div>
        {cases.map((c) => {
          const p = picks[c.id];
          return (
            <div key={c.id} className="rounded-xl bg-white/10 border border-white/20 p-3 space-y-2">
              <p className="text-xs font-semibold">{c.text}</p>
              <div className="grid grid-cols-2 gap-2">
                {(['AR', 'VR'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      onInteract();
                      setPicks((prev) => ({ ...prev, [c.id]: opt }));
                    }}
                    className={`py-1.5 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                      p === opt
                        ? opt === c.ans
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
  );
}

/* ============================================================================
   14. САНДЫҚ ДИЗАЙН ПРИНЦИПТЕРІ (КОНТРАСТ, ТҮС, ИЕРАРХИЯ)
   ============================================================================ */
export function Lesson14Lab({ onInteract }: LabUnitProps) {
  const [fg, setFg] = useState('#0f1b4d');
  const [bg, setBg] = useState('#eef5ff');
  const [spaced, setSpaced] = useState(true);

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
    <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr] gap-5 items-center">
      <div
        className={`rounded-2xl border border-slate-200 transition-all ${spaced ? 'p-7 space-y-3' : 'p-2 space-y-0.5'}`}
        style={{ color: fg, backgroundColor: bg }}
      >
        <div className="text-[11px] font-mono uppercase tracking-widest opacity-80">
          Цифрлық дизайн үлгісі
        </div>
        <h3 className="text-xl sm:text-2xl font-extrabold leading-tight">
          Оқу интерфейсіндегі айқын иерархия
        </h3>
        <p className="text-sm leading-relaxed opacity-90">
          Мәтін мен фон арасындағы контраст жеткілікті болғанда (кемі 4.5:1), оқушы ақпаратты жылдам әрі шаршамай оқиды.
        </p>
      </div>

      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3 text-xs">
        <div className="font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <Palette className="w-4 h-4 text-blue-700" />
          <span>Түстер мен бос кеңістікті баптау</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200 font-bold">
            <span>Мәтін</span>
            <input
              type="color"
              value={fg}
              onChange={(e) => {
                onInteract();
                setFg(e.target.value);
              }}
            />
          </label>
          <label className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200 font-bold">
            <span>Фон</span>
            <input
              type="color"
              value={bg}
              onChange={(e) => {
                onInteract();
                setBg(e.target.value);
              }}
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            ['Терең көк', '#0f1b4d', '#eef5ff'],
            ['Түнгі неон', '#f8fafc', '#170c47'],
            ['Әлсіз сары (Қате)', '#fde047', '#ffffff'],
          ].map(([lbl, f, b]) => (
            <button
              key={lbl}
              type="button"
              onClick={() => {
                onInteract();
                setFg(f);
                setBg(b);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 font-bold text-[#0f1b4d] cursor-pointer"
            >
              {lbl}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            onInteract();
            setSpaced((s) => !s);
          }}
          className="w-full py-2 rounded-xl bg-white border border-slate-200 font-bold text-[#0f1b4d] hover:border-blue-300 cursor-pointer"
        >
          Бос кеңістік (Padding): {spaced ? 'Теңгерімді ✔' : 'Тығыз (Қысылған)'}
        </button>

        <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between">
          <span className="font-mono text-lg font-extrabold text-[#0f1b4d] tabular-nums">
            {ratio.toFixed(1)} : 1
          </span>
          <span className={`font-bold ${ratio >= 4.5 ? 'text-emerald-700' : 'text-rose-600'}`}>
            {ratio >= 7 ? 'AAA (Өте жоғары)' : ratio >= 4.5 ? 'AA (Жарамды)' : 'Нашар контраст!'}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   15. САЙТ ҚҰРЫЛЫМЫ (WIREFRAME КОНСТРУКТОРЫ)
   ============================================================================ */
export function Lesson15Lab({ onInteract }: LabUnitProps) {
  const [blocks, setBlocks] = useState({
    header: true,
    hero: true,
    cards: true,
    media: false,
    footer: true,
  });
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const activeCount = Object.values(blocks).filter(Boolean).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-5 items-start">
      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
            <Layout className="w-4 h-4 text-blue-700" />
            <span>Сайт бөлімдері ({activeCount}/5)</span>
          </span>
          <div className="inline-flex bg-white p-0.5 rounded-lg border border-slate-200 gap-0.5">
            <button
              type="button"
              onClick={() => {
                onInteract();
                setViewport('desktop');
              }}
              className={`p-1.5 rounded-md cursor-pointer ${viewport === 'desktop' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
              title="Desktop"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onInteract();
                setViewport('mobile');
              }}
              className={`p-1.5 rounded-md cursor-pointer ${viewport === 'mobile' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
              title="Mobile"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {(
          [
            ['header', '1. Header (Логотип + Мәзір)'],
            ['hero', '2. Hero бөлімі (Басты ұсыныс)'],
            ['cards', '3. Негізгі контент карточкалары'],
            ['media', '4. Мультимедиа / Бейне галерея'],
            ['footer', '5. Footer (Байланыс және сілтемелер)'],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              onInteract();
              setBlocks((prev) => ({ ...prev, [k]: !prev[k] }));
            }}
            className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer ${
              blocks[k]
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-white border-slate-200 text-slate-500'
            }`}
          >
            <span>{lbl}</span>
            <span>{blocks[k] ? '✔ Қосулы' : 'Қосу'}</span>
          </button>
        ))}
      </div>

      {/* Live Responsive Wireframe Frame */}
      <div className="rounded-2xl bg-slate-900 p-4 flex justify-center">
        <div
          className={`bg-white rounded-xl overflow-hidden border border-slate-700 transition-all duration-300 ${
            viewport === 'mobile' ? 'w-60' : 'w-full'
          }`}
        >
          {blocks.header && (
            <div className="bg-slate-100 px-3 py-2 flex items-center justify-between border-b border-slate-200">
              <span className="font-mono text-[10px] font-extrabold text-blue-700">LOGO</span>
              <div className="flex gap-1.5">
                <span className="w-8 h-2 rounded bg-slate-300" />
                <span className="w-8 h-2 rounded bg-slate-300" />
              </div>
            </div>
          )}
          <div className="p-3 space-y-2.5">
            {blocks.hero && (
              <div className="aurora-cosmic-card rounded-lg p-3 text-white text-center">
                <div className="text-xs font-extrabold">Басты бет тақырыбы</div>
                <div className="text-[10px] text-cyan-200 mt-0.5">Негізгі әрекет батырмасы</div>
              </div>
            )}
            {blocks.cards && (
              <div className={`grid gap-2 ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
                {[1, 2, 3].map((n) => (
                  <div key={n} className="rounded-lg bg-blue-50 border border-blue-100 p-2 text-[10px] font-bold text-[#0f1b4d] text-center">
                    Бөлім #{n}
                  </div>
                ))}
              </div>
            )}
            {blocks.media && (
              <div className="rounded-lg bg-violet-50 border border-violet-200 p-3 text-center text-[11px] font-bold text-violet-800">
                🎬 Мультимедиа және суреттер
              </div>
            )}
          </div>
          {blocks.footer && (
            <div className="bg-slate-800 text-white/75 px-3 py-2 text-[10px] font-mono text-center">
              © 2026 Байланыс · Карта · Әлеуметтік желілер
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   16. WEB-САЙТТЫ ЖОБАЛАУ (ТІКЕЛЕЙ HTML + CSS ПЕСОЧНИЦАСЫ)
   ============================================================================ */
export function Lesson16Lab({ onInteract }: LabUnitProps) {
  const [htmlCode, setHtmlCode] = useState(
    `<div class="card">\n  <h2>Сәлем, Web!</h2>\n  <p>Мен алғашқы HTML/CSS бетімді жасадым.</p>\n  <button>Бастау →</button>\n</div>`
  );
  const [cssCode, setCssCode] = useState(
    `.card {\n  font-family: sans-serif;\n  background: linear-gradient(135deg, #1d4ed8, #7c3aed);\n  color: #ffffff;\n  padding: 20px;\n  border-radius: 16px;\n}\nbutton {\n  background: #22d3ee;\n  color: #0f1b4d;\n  border: none;\n  padding: 8px 16px;\n  border-radius: 10px;\n  font-weight: 700;\n}`
  );

  const srcDoc = `<!doctype html><html><head><style>body{margin:12px;background:#f8fbff;}${cssCode.replace(/<\/style/gi, '')}</style></head><body>${htmlCode}</body></html>`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <Code2 className="w-4 h-4 text-blue-700" />
          <span>Тікелей HTML & CSS редакторы</span>
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              onInteract();
              setHtmlCode(`<div class="card">\n  <h2>Оқушы портфолиосы</h2>\n  <p>Web-әзірлеу және Python бағыты.</p>\n  <button>Жобалар</button>\n</div>`);
              setCssCode(`.card {\n  font-family: sans-serif;\n  background: #ffffff;\n  border: 2px solid #3b82f6;\n  color: #0f1b4d;\n  padding: 18px;\n  border-radius: 16px;\n}\nbutton {\n  background: #2563eb;\n  color: #ffffff;\n  border: none;\n  padding: 8px 14px;\n  border-radius: 8px;\n}`);
            }}
            className="px-2.5 py-1 rounded-lg bg-blue-50 text-xs font-bold text-blue-800 cursor-pointer"
          >
            Ақ тақырып үлгісі
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="space-y-1">
          <div className="font-mono text-[11px] font-bold text-slate-500">index.html</div>
          <textarea
            rows={7}
            value={htmlCode}
            onChange={(e) => {
              onInteract();
              setHtmlCode(e.target.value);
            }}
            className="w-full p-3 rounded-xl bg-slate-900 text-cyan-200 font-mono text-xs border border-slate-700"
          />
        </div>

        <div className="space-y-1">
          <div className="font-mono text-[11px] font-bold text-slate-500">style.css</div>
          <textarea
            rows={7}
            value={cssCode}
            onChange={(e) => {
              onInteract();
              setCssCode(e.target.value);
            }}
            className="w-full p-3 rounded-xl bg-slate-900 text-violet-200 font-mono text-xs border border-slate-700"
          />
        </div>

        <div className="space-y-1">
          <div className="font-mono text-[11px] font-bold text-slate-500">Нәтиже (Браузер)</div>
          <iframe
            title="HTML CSS Sandbox"
            sandbox=""
            srcDoc={srcDoc}
            className="w-full h-[178px] rounded-xl border border-blue-200 bg-white"
          />
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   17. САЙТТЫ ЖАРИЯЛАУ ЖӘНЕ ЖЫЛЖЫТУ (SEO ЖӘНЕ GOOGLE ІЗДЕУ ПРЕВЬЮІ)
   ============================================================================ */
export function Lesson17Lab({ onInteract }: LabUnitProps) {
  const [title, setTitle] = useState('Информатика сабақтары — Онлайн платформа');
  const [desc, setDesc] = useState(
    '10-сынып информатикасы бойынша интерактивті теория, зертхана және өзін-өзі тексеру.'
  );
  const [slug, setSlug] = useState('https://informatika-edu.kz/lessons');
  const [hasAlt, setHasAlt] = useState(true);

  const titleOk = title.length >= 25 && title.length <= 65;
  const descOk = desc.length >= 50 && desc.length <= 160;
  const httpsOk = slug.startsWith('https://');
  const seoScore = (titleOk ? 35 : 15) + (descOk ? 35 : 15) + (httpsOk ? 15 : 0) + (hasAlt ? 15 : 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-5 items-start">
      <div className="rounded-2xl bg-slate-50 border border-blue-100 p-4 space-y-3 text-xs">
        <div className="font-extrabold text-[#0f1b4d] inline-flex items-center gap-1.5">
          <Search className="w-4 h-4 text-blue-700" />
          <span>Meta-тегтер мен SEO баптаулары</span>
        </div>

        <label className="block space-y-1 font-bold text-[#0f1b4d]">
          <span>&lt;title&gt; (Оңтайлы: 25–65 таңба, қазір: {title.length})</span>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              onInteract();
              setTitle(e.target.value);
            }}
            className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white text-xs font-semibold"
          />
        </label>

        <label className="block space-y-1 font-bold text-[#0f1b4d]">
          <span>&lt;meta description&gt; (50–160 таңба, қазір: {desc.length})</span>
          <textarea
            rows={2}
            value={desc}
            onChange={(e) => {
              onInteract();
              setDesc(e.target.value);
            }}
            className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white text-xs font-medium"
          />
        </label>

        <label className="block space-y-1 font-bold text-[#0f1b4d]">
          <span>URL мекенжай</span>
          <input
            type="text"
            value={slug}
            onChange={(e) => {
              onInteract();
              setSlug(e.target.value);
            }}
            className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white font-mono text-xs"
          />
        </label>

        <button
          type="button"
          onClick={() => {
            onInteract();
            setHasAlt((v) => !v);
          }}
          className="w-full py-2 rounded-xl bg-white border border-slate-200 font-bold text-[#0f1b4d] cursor-pointer"
        >
          Суреттегі alt=&quot;...&quot; сипаттамасы: {hasAlt ? 'Қосылған ✔' : 'Бос (Қосу керек)'}
        </button>
      </div>

      {/* Live Google SERP Preview + Score */}
      <div className="space-y-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-1.5">
          <div className="text-[11px] font-mono text-slate-400">Іздеу нәтижесінің превьюі (SERP)</div>
          <div className="text-xs text-emerald-700 font-mono truncate inline-flex items-center gap-1">
            <Globe className="w-3.5 h-3.5" />
            <span>{slug}</span>
          </div>
          <div className="text-lg font-bold text-blue-700 hover:underline leading-snug">
            {title || 'Бет тақырыбы бос'}
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {desc || 'Сайт сипаттамасы енгізілмеген.'}
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-[#170c47] via-[#24156e] to-[#16348c] text-white p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span>SEO Оңтайландыру рейтингі</span>
            <span className="font-mono text-cyan-200 text-base tabular-nums">{seoScore}%</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold">
            <div className={titleOk ? 'text-emerald-300' : 'text-amber-200'}>
              {titleOk ? '✔' : '○'} Title ұзындығы
            </div>
            <div className={descOk ? 'text-emerald-300' : 'text-amber-200'}>
              {descOk ? '✔' : '○'} Meta сипаттама
            </div>
            <div className={httpsOk ? 'text-emerald-300' : 'text-amber-200'}>
              {httpsOk ? '✔' : '○'} HTTPS қауіпсіздігі
            </div>
            <div className={hasAlt ? 'text-emerald-300' : 'text-amber-200'}>
              {hasAlt ? '✔' : '○'} Сурет ALT тегі
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
