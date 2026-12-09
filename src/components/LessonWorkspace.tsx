import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  HelpCircle,
  Lightbulb,
  List,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { D, L, N, lessonMins, lessonNum, lessonTaskCount, secOf } from '../utils/storage';
import { ttsManager, useKazakhSpeech, type SpeechItem } from '../utils/ttsPlayer';
import type { LessonTab, UserProgress, UserSession } from '../types/curriculum';
import { AudioTheoryPlayer, SpeakButton } from './AudioTheoryPlayer';
import { LabGames } from './LabGames';
import { TasksTab } from './TasksTab';
import { SelfTestTab } from './SelfTestTab';
import { SummaryTab } from './SummaryTab';

interface LessonWorkspaceProps {
  lessonIndex: number;
  tab: LessonTab;
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
  onAward: (lessonIndex: number, key: string, xp: number) => void;
  onSelfTestComplete: (lessonIndex: number, pct: number, passed: boolean) => void;
  onSaveCreative: (lessonIndex: number, text: string) => void;
}

interface ParsedSection {
  kind: 'intro' | 'numbered' | 'summary' | 'questions';
  numLabel?: string;
  heading: string;
  body: string[];
}

function renderFormattedText(text: string) {
  // Highlight Kazakh guillemet key terms («...») gently for effortless scanning
  const parts = text.split(/(«[^»]{2,48}»)/g);
  return parts.map((part, idx) =>
    part.startsWith('«') && part.endsWith('»') ? (
      <span
        key={idx}
        className="font-semibold text-[#1e3a8a] bg-blue-50/90 px-1.5 py-0.5 rounded-md border border-blue-100/80"
      >
        {part}
      </span>
    ) : (
      part
    )
  );
}

export function LessonWorkspace({
  lessonIndex,
  tab,
  user,
  progress,
  onNavigate,
  onAward,
  onSelfTestComplete,
  onSaveCreative,
}: LessonWorkspaceProps) {
  const [moduleFilter, setModuleFilter] = useState<number>(-1);
  const [quickAns, setQuickAns] = useState<Record<string, number>>({});
  const [mobileListOpen, setMobileListOpen] = useState<boolean>(false);

  const lesson = L[lessonIndex] || L[0];
  const safeIndex = L[lessonIndex] ? lessonIndex : 0;
  const k = secOf(safeIndex);
  const [tm, df] = lesson.tm.split('|');
  const T = D.TK[safeIndex];
  const doneCount = Object.keys(progress.done).length;
  const pct = Math.round((doneCount / N) * 100);

  const sections = useMemo<ParsedSection[]>(() => {
    const paragraphs = (lesson.lc || lesson.th).split('\n').filter((x) => x.trim());
    const out: ParsedSection[] = [];
    let current: ParsedSection | null = null;

    paragraphs.forEach((p, idx) => {
      const numMatch = p.match(/^(\d+)\.\s([^.]{3,75})\.\s*([\s\S]*)$/);
      const introMatch = p.match(/^Кіріспе\.\s*([\s\S]*)$/);
      const summaryMatch = p.match(/^Қорытынды\.\s*([\s\S]*)$/);
      const questionsMatch = p.match(/^Бекітуге арналған сұрақтар[.:]\s*([\s\S]*)$/);

      if (numMatch) {
        current = {
          kind: 'numbered',
          numLabel: numMatch[1].padStart(2, '0'),
          heading: numMatch[2],
          body: numMatch[3] ? [numMatch[3]] : [],
        };
        out.push(current);
      } else if (introMatch) {
        current = {
          kind: 'intro',
          heading: 'Кіріспе',
          body: introMatch[1] ? [introMatch[1]] : [],
        };
        out.push(current);
      } else if (summaryMatch) {
        current = {
          kind: 'summary',
          heading: 'Қорытынды',
          body: summaryMatch[1] ? [summaryMatch[1]] : [],
        };
        out.push(current);
      } else if (questionsMatch) {
        current = {
          kind: 'questions',
          heading: 'Бекітуге арналған сұрақтар',
          body: questionsMatch[1] ? [questionsMatch[1]] : [],
        };
        out.push(current);
      } else if (!current || idx === 0) {
        current = {
          kind: 'intro',
          heading: 'Кіріспе',
          body: [p],
        };
        out.push(current);
      } else {
        current.body.push(p);
      }
    });

    return out;
  }, [lesson]);

  const goalItems = useMemo(() => {
    const items = [lesson.g];
    lesson.e
      .split('|')
      .slice(0, 3)
      .forEach((pt) => {
        const clean = pt.split(':')[0].trim().slice(0, 120);
        if (clean) items.push(clean);
      });
    return items;
  }, [lesson]);

  const speech = useKazakhSpeech();

  const lectureSpeechItems = useMemo<SpeechItem[]>(() => {
    return sections.map((sec, sIdx) => {
      const prefix =
        sec.kind === 'numbered' ? `${Number(sec.numLabel)}-бөлім: ` : '';
      const rawText = `${sec.heading}. ${sec.body.join(' ')}`.trim();
      return {
        id: `lesson-${safeIndex}-sec-${sIdx}`,
        label: `${prefix}${sec.heading}`,
        text: rawText.slice(0, 3400),
      };
    });
  }, [sections, safeIndex]);

  useEffect(() => {
    return () => {
      ttsManager.stop();
    };
  }, [safeIndex, tab]);

  const tabs: { id: LessonTab; label: string }[] = [
    { id: 'th', label: '📖 Теория' },
    { id: 'lab', label: '🧪 Зертхана' },
    { id: 'tk', label: `✅ Тапсырмалар (${lessonTaskCount(safeIndex)})` },
    { id: 'sc', label: '🎯 Өзін-өзі тексеру (10)' },
    { id: 'sm', label: 'Түйін' },
  ];

  return (
    <div className="max-w-[1340px] mx-auto grid grid-cols-1 lg:grid-cols-[310px_1fr] min-h-[calc(100vh-70px)]">
      {/* Sidebar: collapsible accordion on phones, sticky sidebar on desktop */}
      <aside className="bg-white/86 backdrop-blur-xl border-b lg:border-b-0 lg:border-r border-white/90 shadow-[0_10px_30px_-20px_rgba(37,99,235,0.22)] p-3.5 sm:p-4 lg:sticky lg:top-[72px] lg:h-[calc(100vh-72px)] overflow-y-auto">
        <button
          type="button"
          onClick={() => setMobileListOpen((v) => !v)}
          className="lg:hidden w-full flex items-center justify-between gap-2 text-left py-1 cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <List className="w-4 h-4 text-blue-700 shrink-0" />
            <span className="text-xs font-extrabold text-[#0f1b4d] truncate">
              {lessonNum(safeIndex)} · Сабақтар тізімі ({doneCount}/{N})
            </span>
          </div>
          <span className="text-xs font-bold text-blue-700 inline-flex items-center gap-1 shrink-0">
            <span>{pct}%</span>
            {mobileListOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        <div className={`${mobileListOpen ? 'block mt-3 pt-3 border-t border-slate-100' : 'hidden'} lg:block`}>
          <div className="flex justify-between text-xs font-bold text-[#0f1b4d] tabular-nums">
            <span>Жалпы оқу үлгерімі</span>
            <span className="text-violet-700">{pct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200/80 overflow-hidden my-2">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-600 to-violet-600 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="text-xs text-slate-500 tabular-nums mb-3">
            {doneCount} / {N} тақырып аяқталды
          </div>

          {/* Module filter */}
          <div className="flex flex-wrap gap-1 bg-slate-100/90 p-1 rounded-xl mb-3">
            <button
              type="button"
              onClick={() => setModuleFilter(-1)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                moduleFilter < 0 ? 'bg-white text-[#0f1b4d] shadow-sm' : 'text-slate-500 hover:text-[#0f1b4d]'
              }`}
            >
              Барлығы
            </button>
            {D.SEC.map((s, idx) => (
              <button
                key={idx}
                type="button"
                title={s[1]}
                onClick={() => setModuleFilter(idx)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                  moduleFilter === idx ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500 hover:text-[#0f1b4d]'
                }`}
              >
                {idx + 1}-мод.
              </button>
            ))}
          </div>

          <div className="space-y-1 max-h-64 lg:max-h-none overflow-y-auto">
            {L.map((item, i) => {
              if (moduleFilter >= 0 && secOf(i) !== moduleFilter) return null;
              const isDone = !!progress.done[i];
              const isCur = i === safeIndex;
              return (
                <a
                  key={i}
                  href={`#/l/${i}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileListOpen(false);
                    onNavigate(`#/l/${i}`);
                  }}
                  className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                    isCur
                      ? 'bg-gradient-to-r from-violet-50 to-sky-50 border-violet-200 shadow-xs'
                      : 'border-transparent hover:bg-white/70'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full border-2 shrink-0 mt-0.5 grid place-items-center text-[11px] ${
                      isDone
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : isCur
                          ? 'border-violet-400 bg-white'
                          : 'border-slate-300'
                    }`}
                  >
                    {isDone && <Check className="w-3 h-3" />}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-violet-700 tabular-nums">
                      {lessonNum(i)}{' '}
                      <span className="text-slate-400 font-medium">· {lessonMins(i)} мин</span>
                    </div>
                    <div className="text-xs font-semibold text-[#0f1b4d] leading-snug">
                      {item.t.split('.')[0]}
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="p-4 sm:p-8 max-w-4xl w-full min-w-0">
        <div className="inline-flex flex-wrap items-center gap-2 text-xs font-bold text-violet-700 tracking-wide mb-2">
          <span className="px-2.5 py-0.5 rounded-full bg-violet-100/90 text-violet-800 border border-violet-200/80">
            {k + 1}-МОДУЛЬ
          </span>
          <span className="text-slate-500 font-semibold">
            Тақырып {lessonNum(safeIndex)} · {lessonMins(safeIndex)} минут
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full border ${
              progress.done[safeIndex]
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-sky-50 text-blue-700 border-sky-200'
            }`}
          >
            {progress.done[safeIndex] ? '✔ Меңгерілді' : '● Оқылуда'}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f1b4d] tracking-tight leading-tight">
          {lesson.t}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1.5">{lesson.g}</p>

        {/* Sleek Pill Lesson Tabs */}
        <div className="mt-5 mb-6 bg-white/80 backdrop-blur-xl p-1.5 rounded-2xl border border-white shadow-[0_12px_30px_-20px_rgba(37,99,235,0.28)] flex gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onNavigate(`#/l/${safeIndex}/${t.id}`)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                tab === t.id
                  ? 'aurora-cosmic-card text-white shadow-md'
                  : 'text-slate-600 hover:text-[#0f1b4d] hover:bg-blue-50/70'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Active Tab View */}
        {tab === 'th' && (
          <div className="space-y-5">
            {/* Cosmic Lecture Hero Card */}
            <div className="aurora-cosmic-card relative overflow-hidden rounded-[26px] p-6 text-white shadow-[0_24px_56px_-20px_rgba(37,99,235,0.48)] border border-white/30">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/15 blur-2xl"
              />
              <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-xl">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-200 mb-2">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Дәріс материалы</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                    {lesson.t.split('.')[0]}
                  </h2>
                  <p className="text-sm text-white/90 mt-1.5 leading-relaxed">
                    Әр бөлімді мұқият оқып, төмендегі жылдам сұрақтарға жауап беру арқылы
                    біліміңізді бірден бекітіңіз.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 text-xs font-bold tabular-nums">
                  <span className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/25 backdrop-blur-sm inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-200" />
                    {lessonMins(safeIndex)} мин
                  </span>
                  <span className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/25 backdrop-blur-sm inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-violet-200" />
                    {sections.length} бөлім
                  </span>
                </div>
              </div>

              <div className="relative z-10">
                <AudioTheoryPlayer
                  lessonPrefix={`lesson-${safeIndex}-sec-`}
                  items={lectureSpeechItems}
                />
              </div>
            </div>

            {/* Redesigned Сабақ мақсаттары */}
            <section className="rounded-[26px] p-5 sm:p-6 bg-white/88 backdrop-blur-xl border border-white shadow-[0_18px_44px_-24px_rgba(91,33,182,0.28)]">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white grid place-items-center shadow-md shrink-0">
                    <Target className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#0f1b4d] leading-tight">
                      Сабақ мақсаттары
                    </h3>
                    <p className="text-xs text-slate-500">Осы сабақтан меңгеретін негізгі дағдылар</p>
                  </div>
                </div>
                <span className="hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-bold bg-violet-50 text-violet-700 border border-violet-200/80 tabular-nums">
                  {goalItems.length} бағыт
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {goalItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="group rounded-2xl p-3.5 bg-gradient-to-br from-slate-50/90 via-white to-violet-50/75 border border-indigo-100/90 hover:border-violet-300/90 hover:shadow-[0_10px_24px_-16px_rgba(109,40,217,0.35)] transition-all flex items-start gap-3"
                  >
                    <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 text-white font-mono text-xs font-bold grid place-items-center shrink-0 shadow-xs mt-0.5">
                      0{idx + 1}
                    </span>
                    <p className="text-sm font-medium text-[#0f1b4d] leading-snug">{item}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Redesigned Кіріспе + Numbered Sections + Қорытынды + Questions */}
            {sections.map((sec, sIdx) => {
              const q = T.t[sIdx];
              const qKey = `${safeIndex}-${sIdx}`;
              const picked = quickAns[qKey];

              const cardStyle =
                sec.kind === 'intro'
                  ? 'rounded-[26px] p-6 bg-gradient-to-br from-white/95 via-sky-50/70 to-cyan-50/70 backdrop-blur-xl border border-cyan-200/80 shadow-[0_18px_42px_-24px_rgba(6,182,212,0.32)]'
                  : sec.kind === 'summary'
                    ? 'rounded-[26px] p-6 bg-gradient-to-br from-violet-50/95 via-white/95 to-indigo-50/85 backdrop-blur-xl border border-violet-200/85 shadow-[0_18px_42px_-24px_rgba(124,58,237,0.3)]'
                    : sec.kind === 'questions'
                      ? 'rounded-[26px] p-6 bg-gradient-to-br from-sky-50/90 via-white/95 to-blue-50/85 backdrop-blur-xl border border-blue-200/85 shadow-[0_18px_42px_-24px_rgba(37,99,235,0.28)]'
                      : 'rounded-[26px] p-6 bg-white/92 backdrop-blur-xl border border-white shadow-[0_16px_38px_-24px_rgba(37,99,235,0.24)]';

              const sectionSpeech = lectureSpeechItems[sIdx];
              const isSectionActive = Boolean(
                sectionSpeech &&
                  speech.activeId === sectionSpeech.id &&
                  (speech.status === 'playing' || speech.status === 'loading')
              );

              return (
                <div key={sIdx} className="space-y-4">
                  <article
                    className={`${cardStyle} transition-all ${
                      isSectionActive
                        ? 'ring-2 ring-violet-400/80 border-violet-300 shadow-[0_20px_48px_-20px_rgba(124,58,237,0.38)]'
                        : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        {sec.kind === 'intro' && (
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-white grid place-items-center shadow-md shrink-0">
                            <Compass className="w-4 h-4" />
                          </div>
                        )}
                        {sec.kind === 'numbered' && (
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 text-white font-mono text-xs font-extrabold grid place-items-center shadow-md shrink-0">
                            {sec.numLabel}
                          </div>
                        )}
                        {sec.kind === 'summary' && (
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 text-white grid place-items-center shadow-md shrink-0">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                        )}
                        {sec.kind === 'questions' && (
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white grid place-items-center shadow-md shrink-0">
                            <HelpCircle className="w-4 h-4" />
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            {sec.kind === 'intro'
                              ? 'Сабаққа кіріспе'
                              : sec.kind === 'summary'
                                ? 'Бөлім түйіні'
                                : sec.kind === 'questions'
                                  ? 'Өзіндік жұмыс'
                                  : `${Number(sec.numLabel)}-бөлім`}
                          </div>
                          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d] leading-snug">
                            {sec.heading}
                          </h3>
                        </div>
                      </div>

                      {sectionSpeech && (
                        <SpeakButton
                          id={sectionSpeech.id}
                          label={sectionSpeech.label}
                          text={sectionSpeech.text}
                          variant="section"
                          onPlayQueue={() => void speech.playQueue(lectureSpeechItems, sIdx)}
                        />
                      )}
                    </div>

                    <div className="space-y-3 text-[15px] leading-[1.78] text-slate-700">
                      {sec.body.map((para, pIdx) => (
                        <p key={pIdx}>{renderFormattedText(para)}</p>
                      ))}
                    </div>
                  </article>

                  {/* Midnight-Violet Cosmic Quick Check */}
                  {q && (
                    <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#170c47]/95 via-[#24156e]/95 to-[#16348c]/95 text-white border border-violet-300/35 shadow-[0_18px_38px_-18px_rgba(17,12,68,0.62)]">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-200 mb-1.5">
                        <Zap className="w-3.5 h-3.5" />
                        <span>Жылдам тексеру</span>
                      </div>
                      <p className="text-sm sm:text-[15px] font-bold text-white mb-3">{q[0]}</p>
                      <div className="flex flex-wrap gap-2">
                        {q[1].map((opt, oIdx) => {
                          const isPicked = picked === oIdx;
                          const ok = oIdx === q[2];
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => {
                                setQuickAns((prev) => ({ ...prev, [qKey]: oIdx }));
                                if (ok) onAward(safeIndex, `mq${sIdx}`, 5);
                              }}
                              className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                                isPicked
                                  ? ok
                                    ? 'bg-emerald-400/25 border-emerald-300 text-emerald-100 shadow-sm'
                                    : 'bg-rose-400/25 border-rose-300 text-rose-100'
                                  : 'bg-white/12 border-white/25 text-white hover:bg-white/22 hover:border-cyan-200/70'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Glossary & Example Card */}
            <section className="rounded-[26px] p-6 bg-white/90 backdrop-blur-xl border border-white shadow-[0_18px_42px_-24px_rgba(37,99,235,0.26)]">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-violet-600 text-white grid place-items-center shadow-md shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#0f1b4d]">
                    Негізгі терминдер мен ұғымдар
                  </h3>
                  <p className="text-xs text-slate-500">Сабақта кездесетін тірек сөздер</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl p-3.5 bg-gradient-to-br from-violet-50/75 to-white border border-violet-100 hover:border-violet-300 transition-colors flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-mono font-bold text-sm text-violet-900 mb-1">{tm}</div>
                    <div className="text-xs sm:text-sm text-slate-600 leading-relaxed">{df}</div>
                  </div>
                  <SpeakButton
                    id={`lesson-${safeIndex}-term-main`}
                    label={tm}
                    text={`${tm}. ${df}`}
                    variant="term"
                  />
                </div>
                {T.m.map(([tName, tDef], idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl p-3.5 bg-gradient-to-br from-slate-50/90 to-white border border-blue-100/80 hover:border-blue-300 transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-mono font-bold text-sm text-[#0f1b4d] mb-1">{tName}</div>
                      <div className="text-xs sm:text-sm text-slate-600 leading-relaxed">{tDef}</div>
                    </div>
                    <SpeakButton
                      id={`lesson-${safeIndex}-term-${idx}`}
                      label={tName}
                      text={`${tName}. ${tDef}`}
                      variant="term"
                    />
                  </div>
                ))}
              </div>

              {D.EX[String(safeIndex)] && (
                <div className="mt-4 rounded-2xl bg-gradient-to-r from-cyan-50/90 via-sky-50/90 to-violet-50/80 border border-cyan-200/80 p-4 text-sm text-slate-700 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white grid place-items-center shrink-0 shadow-xs mt-0.5">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-extrabold text-[#0f1b4d] mb-0.5">Өмірлік мысал</div>
                    <p className="leading-relaxed">{D.EX[String(safeIndex)]}</p>
                  </div>
                </div>
              )}
            </section>

            <button
              type="button"
              onClick={() => onNavigate(`#/l/${safeIndex}/lab`)}
              className="px-6 py-3 rounded-full aurora-cosmic-card text-white font-bold text-sm shadow-[0_14px_30px_-10px_rgba(37,99,235,0.55)] hover:brightness-110 transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <span>🧪 Зертханаға өту</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {tab === 'lab' && (
          <LabGames
            key={safeIndex}
            lessonIndex={safeIndex}
            progress={progress}
            onAward={(key, xp) => onAward(safeIndex, key, xp)}
            onGoTasks={() => onNavigate(`#/l/${safeIndex}/tk`)}
          />
        )}

        {tab === 'tk' && (
          <TasksTab
            lessonIndex={safeIndex}
            progress={progress}
            onAward={(key, xp) => onAward(safeIndex, key, xp)}
          />
        )}

        {tab === 'sc' && (
          <SelfTestTab
            lessonIndex={safeIndex}
            onComplete={(pctScore, passed) => onSelfTestComplete(safeIndex, pctScore, passed)}
            onGoSummary={() => onNavigate(`#/l/${safeIndex}/sm`)}
          />
        )}

        {tab === 'sm' && (
          <SummaryTab
            lessonIndex={safeIndex}
            user={user}
            progress={progress}
            onSaveCreative={(txt) => onSaveCreative(safeIndex, txt)}
            onGoSelfTest={() => onNavigate(`#/l/${safeIndex}/sc`)}
          />
        )}

        {/* Bottom Prev / Next lesson bar */}
        <div className="mt-7 pt-5 border-t border-white/80 flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate(`#/l/${Math.max(0, safeIndex - 1)}`)}
            className="px-3.5 sm:px-5 py-2.5 rounded-full bg-white/90 border border-blue-200 text-xs sm:text-sm font-bold text-[#0f1b4d] hover:bg-white shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Алдыңғы тақырып</span>
            <span className="sm:hidden">Алдыңғы</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(`#/l/${Math.min(N - 1, safeIndex + 1)}`)}
            className="px-4 sm:px-5 py-2.5 rounded-full aurora-cosmic-card text-white text-xs sm:text-sm font-bold shadow-md hover:brightness-110 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span className="hidden sm:inline">Келесі тақырып</span>
            <span className="sm:hidden">Келесі</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </main>
    </div>
  );
}
