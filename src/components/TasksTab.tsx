import { useMemo, useState } from 'react';
import { D, L, lessonTaskCount, shuffle } from '../utils/storage';
import type { UserProgress } from '../types/curriculum';

interface TasksTabProps {
  lessonIndex: number;
  progress: UserProgress;
  onAward: (key: string, xp: number) => void;
}

export function TasksTab({ lessonIndex, progress, onAward }: TasksTabProps) {
  const lesson = L[lessonIndex];
  const T = D.TK[lessonIndex];
  const total = lessonTaskCount(lessonIndex);

  // Build stable shuffled options for error-spotting & matching
  const errorItems = useMemo(
    () =>
      T.e.map(([wrong, right]) => {
        const opts = shuffle([wrong, right]);
        return { opts, correctIdx: opts.indexOf(right) };
      }),
    [lessonIndex, T.e]
  );

  const matchDefs = useMemo(() => shuffle(T.m.map((x) => x[1])), [lessonIndex, T.m]);

  const [selected, setSelected] = useState<Record<string, number>>({});
  const [gaps, setGaps] = useState<Record<string, string>>({});
  const [matchSel, setMatchSel] = useState<Record<number, string>>({});
  const [hints, setHints] = useState<Record<string, boolean>>({});
  const [checked, setChecked] = useState<Record<string, { ok: boolean; msg: string }>>({});

  const checkChoice = (key: string, correctIdx: number, xp: number) => {
    const picked = selected[key];
    if (picked === undefined) return;
    const ok = picked === correctIdx;
    setChecked((prev) => ({
      ...prev,
      [key]: {
        ok,
        msg: ok ? 'Дұрыс! Тамаша.' : 'Қате. Нұсқауды ашып, қайталап көріңіз.',
      },
    }));
    if (ok) onAward(key, xp);
  };

  const checkGap = (key: string, expected: string, xp: number) => {
    const val = (gaps[key] || '').trim().toLowerCase();
    const ok = val === expected.toLowerCase();
    setChecked((prev) => ({
      ...prev,
      [key]: {
        ok,
        msg: ok ? 'Дұрыс! Тамаша.' : 'Қате. Нұсқауды ашып, қайталап көріңіз.',
      },
    }));
    if (ok) onAward(key, xp);
  };

  const checkMatch = () => {
    let okCount = 0;
    T.m.forEach((pair, idx) => {
      if (matchSel[idx] === pair[1]) okCount++;
    });
    const ok = okCount === T.m.length;
    setChecked((prev) => ({
      ...prev,
      m: {
        ok,
        msg: ok ? 'Дұрыс! Тамаша.' : 'Қызыл жолдарды қайта қараңыз.',
      },
    }));
    if (ok) onAward('m', 40);
  };

  const levelBadge = (lv: 0 | 1 | 2) => {
    const labels = ['1-деңгей (Жеңіл)', '2-деңгей (Орташа)', '3-деңгей (Күрделі)'];
    const styles = [
      'bg-emerald-100 text-emerald-800',
      'bg-amber-100 text-amber-800',
      'bg-rose-100 text-rose-800',
    ];
    return (
      <span className={`px-3 py-0.5 rounded-full text-xs font-bold ${styles[lv]}`}>
        {labels[lv]}
      </span>
    );
  };

  const renderCard = (
    key: string,
    lv: 0 | 1 | 2,
    xp: number,
    title: string,
    body: React.ReactNode,
    canCheck: boolean,
    onCheck: () => void
  ) => {
    const isAwarded = !!progress.ans[`${lessonIndex}:${key}`];
    const st = checked[key];
    return (
      <div
        key={key}
        className={`rounded-3xl p-5 sm:p-6 border transition-colors ${
          isAwarded
            ? 'border-emerald-300 bg-gradient-to-b from-white to-emerald-50/70'
            : 'border-blue-100 bg-white shadow-[0_12px_30px_-20px_rgba(37,99,235,0.22)]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2.5 mb-3">
          {levelBadge(lv)}
          <span className="text-xs font-bold text-slate-500 tabular-nums">+{xp} XP</span>
          <button
            type="button"
            onClick={() => setHints((h) => ({ ...h, [key]: !h[key] }))}
            className="ml-auto text-xs font-bold text-amber-600 hover:text-amber-700 cursor-pointer"
          >
            Нұсқау
          </button>
        </div>

        <h4 className="text-base font-bold text-[#0f1b4d] mb-3">{title}</h4>

        {hints[key] && (
          <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-sm text-amber-950">
            {lesson.g} Теорияның осы бөлімін қайта оқып көріңіз.
          </div>
        )}

        {body}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!canCheck}
            onClick={onCheck}
            className="px-5 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold shadow disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 cursor-pointer"
          >
            Тексеру
          </button>
          {isAwarded && (
            <span className="text-xs font-bold text-emerald-700">✔ Орындалды</span>
          )}
        </div>

        {st && (
          <div
            className={`mt-2.5 text-sm font-semibold ${
              st.ok ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {st.msg}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        {total} тапсырма. Дұрыс жауап XP береді, қате болса, нұсқауды ашыңыз.
      </p>

      {/* Multiple Choice */}
      {T.t.map((q, k) => {
        const key = `t${k}`;
        const lv = (k < 3 ? 0 : k < 6 ? 1 : 2) as 0 | 1 | 2;
        const xp = [10, 20, 30][lv];
        const isDone = !!progress.ans[`${lessonIndex}:${key}`];
        const st = checked[key];

        return renderCard(
          key,
          lv,
          xp,
          `${k + 1}-сұрақ. ${q[0]}`,
          <div className="space-y-2">
            {q[1].map((opt, j) => {
              const isSel = selected[key] === j;
              const showOk = st && !st.ok && j === q[2];
              const showRightSel = st?.ok && isSel;
              const showWrongSel = st && !st.ok && isSel;
              return (
                <button
                  key={j}
                  type="button"
                  disabled={isDone}
                  onClick={() => setSelected((prev) => ({ ...prev, [key]: j }))}
                  className={`w-full text-left px-4 py-2.5 rounded-xl border-2 font-mono text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                    showRightSel || showOk
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                      : showWrongSel
                        ? 'border-rose-500 bg-rose-50 text-rose-900'
                        : isSel
                          ? 'border-blue-600 bg-blue-50 text-blue-950'
                          : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                      isSel ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                    }`}
                  />
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>,
          selected[key] !== undefined,
          () => checkChoice(key, q[2], xp)
        );
      })}

      {/* True/False */}
      {T.f.map((q, k) => {
        const key = `f${k}`;
        const correctIdx = q[1] ? 0 : 1;
        const isDone = !!progress.ans[`${lessonIndex}:${key}`];
        const st = checked[key];

        return renderCard(
          key,
          0,
          10,
          `Дұрыс па, бұрыс па? ${q[0]}`,
          <div className="space-y-2">
            {['Дұрыс', 'Бұрыс'].map((opt, j) => {
              const isSel = selected[key] === j;
              const showOk = st && !st.ok && j === correctIdx;
              const showRightSel = st?.ok && isSel;
              const showWrongSel = st && !st.ok && isSel;
              return (
                <button
                  key={j}
                  type="button"
                  disabled={isDone}
                  onClick={() => setSelected((prev) => ({ ...prev, [key]: j }))}
                  className={`w-full text-left px-4 py-2.5 rounded-xl border-2 font-mono text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                    showRightSel || showOk
                      ? 'border-emerald-500 bg-emerald-50'
                      : showWrongSel
                        ? 'border-rose-500 bg-rose-50'
                        : isSel
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                      isSel ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                    }`}
                  />
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>,
          selected[key] !== undefined,
          () => checkChoice(key, correctIdx, 10)
        );
      })}

      {/* Error Spotting */}
      {errorItems.map((item, k) => {
        const key = `e${k}`;
        const isDone = !!progress.ans[`${lessonIndex}:${key}`];
        const st = checked[key];

        return renderCard(
          key,
          1,
          20,
          'Қатесіз сөйлемді таңдаңыз',
          <div className="space-y-2">
            {item.opts.map((opt, j) => {
              const isSel = selected[key] === j;
              const showOk = st && !st.ok && j === item.correctIdx;
              const showRightSel = st?.ok && isSel;
              const showWrongSel = st && !st.ok && isSel;
              return (
                <button
                  key={j}
                  type="button"
                  disabled={isDone}
                  onClick={() => setSelected((prev) => ({ ...prev, [key]: j }))}
                  className={`w-full text-left px-4 py-2.5 rounded-xl border-2 font-mono text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                    showRightSel || showOk
                      ? 'border-emerald-500 bg-emerald-50'
                      : showWrongSel
                        ? 'border-rose-500 bg-rose-50'
                        : isSel
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                      isSel ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                    }`}
                  />
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>,
          selected[key] !== undefined,
          () => checkChoice(key, item.correctIdx, 20)
        );
      })}

      {/* Fill in the blank */}
      {T.g.map((q, k) => {
        const key = `g${k}`;
        return renderCard(
          key,
          1,
          20,
          `Сөзді қойыңыз: ${q[0]}`,
          <input
            type="text"
            value={gaps[key] || ''}
            onChange={(e) => setGaps((prev) => ({ ...prev, [key]: e.target.value }))}
            placeholder="жауап"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-mono text-sm focus:border-blue-500"
          />,
          true,
          () => checkGap(key, q[1], 20)
        );
      })}

      {/* Match Definitions */}
      {renderCard(
        'm',
        2,
        40,
        'Терминдерді анықтамаларымен сәйкестендіріңіз',
        <div className="space-y-2.5">
          {T.m.map((pair, k) => {
            const val = matchSel[k] || '';
            const st = checked.m;
            const isMatch = val === pair[1];
            return (
              <div key={k} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <b className="sm:col-span-5 font-mono text-sm text-[#0f1b4d]">{pair[0]}</b>
                <select
                  value={val}
                  onChange={(e) => setMatchSel((prev) => ({ ...prev, [k]: e.target.value }))}
                  className={`sm:col-span-7 px-3 py-2 rounded-xl border-2 text-sm bg-white ${
                    st
                      ? isMatch
                        ? 'border-emerald-500'
                        : 'border-rose-500'
                      : 'border-slate-200'
                  }`}
                >
                  <option value="">Таңдаңыз</option>
                  {matchDefs.map((def, dIdx) => (
                    <option key={dIdx} value={def}>
                      {def}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>,
        true,
        checkMatch
      )}
    </div>
  );
}
