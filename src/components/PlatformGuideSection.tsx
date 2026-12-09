import { useState } from 'react';
import { BookOpen, GraduationCap, ShieldCheck } from 'lucide-react';

export type GuideTabId = 'register' | 'inside' | 'teacher';

export function GuideIllustration({ variant }: { variant: string }) {
  switch (variant) {
    case 'g1':
      return (
        <svg viewBox="0 0 280 156" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="guideBg1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#eff6ff" />
              <stop offset="100%" stopColor="#ede9fe" />
            </linearGradient>
          </defs>
          <rect width="280" height="156" rx="12" fill="url(#guideBg1)" />
          <rect x="28" y="20" width="224" height="116" rx="14" fill="#ffffff" stroke="#c7d2fe" strokeWidth="1.5" />
          <text x="140" y="45" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f1b4d">
            INFORMATIKA
          </text>
          <text x="140" y="59" textAnchor="middle" fontSize="8" fill="#64748b">
            Студент не Оқытушы батырмасын басыңыз
          </text>
          {/* Google Sign-In miniature button */}
          <rect x="48" y="74" width="184" height="34" rx="10" fill="#2563eb" />
          <circle cx="70" cy="91" r="10" fill="#ffffff" />
          <text x="70" y="95" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2563eb">
            G
          </text>
          <text x="148" y="94" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
            Google арқылы кіру
          </text>
          <rect x="76" y="117" width="128" height="6" rx="3" fill="#e2e8f0" />
        </svg>
      );

    case 'g2':
      return (
        <svg viewBox="0 0 280 156" className="w-full h-full" aria-hidden="true">
          <rect width="280" height="156" rx="12" fill="#f0f9ff" />
          <rect x="30" y="16" width="220" height="124" rx="14" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.5" />
          <text x="46" y="37" fontSize="9.5" fontWeight="800" fill="#0f1b4d">
            Профильді толтыру (1 рет)
          </text>
          <rect x="46" y="47" width="188" height="24" rx="7" fill="#f8fafc" stroke="#7dd3fc" strokeWidth="1.4" />
          <text x="55" y="62" fontSize="8.5" fontWeight="600" fill="#0f1b4d">
            Асан Әсетов
          </text>
          <text x="225" y="62" textAnchor="end" fontSize="7" fontWeight="700" fill="#0284c7">
            Аты-жөні
          </text>
          <rect x="46" y="77" width="188" height="24" rx="7" fill="#f8fafc" stroke="#7dd3fc" strokeWidth="1.4" />
          <text x="55" y="92" fontSize="8.5" fontWeight="600" fill="#0f1b4d">
            ИС-21
          </text>
          <text x="225" y="92" textAnchor="end" fontSize="7" fontWeight="700" fill="#0284c7">
            Топ
          </text>
          <rect x="46" y="108" width="188" height="22" rx="8" fill="#4f46e5" />
          <text x="140" y="122" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff">
            Тіркелуді аяқтау
          </text>
        </svg>
      );

    case 'g3':
      return (
        <svg viewBox="0 0 280 156" className="w-full h-full" aria-hidden="true">
          <rect width="280" height="156" rx="12" fill="#f5f3ff" />
          <rect x="26" y="20" width="228" height="116" rx="14" fill="#170c47" stroke="#818cf8" strokeWidth="1.5" />
          <text x="42" y="42" fontSize="8.5" fontWeight="700" fill="#67e8f9">
            GOOGLE БҰЛТТЫҚ САҚТАУ
          </text>
          <text x="42" y="66" fontSize="18" fontWeight="800" fill="#ffffff">
            240 XP · 40%
          </text>
          <rect x="42" y="78" width="196" height="8" rx="4" fill="rgba(255,255,255,0.16)" />
          <rect x="42" y="78" width="110" height="8" rx="4" fill="#22d3ee" />
          <rect x="42" y="96" width="92" height="26" rx="7" fill="rgba(255,255,255,0.12)" />
          <text x="88" y="112" textAnchor="middle" fontSize="8" fontWeight="700" fill="#e0e7ff">
            Ноутбук
          </text>
          <rect x="146" y="96" width="92" height="26" rx="7" fill="rgba(255,255,255,0.12)" />
          <text x="192" y="112" textAnchor="middle" fontSize="8" fontWeight="700" fill="#6ee7b7">
            Смартфон
          </text>
        </svg>
      );

    case 'in1':
      return (
        <svg viewBox="0 0 280 156" className="w-full h-full" aria-hidden="true">
          <rect width="280" height="156" rx="12" fill="#eff6ff" />
          <rect x="24" y="16" width="232" height="124" rx="14" fill="#ffffff" stroke="#bfdbfe" strokeWidth="1.5" />
          <rect x="38" y="28" width="204" height="32" rx="8" fill="#312e81" />
          <text x="48" y="43" fontSize="7.5" fontWeight="700" fill="#67e8f9">
            ДӘРІС МАТЕРИАЛЫ
          </text>
          <text x="48" y="54" fontSize="9" fontWeight="800" fill="#ffffff">
            10 модуль · 30 сабақ
          </text>
          <rect x="38" y="68" width="98" height="26" rx="7" fill="#f0f9ff" stroke="#bae6fd" />
          <text x="46" y="84" fontSize="8" fontWeight="700" fill="#0f1b4d">
            01 Мақсаттар
          </text>
          <rect x="144" y="68" width="98" height="26" rx="7" fill="#f5f3ff" stroke="#ddd6fe" />
          <text x="152" y="84" fontSize="8" fontWeight="700" fill="#0f1b4d">
            02 Терминдер
          </text>
          <rect x="38" y="101" width="204" height="26" rx="7" fill="#f8fafc" stroke="#e2e8f0" />
          <text x="48" y="117" fontSize="8" fontWeight="600" fill="#475569">
            Қысқа теория және өмірлік мысалдар
          </text>
        </svg>
      );

    case 'in2':
      return (
        <svg viewBox="0 0 280 156" className="w-full h-full" aria-hidden="true">
          <rect width="280" height="156" rx="12" fill="#ecfeff" />
          <rect x="24" y="16" width="232" height="124" rx="14" fill="#ffffff" stroke="#a5f3fc" strokeWidth="1.5" />
          <text x="40" y="36" fontSize="9.5" fontWeight="800" fill="#0f1b4d">
            9 Виртуалды зертхана
          </text>
          <rect x="40" y="46" width="124" height="78" rx="10" fill="#0f172a" />
          <text x="50" y="66" fontSize="8.5" fontWeight="700" fill="#22d3ee">
            CPU / RAM · Бинарлы код
          </text>
          <rect x="50" y="76" width="104" height="8" rx="4" fill="#334155" />
          <rect x="50" y="76" width="72" height="8" rx="4" fill="#38bdf8" />
          <rect x="50" y="94" width="46" height="18" rx="5" fill="#7c3aed" />
          <text x="73" y="106" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#ffffff">
            0101
          </text>
          <rect x="104" y="94" width="50" height="18" rx="5" fill="#0ea5e9" />
          <text x="129" y="106" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#ffffff">
            Іске қосу
          </text>
          <rect x="174" y="46" width="68" height="36" rx="8" fill="#f0f9ff" stroke="#bae6fd" />
          <text x="208" y="67" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0284c7">
            Флеш-карта
          </text>
          <rect x="174" y="88" width="68" height="36" rx="8" fill="#f5f3ff" stroke="#ddd6fe" />
          <text x="208" y="109" textAnchor="middle" fontSize="8" fontWeight="700" fill="#6d28d9">
            Блиц ойын
          </text>
        </svg>
      );

    case 'in3':
      return (
        <svg viewBox="0 0 280 156" className="w-full h-full" aria-hidden="true">
          <rect width="280" height="156" rx="12" fill="#f5f3ff" />
          <rect x="24" y="16" width="232" height="124" rx="14" fill="#ffffff" stroke="#ddd6fe" strokeWidth="1.5" />
          <text x="40" y="37" fontSize="9.5" fontWeight="800" fill="#0f1b4d">
            Тапсырмалар мен Өзіндік тест
          </text>
          <rect x="40" y="48" width="96" height="34" rx="8" fill="#ecfdf5" stroke="#6ee7b7" />
          <text x="88" y="69" textAnchor="middle" fontSize="9" fontWeight="800" fill="#047857">
            +20 XP Дұрыс
          </text>
          <rect x="144" y="48" width="96" height="34" rx="8" fill="#eff6ff" stroke="#93c5fd" />
          <text x="192" y="69" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1d4ed8">
            Тест ≥ 70%
          </text>
          <rect x="40" y="92" width="200" height="32" rx="9" fill="#1e1b4b" />
          <text x="54" y="112" fontSize="8.5" fontWeight="700" fill="#67e8f9">
            Сабақты меңгеру сыйақысы: +50 XP
          </text>
        </svg>
      );

    case 'in4':
      return (
        <svg viewBox="0 0 280 156" className="w-full h-full" aria-hidden="true">
          <rect width="280" height="156" rx="12" fill="#ecfdf5" />
          <rect x="28" y="18" width="224" height="120" rx="14" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1.5" />
          <text x="46" y="42" fontSize="8.5" fontWeight="700" fill="#67e8f9">
            ЖЕКЕ ҮЛГЕРІМ ЖӘНЕ СЕРТИФИКАТ
          </text>
          <rect x="46" y="54" width="188" height="44" rx="10" fill="rgba(255,255,255,0.14)" />
          <text x="60" y="73" fontSize="11" fontWeight="800" fill="#ffffff">
            Сертификат · Асан Әсетов
          </text>
          <text x="60" y="88" fontSize="8" fill="#dbeafe">
            30 / 30 сабақ сәтті аяқталды
          </text>
          <rect x="46" y="106" width="92" height="20" rx="6" fill="#ffffff" />
          <text x="92" y="119" textAnchor="middle" fontSize="8" fontWeight="800" fill="#0f1b4d">
            Басып шығару
          </text>
        </svg>
      );

    case 't1':
      return (
        <svg viewBox="0 0 280 156" className="w-full h-full" aria-hidden="true">
          <rect width="280" height="156" rx="12" fill="#f5f3ff" />
          <rect x="30" y="18" width="220" height="120" rx="14" fill="#ffffff" stroke="#c4b5fd" strokeWidth="1.8" />
          <text x="48" y="42" fontSize="10" fontWeight="800" fill="#0f1b4d">
            Оқытушы кіруі
          </text>
          <text x="48" y="56" fontSize="8" fill="#64748b">
            Google аккаунт арқылы қорғалған
          </text>
          <rect x="48" y="72" width="184" height="32" rx="9" fill="#6d28d9" />
          <text x="140" y="92" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">
            Google арқылы кіру (Оқытушы)
          </text>
          <rect x="48" y="112" width="184" height="12" rx="6" fill="#f3e8ff" />
        </svg>
      );

    case 't2':
      return (
        <svg viewBox="0 0 280 156" className="w-full h-full" aria-hidden="true">
          <rect width="280" height="156" rx="12" fill="#eef2ff" />
          <rect x="24" y="16" width="232" height="124" rx="14" fill="#ffffff" stroke="#c7d2fe" strokeWidth="1.5" />
          <text x="40" y="36" fontSize="9.5" fontWeight="800" fill="#0f1b4d">
            Студенттер мен топтар журналы
          </text>
          <rect x="40" y="46" width="200" height="18" rx="4" fill="#f8fafc" />
          <text x="48" y="58" fontSize="7.5" fontWeight="700" fill="#475569">
            Аты-жөні · Топ · Сабақ · XP
          </text>
          <rect x="40" y="68" width="200" height="22" rx="5" fill="#f5f3ff" />
          <text x="48" y="82" fontSize="8" fontWeight="700" fill="#0f1b4d">
            Асан Әсетов — ИС-21 — 12/30 — 340 XP
          </text>
          <rect x="40" y="94" width="200" height="22" rx="5" fill="#f0f9ff" />
          <text x="48" y="108" fontSize="8" fontWeight="700" fill="#0f1b4d">
            Айдана Нұрлан — ИС-21 — 18/30 — 520 XP
          </text>
        </svg>
      );

    case 't3':
    default:
      return (
        <svg viewBox="0 0 280 156" className="w-full h-full" aria-hidden="true">
          <rect width="280" height="156" rx="12" fill="#ecfdf5" />
          <rect x="28" y="20" width="224" height="116" rx="14" fill="#ffffff" stroke="#a7f3d0" strokeWidth="1.5" />
          <text x="46" y="44" fontSize="9.5" fontWeight="800" fill="#0f1b4d">
            Есеп жүктеу және рұқсат беру
          </text>
          <rect x="46" y="58" width="110" height="28" rx="8" fill="#059669" />
          <text x="101" y="75" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff">
            CSV (Excel) жүктеу
          </text>
          <rect x="164" y="58" width="70" height="28" rx="8" fill="#eff6ff" stroke="#93c5fd" />
          <text x="199" y="75" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1d4ed8">
            UID қосу
          </text>
          <text x="46" y="108" fontSize="8" fill="#475569">
            Топ бойынша сүзгі және Excel-де ашу
          </text>
        </svg>
      );
  }
}

export function PlatformGuideSection() {
  const [tab, setTab] = useState<GuideTabId>('register');

  const cardsByTab: Record<
    GuideTabId,
    { step: string; title: string; desc: string; variant: string }[]
  > = {
    register: [
      {
        step: '01',
        title: 'Google арқылы кіруді басыңыз',
        desc: 'Жоғарыдағы «Студент» немесе «Оқытушы» бөлімінен Google арқылы кіру батырмасын таңдаңыз.',
        variant: 'g1',
      },
      {
        step: '02',
        title: 'Аты-жөніңіз бен тобыңызды жазыңыз',
        desc: 'Алғашқы кіру кезінде аты-жөніңіз бен оқу тобыңызды (мысалы, ИС-21) бір рет енгізесіз.',
        variant: 'g2',
      },
      {
        step: '03',
        title: 'Деректер серверде сақталады',
        desc: 'Барлық нәтиже, XP және тест бағалары Google аккаунтыңызға бекітіліп, кез келген құрылғыдан ашылады.',
        variant: 'g3',
      },
    ],
    inside: [
      {
        step: '01',
        title: 'Құрылымдалған теория мен терминдер',
        desc: '10 модуль мен 30 сабақтың толық дәрісін оқып, өмірлік мысалдар мен негізгі ұғымдарды меңгересіз.',
        variant: 'in1',
      },
      {
        step: '02',
        title: '9 виртуалды зертхана және ойындар',
        desc: 'Сиқырлы симуляторлар, флеш-карталар, жұп табу және блиц ойыны арқылы тәжірибе жасайсыз.',
        variant: 'in2',
      },
      {
        step: '03',
        title: 'Тапсырмалар мен өзін-өзі тексеру',
        desc: '5 түрлі тапсырманы орындап XP жинайсыз. 10 сұрақтық тестте ≥70% жинасаңыз, сабақ меңгеріледі.',
        variant: 'in3',
      },
      {
        step: '04',
        title: 'Жеке үлгерім және сертификат',
        desc: 'Прогресіңізді бақылап, барлық сабақты аяқтаған соң атаулы сертификатты басып шығарасыз.',
        variant: 'in4',
      },
    ],
    teacher: [
      {
        step: '01',
        title: 'Оқытушы аккаунтымен кіру',
        desc: 'Педагог Google аккаунтымен кіргенде оқытушы панеліне тікелей өтеді.',
        variant: 't1',
      },
      {
        step: '02',
        title: 'Барлық студенттерді бақылау',
        desc: 'Тіркелген студенттердің тобы, аяқтаған сабақтары және жинаған XP ұпайлары серверден көрінеді.',
        variant: 't2',
      },
      {
        step: '03',
        title: 'Excel есебі және жаңа оқытушы қосу',
        desc: 'Нәтижені CSV түрінде жүктеп, әріптестерге UID арқылы оқытушы рұқсатын бере аласыз.',
        variant: 't3',
      },
    ],
  };

  const cards = cardsByTab[tab];

  return (
    <section className="border-t border-slate-200/80 bg-white/88 backdrop-blur-xl px-6 sm:px-8 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d] leading-tight">
            Нұсқаулық: қалай тіркелуге болады және ішінде не бар?
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Платформаны қолдану қадамдары мен мүмкіндіктері суреттермен көрсетілген
          </p>
        </div>

        {/* Clean segmented tab switcher */}
        <div className="inline-flex flex-wrap gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200/80">
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              tab === 'register'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-[#0f1b4d]'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Қалай тіркелемін</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('inside')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              tab === 'inside'
                ? 'bg-[#0f1b4d] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#0f1b4d]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Ішінде не істеуге болады</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('teacher')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              tab === 'teacher'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-[#0f1b4d]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Оқытушыға</span>
          </button>
        </div>
      </div>

      <div
        className={`grid grid-cols-1 gap-4 ${
          cards.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'
        }`}
      >
        {cards.map((card) => (
          <div
            key={card.step}
            className="rounded-2xl bg-slate-50/90 border border-slate-200/90 overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/9] w-full bg-white p-2 border-b border-slate-200/70">
              <GuideIllustration variant={card.variant} />
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <div className="text-xs font-mono font-bold text-blue-700 tabular-nums mb-1">
                {card.step}. {card.title}
              </div>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">{card.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
