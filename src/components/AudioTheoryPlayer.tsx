import {
  AlertCircle,
  Loader2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  UserRound,
  Volume2,
} from 'lucide-react';
import {
  RATE_OPTIONS,
  VOICE_OPTIONS,
  useKazakhSpeech,
  type SpeechItem,
} from '../utils/ttsPlayer';

interface AudioTheoryPlayerProps {
  lessonPrefix: string;
  items: SpeechItem[];
}

export function AudioTheoryPlayer({ lessonPrefix, items }: AudioTheoryPlayerProps) {
  const speech = useKazakhSpeech();

  const isThisLectureActive = Boolean(
    speech.activeId && speech.activeId.startsWith(lessonPrefix)
  );
  const isPlaying = isThisLectureActive && speech.status === 'playing';
  const isLoading = isThisLectureActive && speech.status === 'loading';
  const isPaused = isThisLectureActive && speech.status === 'paused';
  const hasError = isThisLectureActive && speech.status === 'error';

  const currentIdx = isThisLectureActive ? speech.queueIndex : 0;
  const activeItem = items[currentIdx] || items[0];

  const handlePrimaryPlay = () => {
    if (items.length === 0) return;
    if (isPlaying) {
      speech.pause();
      return;
    }
    if (isPaused) {
      void speech.resume();
      return;
    }
    void speech.playQueue(items, isThisLectureActive ? currentIdx : 0);
  };

  const handlePrev = () => {
    if (items.length === 0) return;
    const target = Math.max(0, currentIdx - 1);
    void speech.playQueue(items, target);
  };

  const handleNext = () => {
    if (items.length === 0) return;
    const target = Math.min(items.length - 1, currentIdx + 1);
    void speech.playQueue(items, target);
  };

  return (
    <div className="mt-5 rounded-2xl bg-slate-950/35 border border-white/25 backdrop-blur-md p-3.5 sm:p-4 text-white">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Transport Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrimaryPlay}
            disabled={items.length === 0}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white text-[#0f1b4d] font-extrabold text-xs sm:text-sm shadow-md hover:bg-cyan-50 active:scale-[0.98] transition-all inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-blue-700 shrink-0" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4 text-blue-700 shrink-0" />
            ) : (
              <Play className="w-4 h-4 text-blue-700 fill-blue-700 shrink-0" />
            )}
            <span>
              {isLoading
                ? 'Дайындалуда…'
                : isPlaying
                  ? 'Кідірту'
                  : isPaused
                    ? 'Жалғастыру'
                    : 'Дәрісті тыңдау'}
            </span>
          </button>

          {items.length > 1 && (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                disabled={isThisLectureActive && currentIdx === 0}
                title="Алдыңғы бөлім"
                aria-label="Алдыңғы бөлім"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white/15 border border-white/25 hover:bg-white/25 disabled:opacity-40 grid place-items-center transition-colors cursor-pointer"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={isThisLectureActive && currentIdx >= items.length - 1}
                title="Келесі бөлім"
                aria-label="Келесі бөлім"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white/15 border border-white/25 hover:bg-white/25 disabled:opacity-40 grid place-items-center transition-colors cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
          )}

          {isThisLectureActive && speech.status !== 'idle' && (
            <button
              type="button"
              onClick={() => speech.stop()}
              title="Тоқтату"
              aria-label="Тоқтату"
              className="min-h-[44px] px-3 rounded-xl bg-white/12 border border-white/25 hover:bg-rose-500/35 hover:border-rose-300/60 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span className="hidden sm:inline">Тоқтату</span>
            </button>
          )}
        </div>

        {/* Voice & Speed Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Диктор дауысы"
            className="inline-flex items-center p-1 rounded-xl bg-white/12 border border-white/20 gap-1"
          >
            {VOICE_OPTIONS.map((v) => {
              const selected = speech.voice === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => speech.setVoice(v.id)}
                  className={`min-h-[36px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    selected
                      ? 'bg-white text-[#0f1b4d] shadow-xs'
                      : 'text-white/85 hover:bg-white/15'
                  }`}
                >
                  <UserRound className="w-3.5 h-3.5 shrink-0" />
                  <span>{v.name}</span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Оқу жылдамдығы"
            className="inline-flex items-center p-1 rounded-xl bg-white/12 border border-white/20 gap-0.5 tabular-nums"
          >
            {RATE_OPTIONS.map((r) => {
              const selected = speech.rate === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => speech.setRate(r)}
                  className={`min-h-[36px] px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selected
                      ? 'bg-cyan-400 text-[#0f1b4d] shadow-xs'
                      : 'text-white/85 hover:bg-white/15'
                  }`}
                >
                  {r.toFixed(1)}×
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Section Track & Progress Bar */}
      <div className="mt-3 pt-2.5 border-t border-white/15">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/90">
          <div className="inline-flex items-center gap-2 min-w-0">
            <Volume2 className={`w-4 h-4 shrink-0 text-cyan-200 ${isPlaying ? 'animate-pulse' : ''}`} />
            <span className="font-semibold truncate">
              {isThisLectureActive && activeItem
                ? activeItem.label
                : `Дайын: ${items.length} бөлім (${speech.voice === 'kk-KZ-AigulNeural' ? 'Айгүл' : 'Дәулет'} · ${speech.rate.toFixed(1)}×)`}
            </span>
          </div>
          <div className="font-mono text-[11px] font-bold text-cyan-200 tabular-nums shrink-0">
            {isThisLectureActive
              ? `${currentIdx + 1} / ${items.length} бөлім${isPlaying ? ` · ${speech.progressPct}%` : ''}`
              : speech.provider === 'azure'
                ? 'Azure Neural KK'
                : speech.provider === 'gemini'
                  ? 'Gemini AI · Қазақша'
                  : speech.ttsConfigured === false
                    ? 'Gemini TTS бапталмаған'
                    : 'Gemini AI · Қазақша'}
          </div>
        </div>

        <div className="mt-2 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-300 transition-all duration-300"
            style={{
              width: isThisLectureActive ? `${Math.max(4, speech.progressPct)}%` : '0%',
            }}
          />
        </div>
      </div>

      {(speech.notice || hasError || speech.ttsConfigured === false) && (
        <div className="mt-2.5 rounded-xl bg-amber-400/20 border border-amber-200/40 px-3 py-2 text-xs text-amber-50 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-200" />
          <span>
            {speech.notice ||
              'Gemini дыбыстау қызметін қосу үшін AI Studio → Settings > Secrets бөліміне GEMINI_API_KEY кілтін қосыңыз.'}
          </span>
        </div>
      )}
    </div>
  );
}

interface SpeakButtonProps {
  id: string;
  label: string;
  text: string;
  onPlayQueue?: () => void;
  variant?: 'section' | 'term';
  stopPropagation?: boolean;
}

export function SpeakButton({
  id,
  label,
  text,
  onPlayQueue,
  variant = 'term',
  stopPropagation = false,
}: SpeakButtonProps) {
  const speech = useKazakhSpeech();
  const isThis = speech.activeId === id;
  const isLoading = isThis && speech.status === 'loading';
  const isPlaying = isThis && speech.status === 'playing';
  const isPaused = isThis && speech.status === 'paused';

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (stopPropagation) {
      e.stopPropagation();
    }
    if (onPlayQueue) {
      onPlayQueue();
      return;
    }
    void speech.playSingle({ id, label, text });
  };

  if (variant === 'section') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={`${label} бөлімін дыбыстау`}
        className={`min-h-[44px] px-3 sm:px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
          isPlaying
            ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent shadow-sm'
            : isLoading
              ? 'bg-sky-50 text-blue-700 border-blue-300'
              : isPaused
                ? 'bg-violet-50 text-violet-800 border-violet-300'
                : 'bg-slate-50/90 text-[#0f1b4d] border-slate-200 hover:bg-blue-50 hover:border-blue-300'
        }`}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : isPlaying ? (
          <Pause className="w-4 h-4 shrink-0" />
        ) : isPaused ? (
          <Play className="w-4 h-4 fill-current shrink-0" />
        ) : (
          <Volume2 className="w-4 h-4 text-blue-700 shrink-0" />
        )}
        <span>
          {isLoading
            ? 'Жүктелуде'
            : isPlaying
              ? 'Оқылуда'
              : isPaused
                ? 'Жалғастыру'
                : 'Тыңдау'}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`${label} терминін дыбыстау`}
      title={isPlaying ? 'Кідірту' : 'Терминді дыбыстау'}
      className={`min-w-[44px] min-h-[44px] px-2.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-all cursor-pointer ${
        isPlaying
          ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white border-transparent shadow-sm'
          : isLoading
            ? 'bg-sky-50 text-blue-700 border-blue-300'
            : isPaused
              ? 'bg-violet-50 text-violet-700 border-violet-300'
              : 'bg-blue-50/80 text-blue-700 border-blue-200 hover:bg-blue-100 hover:border-blue-300'
      }`}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : isPlaying ? (
        <Pause className="w-4 h-4 shrink-0" />
      ) : isPaused ? (
        <Play className="w-4 h-4 fill-current shrink-0" />
      ) : (
        <Volume2 className="w-4 h-4 shrink-0" />
      )}
      <span className="hidden sm:inline">
        {isLoading ? '…' : isPlaying ? 'Оқылуда' : isPaused ? 'Жалғас' : 'Дыбыс'}
      </span>
    </button>
  );
}

export function GlossaryAudioBar() {
  const speech = useKazakhSpeech();
  const isPlayingOrPaused = speech.status === 'playing' || speech.status === 'paused' || speech.status === 'loading';

  return (
    <div className="mb-5 rounded-2xl bg-white/90 backdrop-blur-xl border border-blue-100 shadow-sm p-3.5 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0f1b4d]">
          <Volume2 className={`w-4 h-4 text-blue-700 shrink-0 ${speech.status === 'playing' ? 'animate-pulse' : ''}`} />
          <span>
            {speech.activeLabel && isPlayingOrPaused
              ? `Қазір: ${speech.activeLabel}`
              : 'Термин атауы мен анықтамасын қазақша тыңдау'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Глоссарий дауысы"
            className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/80 gap-1"
          >
            {VOICE_OPTIONS.map((v) => {
              const selected = speech.voice === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => speech.setVoice(v.id)}
                  className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition-all cursor-pointer ${
                    selected
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-[#0f1b4d]'
                  }`}
                >
                  <UserRound className="w-3.5 h-3.5 shrink-0" />
                  <span>{v.name}</span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Глоссарий жылдамдығы"
            className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/80 gap-0.5 tabular-nums"
          >
            {RATE_OPTIONS.map((r) => {
              const selected = speech.rate === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => speech.setRate(r)}
                  className={`min-h-[36px] px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selected
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0f1b4d]'
                  }`}
                >
                  {r.toFixed(1)}×
                </button>
              );
            })}
          </div>

          {isPlayingOrPaused && (
            <button
              type="button"
              onClick={() => speech.stop()}
              className="min-h-[44px] px-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-rose-100 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Тоқтату</span>
            </button>
          )}
        </div>
      </div>

      {(speech.notice || speech.ttsConfigured === false) && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>
            {speech.notice ||
              'Gemini дыбыстау қызметін қосу үшін AI Studio → Settings > Secrets бөліміне GEMINI_API_KEY кілтін қосыңыз.'}
          </span>
        </div>
      )}
    </div>
  );
}
