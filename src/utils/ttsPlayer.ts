import { useEffect, useState } from 'react';

export type KazakhVoice = 'kk-KZ-AigulNeural' | 'kk-KZ-DauletNeural';
export type SpeechRate = 0.8 | 1.0 | 1.2 | 1.4;
export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface SpeechItem {
  id: string;
  label: string;
  text: string;
}

export interface SpeechSnapshot {
  activeId: string | null;
  activeLabel: string | null;
  status: PlaybackStatus;
  voice: KazakhVoice;
  rate: SpeechRate;
  queueMode: boolean;
  queueIndex: number;
  queueTotal: number;
  progressPct: number;
  usingFallback: boolean;
  ttsConfigured: boolean | null;
  provider: 'azure' | 'gemini' | 'none' | null;
  notice: string | null;
}

export const VOICE_OPTIONS: { id: KazakhVoice; name: string; subtitle: string }[] = [
  { id: 'kk-KZ-AigulNeural', name: 'Айгүл', subtitle: 'Әйел дауысы' },
  { id: 'kk-KZ-DauletNeural', name: 'Дәулет', subtitle: 'Ер дауысы' },
];

export const RATE_OPTIONS: SpeechRate[] = [0.8, 1.0, 1.2, 1.4];

const VOICE_STORAGE_KEY = 'inf_tts_voice';
const RATE_STORAGE_KEY = 'inf_tts_rate';
const MAX_BLOB_CACHE = 80;

function loadSavedVoice(): KazakhVoice {
  try {
    const val = localStorage.getItem(VOICE_STORAGE_KEY);
    if (val === 'kk-KZ-DauletNeural' || val === 'kk-KZ-AigulNeural') return val;
  } catch {
    // ignore storage access issues
  }
  return 'kk-KZ-AigulNeural';
}

function loadSavedRate(): SpeechRate {
  try {
    const raw = Number(localStorage.getItem(RATE_STORAGE_KEY));
    if (raw === 0.8 || raw === 1.0 || raw === 1.2 || raw === 1.4) return raw;
  } catch {
    // ignore storage access issues
  }
  return 1.0;
}

class KazakhSpeechManager {
  private audio: HTMLAudioElement | null = null;
  private blobCache = new Map<string, string>();
  private inflight = new Map<string, Promise<string>>();
  private listeners = new Set<(snap: SpeechSnapshot) => void>();
  private queue: SpeechItem[] = [];
  private playToken = 0;
  private statusChecked = false;

  private state: SpeechSnapshot = {
    activeId: null,
    activeLabel: null,
    status: 'idle',
    voice: loadSavedVoice(),
    rate: loadSavedRate(),
    queueMode: false,
    queueIndex: 0,
    queueTotal: 0,
    progressPct: 0,
    usingFallback: false,
    ttsConfigured: null,
    provider: null,
    notice: null,
  };

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.preload = 'auto';

      this.audio.addEventListener('timeupdate', () => {
        if (!this.audio || !Number.isFinite(this.audio.duration) || this.audio.duration <= 0) {
          return;
        }
        const pct = Math.min(
          100,
          Math.max(0, Math.round((this.audio.currentTime / this.audio.duration) * 100))
        );
        if (pct !== this.state.progressPct) {
          this.patch({ progressPct: pct });
        }
      });

      this.audio.addEventListener('ended', () => {
        this.handleCurrentEnded();
      });

      this.audio.addEventListener('error', () => {
        if (this.state.status === 'playing' || this.state.status === 'loading') {
          this.patch({
            status: 'error',
            notice: 'Аудио файлды ойнату мүмкін болмады.',
          });
        }
      });
    }
    return this.audio;
  }

  private patch(partial: Partial<SpeechSnapshot>): void {
    this.state = { ...this.state, ...partial };
    this.listeners.forEach((cb) => cb(this.state));
  }

  subscribe(cb: (snap: SpeechSnapshot) => void): () => void {
    this.listeners.add(cb);
    cb(this.state);
    if (!this.statusChecked) {
      void this.checkStatus();
    }
    return () => {
      this.listeners.delete(cb);
    };
  }

  getSnapshot(): SpeechSnapshot {
    return this.state;
  }

  async checkStatus(): Promise<void> {
    if (this.statusChecked) return;
    this.statusChecked = true;
    try {
      const res = await fetch('/api/tts/status');
      if (!res.ok) return;
      const data = (await res.json()) as {
        configured?: boolean;
        provider?: 'azure' | 'gemini' | 'none';
      };
      this.patch({
        ttsConfigured: Boolean(data.configured),
        provider: data.provider || null,
      });
    } catch {
      // Ignore offline/network check failure
    }
  }

  private cacheKey(text: string, voice: KazakhVoice, rate: SpeechRate): string {
    return this.state.provider === 'azure' ? `${voice}|${rate}|${text}` : `${voice}|${text}`;
  }

  private setBlobCache(key: string, url: string): void {
    if (this.blobCache.has(key)) {
      const old = this.blobCache.get(key);
      if (old && old !== url) URL.revokeObjectURL(old);
      this.blobCache.delete(key);
    } else if (this.blobCache.size >= MAX_BLOB_CACHE) {
      const oldestKey = this.blobCache.keys().next().value;
      if (oldestKey !== undefined) {
        const oldUrl = this.blobCache.get(oldestKey);
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        this.blobCache.delete(oldestKey);
      }
    }
    this.blobCache.set(key, url);
  }

  private async fetchAudioUrl(
    text: string,
    voice: KazakhVoice,
    rate: SpeechRate
  ): Promise<string> {
    const key = this.cacheKey(text, voice, rate);
    const cached = this.blobCache.get(key);
    if (cached) {
      this.blobCache.delete(key);
      this.blobCache.set(key, cached);
      return cached;
    }

    const pending = this.inflight.get(key);
    if (pending) return pending;

    const promise = (async () => {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice, rate }),
      });

      if (!res.ok) {
        let code = 'TTS_ERROR';
        let message = 'Дыбыстау қызметінде қате туындады.';
        try {
          const payload = (await res.json()) as { error?: string; message?: string };
          if (payload.error) code = payload.error;
          if (payload.message) message = payload.message;
        } catch {
          // ignore non-JSON error
        }
        const err = new Error(message) as Error & { code?: string };
        err.code = code;
        throw err;
      }

      const blob = await res.blob();
      if (blob.size === 0) {
        throw new Error('Аудио бос қайтарылды.');
      }
      const providerHeader = res.headers.get('X-TTS-Provider');
      const resolvedProvider =
        providerHeader === 'azure' || providerHeader === 'gemini'
          ? providerHeader
          : this.state.provider;
      const objectUrl = URL.createObjectURL(blob);
      this.setBlobCache(key, objectUrl);
      this.patch({
        ttsConfigured: true,
        provider: resolvedProvider,
      });
      return objectUrl;
    })();

    this.inflight.set(key, promise);
    try {
      return await promise;
    } finally {
      this.inflight.delete(key);
    }
  }

  private prefetchNext(nextIndex: number): void {
    if (this.state.ttsConfigured === false) return;
    const item = this.queue[nextIndex];
    if (!item || !item.text.trim()) return;
    void this.fetchAudioUrl(item.text, this.state.voice, this.state.rate).catch(() => {
      // Prefetch errors are silent
    });
  }

  private speakWithBrowserFallback(text: string, token: number): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }
    try {
      const voices = window.speechSynthesis.getVoices();
      const kkVoice = voices.find((v) => v.lang.toLowerCase().startsWith('kk'));
      // Do not emit garbled English synthesis if the OS has no Kazakh voice installed
      if (!kkVoice) {
        return false;
      }

      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'kk-KZ';
      utter.rate = this.state.rate;
      utter.voice = kkVoice;

      utter.onstart = () => {
        if (token !== this.playToken) return;
        this.patch({
          status: 'playing',
          usingFallback: true,
          progressPct: 15,
        });
      };

      utter.onend = () => {
        if (token !== this.playToken) return;
        this.handleCurrentEnded();
      };

      utter.onerror = () => {
        if (token !== this.playToken) return;
        this.patch({
          status: 'error',
          usingFallback: true,
          notice:
            'Gemini TTS кілті (GEMINI_API_KEY) бапталмаған және браузер дауысы ойнатылмады.',
        });
      };

      window.speechSynthesis.speak(utter);
      this.patch({
        status: 'playing',
        usingFallback: true,
        progressPct: 10,
      });
      return true;
    } catch {
      return false;
    }
  }

  private handleCurrentEnded(): void {
    if (this.state.queueMode && this.state.queueIndex + 1 < this.queue.length) {
      const nextIdx = this.state.queueIndex + 1;
      void this.playQueueIndex(nextIdx);
      return;
    }

    this.patch({
      status: 'idle',
      progressPct: 0,
      queueMode: false,
    });
  }

  private stopMediaOnly(): void {
    if (this.audio) {
      this.audio.pause();
      try {
        this.audio.currentTime = 0;
      } catch {
        // ignore reset error if no src
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  stop(): void {
    this.playToken += 1;
    this.stopMediaOnly();
    this.queue = [];
    this.patch({
      activeId: null,
      activeLabel: null,
      status: 'idle',
      queueMode: false,
      queueIndex: 0,
      queueTotal: 0,
      progressPct: 0,
      usingFallback: false,
      notice: null,
    });
  }

  pause(): void {
    if (this.state.status !== 'playing') return;
    if (this.state.usingFallback && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
    } else if (this.audio) {
      this.audio.pause();
    }
    this.patch({ status: 'paused' });
  }

  async resume(): Promise<void> {
    if (this.state.status !== 'paused') return;
    if (this.state.usingFallback && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
      this.patch({ status: 'playing' });
      return;
    }
    if (this.audio && this.audio.src) {
      try {
        await this.audio.play();
        this.patch({ status: 'playing' });
      } catch {
        this.patch({
          status: 'error',
          notice: 'Аудионы жалғастыру мүмкін болмады.',
        });
      }
    }
  }

  async playSingle(item: SpeechItem): Promise<void> {
    if (this.state.activeId === item.id) {
      if (this.state.status === 'playing') {
        this.pause();
        return;
      }
      if (this.state.status === 'paused') {
        await this.resume();
        return;
      }
    }
    this.queue = [item];
    this.patch({
      queueMode: false,
      queueIndex: 0,
      queueTotal: 1,
    });
    await this.playQueueIndex(0);
  }

  async playQueue(items: SpeechItem[], startIndex = 0): Promise<void> {
    if (items.length === 0) return;
    const safeIdx = Math.max(0, Math.min(items.length - 1, startIndex));
    const target = items[safeIdx];

    if (this.state.activeId === target.id && this.state.queueMode) {
      if (this.state.status === 'playing') {
        this.pause();
        return;
      }
      if (this.state.status === 'paused') {
        await this.resume();
        return;
      }
    }

    this.queue = items;
    this.patch({
      queueMode: true,
      queueIndex: safeIdx,
      queueTotal: items.length,
    });
    await this.playQueueIndex(safeIdx);
  }

  private async playQueueIndex(index: number): Promise<void> {
    const item = this.queue[index];
    if (!item) return;

    const token = ++this.playToken;
    this.stopMediaOnly();
    const audioEl = this.ensureAudio();

    this.patch({
      activeId: item.id,
      activeLabel: item.label,
      status: 'loading',
      queueIndex: index,
      queueTotal: this.queue.length,
      progressPct: 0,
      usingFallback: false,
      notice: null,
    });

    try {
      const url = await this.fetchAudioUrl(item.text, this.state.voice, this.state.rate);
      if (token !== this.playToken) return;

      if (!audioEl) return;
      audioEl.src = url;
      audioEl.playbackRate = this.state.provider === 'azure' ? 1.0 : this.state.rate;
      await audioEl.play();
      if (token !== this.playToken) {
        audioEl.pause();
        return;
      }

      this.patch({
        status: 'playing',
        usingFallback: false,
      });

      if (this.state.queueMode && index + 1 < this.queue.length) {
        this.prefetchNext(index + 1);
      }
    } catch (err) {
      if (token !== this.playToken) return;
      const errObj = err as Error & { code?: string };
      const isConfigErr = errObj?.code === 'TTS_NOT_CONFIGURED';
      if (isConfigErr) {
        this.patch({ ttsConfigured: false, provider: 'none' });
      }

      const fallbackOk = this.speakWithBrowserFallback(item.text, token);
      if (fallbackOk) {
        this.patch({
          notice: isConfigErr
            ? 'Gemini TTS (GEMINI_API_KEY) бапталмаған — браузердің қазақша дауысы қолданылды.'
            : 'Серверлік аудио уақытша қолжетімсіз — браузердің қазақша дауысы қолданылды.',
        });
      } else {
        this.patch({
          status: 'error',
          notice:
            errObj?.message ||
            'Gemini дыбыстау қызметі уақытша қолжетімсіз. Settings > Secrets бөлімінде GEMINI_API_KEY барына көз жеткізіңіз.',
        });
      }
    }
  }

  setVoice(voice: KazakhVoice): void {
    if (this.state.voice === voice) return;
    try {
      localStorage.setItem(VOICE_STORAGE_KEY, voice);
    } catch {
      // ignore
    }
    const wasPlaying = this.state.status === 'playing' || this.state.status === 'loading';
    const wasPaused = this.state.status === 'paused';
    const currentIdx = this.state.queueIndex;
    if (wasPaused) {
      this.stopMediaOnly();
      this.patch({ voice, status: 'idle', progressPct: 0 });
      return;
    }
    this.patch({ voice });
    if (wasPlaying && this.queue[currentIdx]) {
      void this.playQueueIndex(currentIdx);
    }
  }

  setRate(rate: SpeechRate): void {
    if (this.state.rate === rate) return;
    try {
      localStorage.setItem(RATE_STORAGE_KEY, String(rate));
    } catch {
      // ignore
    }
    this.patch({ rate });

    // For Gemini WAV playback or live HTML5 audio, apply playbackRate instantly without re-fetching!
    if (
      this.audio &&
      this.state.provider !== 'azure' &&
      !this.state.usingFallback &&
      (this.state.status === 'playing' || this.state.status === 'paused')
    ) {
      this.audio.playbackRate = rate;
      return;
    }

    const wasPlaying = this.state.status === 'playing' || this.state.status === 'loading';
    const wasPaused = this.state.status === 'paused';
    const currentIdx = this.state.queueIndex;
    if (wasPaused) {
      this.stopMediaOnly();
      this.patch({ status: 'idle', progressPct: 0 });
      return;
    }
    if (wasPlaying && this.queue[currentIdx]) {
      void this.playQueueIndex(currentIdx);
    }
  }
}

export const ttsManager = new KazakhSpeechManager();

export function useKazakhSpeech() {
  const [snap, setSnap] = useState<SpeechSnapshot>(() => ttsManager.getSnapshot());

  useEffect(() => {
    return ttsManager.subscribe(setSnap);
  }, []);

  return {
    ...snap,
    playSingle: (item: SpeechItem) => ttsManager.playSingle(item),
    playQueue: (items: SpeechItem[], startIndex?: number) =>
      ttsManager.playQueue(items, startIndex),
    pause: () => ttsManager.pause(),
    resume: () => ttsManager.resume(),
    stop: () => ttsManager.stop(),
    setVoice: (v: KazakhVoice) => ttsManager.setVoice(v),
    setRate: (r: SpeechRate) => ttsManager.setRate(r),
  };
}
