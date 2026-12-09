import { ArrowRight, BookOpen, Check, Cloud, Code2, Cpu, Gamepad2, Globe, HelpCircle, Library, TrendingUp, Zap } from 'lucide-react';
import { D, L, N, MODULE_PALETTE, firstLessonOf, totalTaskCount } from '../utils/storage';
import type { UserProgress, UserSession } from '../types/curriculum';
import { ModuleHoverSvg } from './ModuleHoverSvg';
import { GuideIllustration } from './PlatformGuideSection';

interface HomePageProps {
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
}

export function HomePage({ user, progress, onNavigate }: HomePageProps) {
  const doneCount = Object.keys(progress.done).length;
  const pct = Math.round((doneCount / N) * 100);
  const nextIdx = L.findIndex((_, i) => !progress.done[i]);
  const startLessonIdx = nextIdx < 0 ? 0 : nextIdx;
  const isStudent = user.role === 's';
  const totalTasks = totalTaskCount();

  return (
    <div className="relative">
      {/* ===== NEXORA-STYLE LUMINOUS COSMIC HERO CARD OVER SKY + CLOUDS ===== */}
      <div className="max-w-[1260px] mx-auto px-3 sm:px-6 pt-2">
        <section className="aurora-cosmic-card relative overflow-hidden rounded-[24px] sm:rounded-[28px] px-4 sm:px-8 pt-5 sm:pt-6 pb-6 sm:pb-8 text-white shadow-[0_28px_70px_-22px_rgba(29,78,216,0.45)] border border-white/35">
          {/* Orbital geometry rings & glowing specks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[50%] -translate-x-1/2 -translate-y-1/2 w-[980px] h-[380px] rounded-[50%] border border-white/15 -rotate-6"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 w-[680px] h-[270px] rounded-[50%] border border-violet-200/20 rotate-3"
          />

          <div className="relative z-10 max-w-[1160px] mx-auto">
            {/* Centered Hero Headline */}
            <div className="text-center max-w-2xl mx-auto">
              <div className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-white/95 mb-2">
                ОҚУ · ТӘЖІРИБЕ · ӨЗІН-ӨЗІ ТЕКСЕРУ
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.1] text-balance text-white">
                Информатиканы бірге үйренейік
              </h1>
              <p className="mt-2.5 text-xs sm:text-[15px] text-white/95 max-w-xl mx-auto leading-relaxed">
                Қазақ тіліндегі интерактивті курс: {D.SEC.length} модуль, {N} сабақ, виртуалды
                зертханалар және {totalTasks} тапсырма. Жүйе үлгеріміңізді есептеп, келесі
                қадамды бағыттайды.
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="mt-4 sm:mt-5 grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate(`#/l/${startLessonIdx}`)}
                  className="col-span-2 sm:col-span-1 px-5 py-2.5 rounded-full bg-white text-[#0f1b4d] font-bold text-xs sm:text-sm shadow-[0_14px_30px_-10px_rgba(7,22,110,0.65)] hover:bg-violet-50 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {isStudent
                      ? doneCount > 0
                        ? 'Оқуды жалғастыру'
                        : 'Оқуды бастау'
                      : 'Курсты ашу'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('#/games')}
                  className="px-3.5 py-2.5 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white font-semibold text-xs sm:text-sm hover:bg-white/25 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4 shrink-0" />
                  <span>Ойындар (4)</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('#/guide')}
                  className="px-3.5 py-2.5 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white font-semibold text-xs sm:text-sm hover:bg-white/25 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 shrink-0" />
                  <span>Нұсқаулық</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('#/lib')}
                  className="col-span-2 sm:col-span-1 px-4 py-2.5 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white font-semibold text-xs sm:text-sm hover:bg-white/25 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Library className="w-4 h-4 shrink-0" />
                  <span>Кітапхана</span>
                </button>
              </div>
            </div>

            {/* ===== COMPACT 3-COLUMN SHOWCASE WITH HARMONIOUS CONTRAST ===== */}
            <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              {/* Left Floating Cards (Crisp Frosted White / Lavender Pearl — zero blue-on-blue) */}
              <div className="lg:col-span-4 space-y-3.5 flex flex-col justify-center">
                <div className="rounded-2xl p-4 bg-gradient-to-br from-white/95 via-white/92 to-violet-50/95 backdrop-blur-xl border border-white text-[#0f1b4d] shadow-[0_20px_44px_-16px_rgba(12,18,68,0.5)] animate-float-slow lg:-rotate-1 hover:rotate-0 transition-transform duration-300">
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 grid place-items-center shadow-md shrink-0">
                      <Zap className="w-4 h-4 text-white" />
                    </div>
                    <h2 className="text-sm sm:text-base font-bold tracking-tight text-[#0f1b4d]">
                      Жылдам меңгеру
                    </h2>
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-[13px] text-slate-600 font-medium">
                    <li className="flex items-center gap-2.5">
                      <span className="w-4 h-4 rounded-full bg-violet-100 text-violet-600 grid place-items-center shrink-0">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                      <span>Құрылымдалған теория мен мысалдар</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="w-4 h-4 rounded-full bg-violet-100 text-violet-600 grid place-items-center shrink-0">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                      <span>9 интерактивті виртуалды зертхана</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="w-4 h-4 rounded-full bg-violet-100 text-violet-600 grid place-items-center shrink-0">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                      <span>5 түрлі тапсырма және тест</span>
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl p-4 bg-white/95 backdrop-blur-xl border border-white text-[#0f1b4d] shadow-[0_18px_38px_-16px_rgba(12,18,68,0.45)] lg:ml-5 animate-float-alt">
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 text-white grid place-items-center shadow-md shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold leading-tight">Оқу барысы</div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {doneCount} / {N} сабақ меңгерілді
                      </div>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-teal-500 to-violet-500 transition-all duration-500"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-500 tabular-nums">
                    <span>Ағымдағы нәтиже</span>
                    <span className="text-violet-700 font-extrabold text-xs">{pct}%</span>
                  </div>
                </div>
              </div>

              {/* Center 3D Isometric Glass Stack */}
              <div className="lg:col-span-4 relative flex items-center justify-center py-2 min-h-[205px]">
                {/* Soft Luminous Halo behind prism so layers stand out crisply */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute w-56 h-56 rounded-full bg-[radial-gradient(circle,rgba(216,180,254,0.42)_0%,rgba(103,232,249,0.2)_50%,transparent_75%)] blur-xl"
                />

                {/* Floating Orbital App Tiles */}
                <div className="hidden sm:grid w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 text-white place-items-center shadow-xl border border-white/60 absolute left-5 top-4 animate-float-slow z-20">
                  <Cloud className="w-4 h-4" />
                </div>
                <div className="hidden sm:grid w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-400 to-violet-600 text-white place-items-center shadow-xl border border-white/60 absolute right-5 top-6 animate-float-alt z-20">
                  <Cpu className="w-4 h-4" />
                </div>
                <div className="hidden sm:grid w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white place-items-center shadow-xl border border-white/60 absolute left-10 bottom-2 animate-float-alt z-20">
                  <Code2 className="w-4 h-4" />
                </div>
                <div className="hidden sm:grid w-10 h-10 rounded-xl bg-gradient-to-br from-violet-400 to-purple-700 text-white place-items-center shadow-xl border border-white/60 absolute right-8 bottom-3 animate-float-slow z-20">
                  <Globe className="w-4 h-4" />
                </div>

                <svg
                  viewBox="0 0 420 340"
                  className="relative z-10 w-full max-w-[245px] drop-shadow-[0_28px_32px_rgba(9,6,48,0.45)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="prismBase" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#c084fc" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#6d28d9" stopOpacity="0.92" />
                    </linearGradient>
                    <linearGradient id="prismMid" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.92" />
                      <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.88" />
                    </linearGradient>
                    <linearGradient id="prismTop" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                      <stop offset="55%" stopColor="#e0f2fe" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#ddd6fe" stopOpacity="0.9" />
                    </linearGradient>
                  </defs>

                  {/* Layer 1 (Bottom - Violet Prism) */}
                  <g className="animate-stack-layer" style={{ animationDelay: '-3.6s' }}>
                    <path d="M210 175 L360 245 L210 315 L60 245 Z" fill="url(#prismBase)" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" />
                    <path d="M60 245 L210 315 L210 332 L60 262 Z" fill="#5b21b6" fillOpacity="0.75" />
                    <path d="M360 245 L210 315 L210 332 L360 262 Z" fill="#4c1d95" fillOpacity="0.9" />
                  </g>

                  {/* Layer 2 (Cyan-Aqua Prism) */}
                  <g className="animate-stack-layer" style={{ animationDelay: '-2.4s' }}>
                    <path d="M210 132 L360 202 L210 272 L60 202 Z" fill="url(#prismMid)" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" />
                    <path d="M60 202 L210 272 L210 288 L60 218 Z" fill="#0891b2" fillOpacity="0.6" />
                    <path d="M360 202 L210 272 L210 288 L360 218 Z" fill="#0e7490" fillOpacity="0.8" />
                  </g>

                  {/* Layer 3 */}
                  <g className="animate-stack-layer" style={{ animationDelay: '-1.2s' }}>
                    <path d="M210 89 L360 159 L210 229 L60 159 Z" fill="url(#prismTop)" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" />
                    <path d="M60 159 L210 229 L210 244 L60 174 Z" fill="#c4b5fd" fillOpacity="0.7" />
                    <path d="M360 159 L210 229 L210 244 L360 174 Z" fill="#a78bfa" fillOpacity="0.85" />
                  </g>

                  {/* Layer 4 (Crown) */}
                  <g className="animate-stack-layer">
                    <path d="M210 46 L360 116 L210 186 L60 116 Z" fill="url(#prismTop)" stroke="#ffffff" strokeWidth="1.8" />
                    <path d="M60 116 L210 186 L210 200 L60 130 Z" fill="#e0e7ff" fillOpacity="0.65" />
                    <path d="M360 116 L210 186 L210 200 L360 130 Z" fill="#a5b4fc" fillOpacity="0.78" />
                    <path d="M210 74 L290 116 L210 158 L130 116 Z" fill="rgba(255,255,255,0.6)" />
                  </g>
                </svg>
              </div>

              {/* Right Floating Metric & Sparkline Card (Clean Frosted White Design) */}
              <div className="lg:col-span-4 flex justify-center">
                <div className="rounded-2xl p-4 bg-gradient-to-br from-white/97 via-white/95 to-sky-50/95 backdrop-blur-xl border border-white text-[#0f1b4d] w-full shadow-[0_22px_48px_-14px_rgba(12,18,68,0.5)] animate-float-slow lg:rotate-1 hover:rotate-0 transition-transform duration-300">
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-violet-600 grid place-items-center shadow-md shrink-0">
                      <TrendingUp className="w-4 h-4 text-white" />
                    </div>
                    <h2 className="text-sm sm:text-base font-bold tracking-tight text-[#0f1b4d]">
                      {isStudent ? 'Сенің нәтижең' : 'Платформа көлемі'}
                    </h2>
                  </div>

                  <div className="text-3xl sm:text-[34px] font-extrabold tracking-tight tabular-nums leading-tight text-[#0f1b4d]">
                    {isStudent ? `${progress.pts} XP` : `${N} сабақ`}
                  </div>
                  <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                    {isStudent ? `${pct}% курс аяқталды` : 'Қазақ тіліндегі толық бағдарлама'}
                  </p>

                  {/* Smooth Vibrant Sparkline on White */}
                  <div className="mt-3 h-14 w-full">
                    <svg viewBox="0 0 280 76" className="w-full h-full overflow-visible" aria-hidden="true">
                      <defs>
                        <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.32" />
                          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.02" />
                        </linearGradient>
                        <linearGradient id="sparkStroke" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#0ea5e9" />
                          <stop offset="55%" stopColor="#4f46e5" />
                          <stop offset="100%" stopColor="#9333ea" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 66 C40 62, 58 40, 98 42 C134 44, 152 24, 192 29 C222 33, 245 14, 280 8 L280 76 L0 76 Z"
                        fill="url(#sparkFill)"
                      />
                      <path
                        d="M0 66 C40 62, 58 40, 98 42 C134 44, 152 24, 192 29 C222 33, 245 14, 280 8"
                        fill="none"
                        stroke="url(#sparkStroke)"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <circle cx="280" cy="8" r="5" fill="#9333ea" stroke="#ffffff" strokeWidth="2" />
                    </svg>
                  </div>

                  <div className="mt-2.5 pt-3 border-t border-slate-200/80 grid grid-cols-3 gap-2 tabular-nums">
                    <div>
                      <div className="text-sm font-extrabold text-sky-600">{D.SEC.length}</div>
                      <div className="text-[11px] font-medium text-slate-500">Модуль</div>
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{N}</div>
                      <div className="text-[11px] font-medium text-slate-500">Сабақ</div>
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-violet-600">{totalTasks}</div>
                      <div className="text-[11px] font-medium text-slate-500">Тапсырма</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ===== CONTENT BELOW HERO ===== */}
      <div className="max-w-[1220px] mx-auto px-3 sm:px-6 pb-20 mt-7 sm:mt-9 relative z-20">
        {/* 10 Colorful Modules */}
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5 sm:mb-6">
          <div>
            <h2 className="text-xl sm:text-4xl font-extrabold tracking-tight text-[#0f1b4d]">
              Он модуль.{' '}
              <span className="text-blue-600">Қауіпсіздіктен желіге дейін.</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('#/l')}
            className="text-sm font-bold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Барлық сабақтар</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-5">
          {D.SEC.map((sec, k) => {
            const firstIdx = firstLessonOf(k);
            const count = D.CNT[k];
            let doneInSec = 0;
            for (let j = 0; j < count; j++) {
              if (progress.done[firstIdx + j]) doneInSec++;
            }
            const pal = MODULE_PALETTE[k % MODULE_PALETTE.length];

            return (
              <a
                key={k}
                href={`#/l/${firstIdx}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`#/l/${firstIdx}`);
                }}
                className="group bg-white rounded-[26px] p-2.5 border border-blue-100/90 transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
                style={{
                  boxShadow: `0 20px 38px -24px ${pal.glow}`,
                }}
              >
                <div
                  className="relative aspect-[5/4] rounded-[18px] overflow-hidden grid place-items-center"
                  style={{
                    background: `linear-gradient(135deg, ${pal.from}, ${pal.to})`,
                  }}
                >
                  {/* Decorative glowing orbs */}
                  <div className="absolute -right-6 -top-8 w-28 h-28 rounded-full bg-white/25 pointer-events-none" />
                  <div className="absolute -left-5 -bottom-9 w-24 h-24 rounded-full bg-white/20 pointer-events-none" />

                  <div className="relative z-0 w-16 h-16 rounded-2xl bg-white/35 border border-white/75 backdrop-blur-sm grid place-items-center text-3xl shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    <span>{sec[0]}</span>
                  </div>

                  <ModuleHoverSvg moduleIndex={k} accentColor={pal.accent} />
                </div>

                <div className="px-2 pt-3.5 pb-2 flex-1 flex flex-col">
                  <div className="text-[11px] font-bold tracking-wide text-slate-400 uppercase mb-1">
                    {k + 1}-модуль · {count} сабақ
                  </div>
                  <h3 className="text-sm font-bold text-[#0f1b4d] leading-snug line-clamp-2 mb-3">
                    {sec[1].split('.')[0]}
                  </h3>
                  <div className="mt-auto">
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(doneInSec / count) * 100}%`,
                          background: `linear-gradient(90deg, ${pal.from}, ${pal.to})`,
                        }}
                      />
                    </div>
                    <div
                      className="mt-1.5 text-xs font-bold tabular-nums"
                      style={{ color: pal.accent }}
                    >
                      {doneInSec} / {count} аяқталды
                    </div>
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        {/* 4-Step Learning Process */}
        <div className="mt-16 mb-6">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0f1b4d]">
            Төрт қадам. <span className="text-blue-600">Теориядан түйінге дейін.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              title: 'Теорияны оқу',
              desc: 'Сабақ мақсаты, толық дәріс, негізгі терминдер және өмірлік мысалдар.',
              grad: 'from-blue-500 to-indigo-600',
              variant: 'in1',
            },
            {
              step: '02',
              title: 'Зертхана',
              desc: 'Интерактивті симуляторлар, флеш-карталар, жұп табу және блиц ойыны.',
              grad: 'from-cyan-500 to-blue-600',
              variant: 'in2',
            },
            {
              step: '03',
              title: 'Тапсырмалар мен тест',
              desc: '5 түрлі тапсырма XP береді. 10 сұрақтық тексеруде ≥70% жинау жеткілікті.',
              grad: 'from-violet-500 to-purple-600',
              variant: 'in3',
            },
            {
              step: '04',
              title: 'Түйін және сертификат',
              desc: 'Негізгі қорытындылар, шығармашылық жазба және қорытынды сертификат.',
              grad: 'from-emerald-500 to-teal-600',
              variant: 'in4',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-3xl overflow-hidden border border-blue-100/90 shadow-[0_14px_34px_-22px_rgba(37,99,235,0.28)] flex flex-col"
            >
              <div className="aspect-[16/9] w-full bg-slate-50/70 p-2 border-b border-blue-100/70">
                <GuideIllustration variant={item.variant} />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-2.5 mb-2">
                  <div
                    className={`w-8 h-8 rounded-xl bg-gradient-to-br ${item.grad} text-white font-mono text-xs font-bold grid place-items-center shadow-sm shrink-0`}
                  >
                    {item.step}
                  </div>
                  <h3 className="text-base font-bold text-[#0f1b4d] leading-tight">{item.title}</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
