import { useState } from 'react';
import { L } from '../utils/storage';
import type { UserProgress, UserSession } from '../types/curriculum';

interface SummaryTabProps {
  lessonIndex: number;
  user: UserSession;
  progress: UserProgress;
  onSaveCreative: (text: string) => void;
  onGoSelfTest: () => void;
}

export function SummaryTab({
  lessonIndex,
  user,
  progress,
  onSaveCreative,
  onGoSelfTest,
}: SummaryTabProps) {
  const lesson = L[lessonIndex];
  const [tm, df] = lesson.tm.split('|');
  const [creative, setCreative] = useState(progress.cr[lessonIndex] || '');
  const [savedMsg, setSavedMsg] = useState('');

  const isDone = !!progress.done[lessonIndex];
  const bestScore = progress.st[lessonIndex];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-[0_14px_34px_-22px_rgba(37,99,235,0.22)]">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-blue-900 mb-3">
          Түйін
        </h3>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
          {lesson.e.split('|').map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
        <div className="mt-4 rounded-2xl bg-blue-50/80 border border-blue-200 p-4 text-sm">
          <div className="font-bold text-blue-900 mb-0.5">{tm}</div>
          <div className="text-slate-700">{df}</div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-[0_14px_34px_-22px_rgba(37,99,235,0.22)]">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-blue-900 mb-2">
          Шығармашылық тапсырма
        </h3>
        <p className="text-sm text-slate-600 mb-3">
          «{tm}» тақырыбы бойынша өмірден өз мысалыңызды ойлап табыңыз: 3–5 сөйлеммен сипаттап,
          достарыңызға қалай түсіндіретініңізді жазыңыз.
        </p>
        <textarea
          value={creative}
          onChange={(e) => {
            setCreative(e.target.value);
            setSavedMsg('');
          }}
          rows={4}
          placeholder="Жауабыңызды осында жазыңыз…"
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-sm focus:bg-white focus:border-blue-500"
        />
        {user.role === 's' && (
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onSaveCreative(creative);
                setSavedMsg('Сақталды');
              }}
              className="px-5 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold cursor-pointer"
            >
              Сақтау
            </button>
            {savedMsg && <span className="text-sm font-semibold text-emerald-600">{savedMsg}</span>}
          </div>
        )}
      </div>

      <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-[0_14px_34px_-22px_rgba(37,99,235,0.22)]">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-blue-900 mb-2">
          Сабақ мәртебесі
        </h3>
        <p className="text-sm text-slate-700 mb-3">
          {isDone
            ? 'Бұл сабақ меңгерілді.'
            : 'Сабақты меңгеру үшін «Өзін-өзі тексеру» бөлімінде кемінде 70% жинаңыз.'}
          {bestScore !== undefined ? ` Үздік нәтиже: ${bestScore}%.` : ''}
        </p>
        {!isDone && (
          <button
            type="button"
            onClick={onGoSelfTest}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold cursor-pointer"
          >
            Өзін-өзі тексеруге өту
          </button>
        )}
      </div>
    </div>
  );
}
