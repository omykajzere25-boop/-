import { useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, RotateCcw } from 'lucide-react';
import { fetchStudentsForTeacher, grantTeacherRoleByUid } from '../services/backend';
import {
  D,
  L,
  N,
  getLevelName,
  lessonNum,
  lessonTaskCount,
} from '../utils/storage';
import { ttsManager, useKazakhSpeech } from '../utils/ttsPlayer';
import { GlossaryAudioBar, SpeakButton } from './AudioTheoryPlayer';
import type { FirestoreUserProfile, UserProgress, UserSession } from '../types/curriculum';

/* ==================== ТАПСЫРМАЛАР ТІЗІМІ ==================== */
export function TasksPage({
  progress,
  onNavigate,
}: {
  progress: UserProgress;
  onNavigate: (hash: string) => void;
}) {
  return (
    <div className="max-w-[1220px] mx-auto px-3 sm:px-6 py-6 sm:py-8 pb-20">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f1b4d] tracking-tight">Тапсырмалар</h1>
      <p className="text-xs sm:text-sm text-slate-600 mt-1 mb-5 sm:mb-6">
        Тапсырмаларды сабақ арқылы орындайсыз. Сабақты таңдаңыз.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {L.map((lesson, i) => {
          const total = lessonTaskCount(i);
          const doneInLesson = Object.keys(progress.ans).filter((k) =>
            k.startsWith(`${i}:`)
          ).length;
          const isDone = !!progress.done[i];

          return (
            <a
              key={i}
              href={`#/l/${i}/tk`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`#/l/${i}/tk`);
              }}
              className={`bg-white rounded-2xl p-5 border transition-all hover:-translate-y-1 flex flex-col gap-2.5 shadow-[0_12px_28px_-20px_rgba(37,99,235,0.28)] ${
                isDone ? 'border-emerald-300' : 'border-blue-100'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                <span className="font-mono bg-slate-100 text-[#0f1b4d] px-2.5 py-0.5 rounded-lg">
                  {lessonNum(i)}
                </span>
                <span className={isDone ? 'text-emerald-700' : 'text-blue-700'}>
                  {doneInLesson} / {total}
                </span>
              </div>
              <div className="font-bold text-sm text-[#0f1b4d] leading-snug">
                {lesson.t.split('.')[0]}
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden mt-auto">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-600"
                  style={{ width: `${(doneInLesson / Math.max(1, total)) * 100}%` }}
                />
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{total} тапсырма</span>
                <span className="text-blue-700 font-bold">Орындау →</span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== ГЛОССАРИЙ ==================== */
export function GlossaryPage({ onNavigate }: { onNavigate: (hash: string) => void }) {
  const [filter, setFilter] = useState('');
  const speech = useKazakhSpeech();

  useEffect(() => {
    return () => {
      ttsManager.stop();
    };
  }, []);

  const terms = useMemo(() => {
    const list: [string, string, number][] = [];
    L.forEach((lesson, i) => {
      const [tm, df] = lesson.tm.split('|');
      list.push([tm, df, i]);
      D.TK[i].m.forEach((pair) => list.push([pair[0], pair[1], i]));
    });
    return list.sort((a, b) => a[0].localeCompare(b[0], 'kk'));
  }, []);

  const filtered = terms.filter(([term, def]) =>
    (term + ' ' + def).toLowerCase().includes(filter.trim().toLowerCase())
  );

  return (
    <div className="max-w-[1220px] mx-auto px-3 sm:px-6 py-6 sm:py-8 pb-20">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f1b4d] tracking-tight">Глоссарий</h1>
      <p className="text-xs sm:text-sm text-slate-600 mt-1 mb-4 sm:mb-5">
        {terms.length} термин. Дыбыс түймесі арқылы термин мен анықтамасын тыңдаңыз немесе сабаққа өту үшін карточканы басыңыз.
      </p>

      <GlossaryAudioBar />

      <input
        type="search"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Терминді іздеу"
        className="w-full max-w-md px-4 py-2.5 rounded-full border border-blue-200 bg-white text-sm mb-6 focus:border-blue-500"
      />

      {filtered.length === 0 ? (
        <p className="text-sm text-slate-500">Ештеңе табылмады.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.map(([term, def, idx], k) => {
            const termId = `glossary-${idx}-${term}`;
            const isActive =
              speech.activeId === termId &&
              (speech.status === 'playing' || speech.status === 'loading');

            return (
              <div
                key={`${idx}-${term}-${k}`}
                role="button"
                tabIndex={0}
                onClick={() => onNavigate(`#/l/${idx}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate(`#/l/${idx}`);
                  }
                }}
                className={`text-left bg-white rounded-2xl p-4 border transition-all shadow-sm cursor-pointer flex items-start justify-between gap-3 ${
                  isActive
                    ? 'border-blue-400 ring-2 ring-blue-200/80 bg-blue-50/30'
                    : 'border-blue-100 hover:border-blue-300'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-mono font-bold text-sm text-blue-700 mb-1">{term}</div>
                  <div className="text-sm text-slate-600 leading-snug">{def}</div>
                </div>
                <SpeakButton
                  id={termId}
                  label={term}
                  text={`${term}. ${def}`}
                  variant="term"
                  stopPropagation
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ==================== КІТАПХАНА ==================== */
export function LibraryPage() {
  const resources = [
    ['eGov.kz', 'Мемлекеттік қызметтер порталы', 'https://egov.kz'],
    ['Bilimland', 'Қазақстандық білім беру ресурсы', 'https://bilimland.kz'],
    ['Google Docs анықтамасы', 'Құжатпен жұмыс нұсқаулығы', 'https://support.google.com/docs'],
    ['Оқу-ағарту министрлігі', 'Ресми ақпарат', 'https://www.gov.kz/memleket/entities/edu'],
  ];

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-8 pb-20">
      <h1 className="text-3xl font-extrabold text-[#0f1b4d] tracking-tight">
        Электрондық кітапхана
      </h1>
      <p className="text-sm text-slate-600 mt-1 mb-6">
        Анықтамалық ресурстарға сілтемелер.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {resources.map(([title, desc, url]) => (
          <a
            key={title}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white rounded-2xl p-5 border border-blue-100 hover:-translate-y-1 transition-all shadow-sm flex flex-col justify-between gap-3"
          >
            <div>
              <div className="font-bold text-base text-[#0f1b4d] flex items-center justify-between gap-2">
                <span>{title}</span>
                <ExternalLink className="w-4 h-4 text-blue-600 shrink-0" />
              </div>
              <p className="text-sm text-slate-600 mt-1">{desc}</p>
            </div>
            <span className="text-xs font-bold text-blue-700">Ресурсты ашу →</span>
          </a>
        ))}
      </div>
    </div>
  );
}

/* ==================== НҰСҚАУЛЫҚ ==================== */
export function GuidePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-20 space-y-6">
      <h1 className="text-3xl font-extrabold text-[#0f1b4d] tracking-tight">
        Пайдалану нұсқаулығы
      </h1>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-blue-100 shadow-sm">
        <h2 className="text-xl font-bold text-[#0f1b4d] mb-3">Студентке</h2>
        <ol className="list-decimal pl-5 space-y-2 text-sm sm:text-base text-slate-700">
          <li>
            Google аккаунтыңызбен кіріп, аты-жөніңіз бен оқу тобыңызды көрсетіңіз. Барлық
            прогресіңіз серверде автоматты түрде сақталады.
          </li>
          <li>
            «Сабақтар» бөлімінен тақырыпты таңдаңыз. Сол жақта барлық сабақ пен прогресс
            көрінеді.
          </li>
          <li>
            Әр сабақта 5 бөлім бар:{' '}
            <b>Теория, Зертхана, Тапсырмалар, Өзін-өзі тексеру, Түйін</b>.
          </li>
          <li>Тапсырмада қиын болса, «Нұсқау» түймесін басыңыз.</li>
          <li>XP: жеңіл тапсырма 10, орташа 20, күрделі 30–40, сабақты меңгеру +50.</li>
          <li>
            Сабақ меңгерілді деп өзін-өзі тексеруде 70% және одан жоғарғы нәтиже жинағанда саналады.
          </li>
          <li>Іздеу жолағы сабақ пен терминдерді бүкіл платформадан табады.</li>
        </ol>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-blue-100 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-bold text-[#0f1b4d] mb-3">Оқытушыға</h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm sm:text-base text-slate-700">
            <li>Google аккаунты арқылы Оқытушы панеліне кіріңіз.</li>
            <li>
              «Оқытушы» бөлімінде тіркелген барлық студенттер, топтар, XP және аяқталған сабақтар
              серверден тікелей көрінеді.
            </li>
            <li>Нәтижені CSV ретінде жүктеп, Excel-де ашуға болады.</li>
          </ol>
        </div>

        <div>
          <h3 className="text-base font-bold text-[#0f1b4d] mb-2">Бағалау критерийлері</h3>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-600">
                <th className="p-3 border-b border-slate-200">Көрсеткіш</th>
                <th className="p-3 border-b border-slate-200">Талап</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-3 border-b border-slate-100 font-semibold">Сабақ меңгерілді</td>
                <td className="p-3 border-b border-slate-100">Өзін-өзі тексеру кемінде 70%</td>
              </tr>
              <tr>
                <td className="p-3 border-b border-slate-100 font-semibold">Тапсырмалар</td>
                <td className="p-3 border-b border-slate-100">Дұрыс жауап сайын XP</td>
              </tr>
              <tr>
                <td className="p-3 border-b border-slate-100 font-semibold">Шығармашылық</td>
                <td className="p-3 border-b border-slate-100">Түйін бөліміндегі жазбаны тексеру</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ==================== МЕНІҢ ҮЛГЕРІМІМ ==================== */
export function ProgressPage({
  user,
  progress,
  onNavigate,
  onResetProgress,
}: {
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
  onResetProgress: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const doneCount = Object.keys(progress.done).length;
  const pct = Math.round((doneCount / N) * 100);
  const weak = Object.entries(progress.st)
    .filter(([, v]) => v < 70)
    .map(([i]) => Number(i));

  return (
    <div className="max-w-[1220px] mx-auto px-3 sm:px-6 py-6 sm:py-8 pb-20 space-y-5 sm:space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f1b4d] tracking-tight">Менің үлгерімім</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-sm">
          <div className="text-3xl font-extrabold text-[#0f1b4d] tabular-nums">{pct}%</div>
          <div className="text-sm text-slate-500 mt-1">курс аяқталды</div>
        </div>
        <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-sm">
          <div className="text-3xl font-extrabold text-blue-700 tabular-nums">{progress.pts}</div>
          <div className="text-sm text-slate-500 mt-1">XP · {getLevelName(progress.pts)}</div>
        </div>
        <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-sm">
          <div className="text-3xl font-extrabold text-emerald-700 tabular-nums">
            {doneCount} / {N}
          </div>
          <div className="text-sm text-slate-500 mt-1">сабақ меңгерілді</div>
        </div>
      </div>

      {weak.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 space-y-2">
          <h2 className="text-base font-bold text-amber-950">Қайталау керек</h2>
          {weak.map((i) => (
            <div key={i} className="text-sm">
              <button
                type="button"
                onClick={() => onNavigate(`#/l/${i}`)}
                className="font-bold text-blue-700 hover:underline cursor-pointer"
              >
                {lessonNum(i)} {L[i].t.split('.')[0]}
              </button>{' '}
              <span className="text-slate-600">(үздік нәтиже {progress.st[i]}%)</span>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {L.map((lesson, i) => {
          const isDone = !!progress.done[i];
          const testScore = progress.st[i];
          return (
            <a
              key={i}
              href={`#/l/${i}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`#/l/${i}`);
              }}
              className={`bg-white rounded-2xl p-5 border transition-all hover:-translate-y-0.5 flex flex-col gap-2.5 shadow-sm ${
                isDone ? 'border-emerald-300' : 'border-blue-100'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                <span className="font-mono bg-slate-100 px-2.5 py-0.5 rounded-lg text-[#0f1b4d]">
                  {lessonNum(i)}
                </span>
                <span className={isDone ? 'text-emerald-700' : 'text-blue-700'}>
                  {isDone ? 'Меңгерілді' : 'Орындалуда'}
                </span>
              </div>
              <div className="font-bold text-sm text-[#0f1b4d] leading-snug">
                {lesson.t.split('.')[0]}
              </div>
              <div className="mt-auto pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                <span>Тест: {testScore !== undefined ? `${testScore}%` : 'тапсырылмаған'}</span>
                <span className="text-blue-700 font-bold">Сабаққа өту →</span>
              </div>
            </a>
          );
        })}
      </div>

      {doneCount === N && (
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-3xl p-8 shadow-xl space-y-3">
          <h2 className="text-2xl font-extrabold">🎓 Сертификат</h2>
          <p className="text-base">
            <b>{user.name}</b>, {user.group} тобы, «Информатика» курсын сәтті аяқтады.
          </p>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2.5 rounded-full bg-white text-[#0f1b4d] font-bold text-sm cursor-pointer no-print"
          >
            Басып шығару
          </button>
        </div>
      )}

      <div className="pt-2 no-print">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-5 py-2.5 rounded-full bg-white border border-rose-200 text-rose-700 text-sm font-bold hover:bg-rose-50 inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Прогресті тазалау</span>
          </button>
        ) : (
          <div className="inline-flex flex-wrap items-center gap-3 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3 text-sm">
            <span className="font-semibold text-rose-900">
              Прогресс өшіріледі. Жалғастырасыз ба?
            </span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="px-4 py-1.5 rounded-full bg-rose-600 text-white font-bold text-xs cursor-pointer"
            >
              Иә, өшіру
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-4 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
            >
              Бас тарту
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== ОҚЫТУШЫ КАБИНЕТІ ==================== */
export function TeacherCabinetPage({ user }: { user: UserSession }) {
  const [filter, setFilter] = useState('');
  const [students, setStudents] = useState<FirestoreUserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState('');

  const [grantUid, setGrantUid] = useState('');
  const [grantMsg, setGrantMsg] = useState('');

  const loadStudents = async () => {
    setLoading(true);
    setLoadErr('');
    try {
      const list = await fetchStudentsForTeacher(100);
      setStudents(list);
    } catch {
      setLoadErr('Студенттер тізімін жүктеу мүмкін болмады. Оқытушы рұқсатын тексеріңіз.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadStudents();
  }, []);

  const filtered = students.filter((u) =>
    (u.name + ' ' + u.group).toLowerCase().includes(filter.trim().toLowerCase())
  );

  const exportCsv = () => {
    const csv =
      '\ufeffАты-жөні;Топ;Сабақ;XP\n' +
      students.map((u) => [u.name, u.group, u.doneCount, u.pts].join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'informatika.csv';
    a.click();
  };

  const handleGrantTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setGrantMsg('');
    try {
      await grantTeacherRoleByUid(grantUid, user.id);
      setGrantUid('');
      setGrantMsg('Оқытушы рұқсаты сәтті берілді.');
    } catch (err) {
      setGrantMsg(err instanceof Error ? err.message : 'Қате шықты.');
    }
  };

  return (
    <div className="max-w-[1220px] mx-auto px-3 sm:px-6 py-6 sm:py-8 pb-20 space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f1b4d] tracking-tight">
            Оқытушы кабинеті
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Тіркелген студенттердің сервердегі нәтижелері мен аяқталған сабақтар статистикасы.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadStudents()}
          disabled={loading}
          className="px-4 py-2 rounded-full bg-white border border-blue-200 text-xs font-bold text-[#0f1b4d] hover:bg-blue-50 cursor-pointer disabled:opacity-60"
        >
          {loading ? 'Жүктелуде…' : 'Жаңарту'}
        </button>
      </div>

      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-blue-100 shadow-sm space-y-4 overflow-x-auto">
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Аты немесе топ бойынша сүзгі"
          className="w-full max-w-md px-4 py-2.5 rounded-full border border-blue-200 text-sm focus:border-blue-500"
        />

        {loadErr && <p className="text-sm font-semibold text-rose-600">{loadErr}</p>}

        <table className="w-full text-sm border-collapse tabular-nums">
          <thead>
            <tr className="bg-slate-50 text-left text-slate-600">
              <th className="p-3 border-b border-slate-200">Аты-жөні</th>
              <th className="p-3 border-b border-slate-200">Топ</th>
              <th className="p-3 border-b border-slate-200">Сабақ</th>
              <th className="p-3 border-b border-slate-200">XP</th>
              <th className="p-3 border-b border-slate-200">Прогресс</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="p-4 text-slate-500">
                  Деректер серверден жүктелуде…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-4 text-slate-500">
                  Студент әлі тіркелмеген.
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr key={u.uid} className="border-b border-slate-100">
                  <td className="p-3 font-semibold text-[#0f1b4d]">{u.name}</td>
                  <td className="p-3 font-mono">{u.group}</td>
                  <td className="p-3">
                    {u.doneCount} / {N}
                  </td>
                  <td className="p-3 font-bold text-blue-700">{u.pts}</td>
                  <td className="p-3 w-40">
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-600"
                        style={{ width: `${(u.doneCount / N) * 100}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={exportCsv}
          className="px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm shadow-md hover:brightness-110 inline-flex items-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>CSV жүктеу</span>
        </button>
      </div>

      {user.role === 't' && (
        <form
          onSubmit={handleGrantTeacher}
          className="bg-white rounded-3xl p-5 sm:p-6 border border-violet-100 shadow-sm space-y-3 max-w-xl"
        >
          <h2 className="text-base font-extrabold text-[#0f1b4d]">
            Басқа оқытушыға рұқсат беру
          </h2>
          <p className="text-xs text-slate-600">
            Әріптесіңіз Google арқылы кірген соң көрсетілетін UID кодын осында қосыңыз.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={grantUid}
              onChange={(e) => setGrantUid(e.target.value)}
              placeholder="Оқытушы UID коды"
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:border-violet-500"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold cursor-pointer"
            >
              Рұқсат беру
            </button>
          </div>
          {grantMsg && <p className="text-xs font-semibold text-violet-700">{grantMsg}</p>}
        </form>
      )}
    </div>
  );
}
