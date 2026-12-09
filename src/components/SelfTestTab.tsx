import { useMemo, useState } from 'react';
import { D, shuffle } from '../utils/storage';
import { launchConfetti } from '../utils/confetti';

interface SelfTestTabProps {
  lessonIndex: number;
  onComplete: (pct: number, passed: boolean) => void;
  onGoSummary: () => void;
}

interface QuizQuestion {
  q: string;
  o: string[];
  c: number;
}

export function SelfTestTab({ lessonIndex, onComplete, onGoSummary }: SelfTestTabProps) {
  const [attempt, setAttempt] = useState(0);

  const questions: QuizQuestion[] = useMemo(() => {
    const T = D.TK[lessonIndex];
    const pool: QuizQuestion[] = T.t.map((q) => ({ q: q[0], o: q[1], c: q[2] }));
    T.f.forEach((q) =>
      pool.push({ q: 'Дұрыс па? ' + q[0], o: ['Дұрыс', 'Бұрыс'], c: q[1] ? 0 : 1 })
    );
    T.e.forEach((q) => {
      const o = shuffle([q[0], q[1]]);
      pool.push({ q: 'Қатесіз сөйлемді таңдаңыз', o, c: o.indexOf(q[1]) });
    });
    return shuffle(pool).slice(0, 10);
  }, [lessonIndex, attempt]);

  const [step, setStep] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  if (step >= questions.length) {
    const pct = Math.round((correct / questions.length) * 100);
    const passed = pct >= 70;
    return (
      <div className="bg-white rounded-3xl p-8 border border-blue-100 text-center space-y-4 shadow-[0_14px_34px_-22px_rgba(37,99,235,0.28)]">
        <div className="text-5xl font-extrabold text-[#0f1b4d] tabular-nums">{pct}%</div>
        <p className="text-base text-slate-600">
          {correct} / {questions.length} дұрыс.{' '}
          {passed
            ? 'Тамаша нәтиже! Сабақ меңгерілді.'
            : 'Сабақты меңгеру үшін кемінде 70% керек. Теорияны қайта оқып, қайталаңыз.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setAttempt((a) => a + 1);
              setStep(0);
              setCorrect(0);
              setPicked(null);
            }}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm cursor-pointer"
          >
            Қайта тапсыру
          </button>
          <button
            type="button"
            onClick={onGoSummary}
            className="px-6 py-2.5 rounded-full border border-blue-200 text-[#0f1b4d] font-bold text-sm hover:bg-blue-50 cursor-pointer"
          >
            Түйінге өту
          </button>
        </div>
      </div>
    );
  }

  const cur = questions[step];
  const handleSelect = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    const isOk = idx === cur.c;
    const nextCorrect = isOk ? correct + 1 : correct;
    if (isOk) setCorrect(nextCorrect);

    window.setTimeout(() => {
      const nextStep = step + 1;
      setPicked(null);
      setStep(nextStep);
      if (nextStep >= questions.length) {
        const finalPct = Math.round((nextCorrect / questions.length) * 100);
        const passed = finalPct >= 70;
        if (passed) launchConfetti();
        onComplete(finalPct, passed);
      }
    }, 850);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-[0_14px_34px_-22px_rgba(37,99,235,0.28)] space-y-4">
      <div className="flex items-center justify-between text-sm font-bold tabular-nums">
        <span className="text-[#0f1b4d]">
          {step + 1} / {questions.length}
        </span>
        <span className="text-slate-500">Дұрыс: {correct}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 to-blue-600 transition-all duration-300"
          style={{ width: `${(step / questions.length) * 100}%` }}
        />
      </div>
      <h3 className="text-lg font-bold text-[#0f1b4d] pt-1">{cur.q}</h3>
      <div className="space-y-2.5">
        {cur.o.map((opt, idx) => {
          const isPicked = picked === idx;
          const isRight = idx === cur.c;
          return (
            <button
              key={idx}
              type="button"
              disabled={picked !== null}
              onClick={() => handleSelect(idx)}
              className={`w-full text-left px-4 py-3 rounded-xl border-2 font-mono text-sm transition-colors cursor-pointer ${
                picked !== null
                  ? isRight
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : isPicked
                      ? 'border-rose-500 bg-rose-50 text-rose-900'
                      : 'border-slate-200 bg-white'
                  : 'border-slate-200 bg-white hover:border-blue-400'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
