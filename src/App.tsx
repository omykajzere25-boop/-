import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from './firebase';
import {
  fetchCloudProgress,
  fetchUserProfile,
  resetCloudProgress,
  syncCloudProgress,
} from './services/backend';
import { L, emptyProgress } from './utils/storage';
import type {
  AppRoute,
  LessonTab,
  UserProgress,
  UserSession,
} from './types/curriculum';
import { AuroraParticles } from './components/AuroraParticles';
import { SkyClouds } from './components/SkyClouds';
import { AuthGate } from './components/AuthGate';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { GamesPage } from './components/GamesPage';
import { LessonWorkspace } from './components/LessonWorkspace';
import {
  GlossaryPage,
  GuidePage,
  LibraryPage,
  ProgressPage,
  TasksPage,
  TeacherCabinetPage,
} from './components/SecondaryPages';

function parseHash(hash: string, progress: UserProgress): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '');
  const parts = cleaned.split('/').filter(Boolean);
  const root = parts[0] || 'home';

  if (root === 'l') {
    const nextIncomplete = L.findIndex((_, idx) => !progress.done[idx]);
    const fallbackIdx = nextIncomplete < 0 ? 0 : nextIncomplete;
    const parsedIdx = parts[1] !== undefined ? Number(parts[1]) : fallbackIdx;
    const lessonIndex =
      Number.isFinite(parsedIdx) && parsedIdx >= 0 && parsedIdx < L.length
        ? parsedIdx
        : fallbackIdx;
    const validTabs: LessonTab[] = ['th', 'lab', 'tk', 'sc', 'sm'];
    const rawTab = parts[2] as LessonTab | undefined;
    const tab: LessonTab = rawTab && validTabs.includes(rawTab) ? rawTab : 'th';
    return { page: 'l', lessonIndex, tab };
  }
  if (root === 'tasks') return { page: 'tasks' };
  if (root === 'gl') return { page: 'gl' };
  if (root === 'lib') return { page: 'lib' };
  if (root === 'guide') return { page: 'guide' };
  if (root === 'games') return { page: 'games' };
  if (root === 'me') return { page: 'me' };
  if (root === 't') return { page: 't' };
  return { page: 'home' };
}

function AppContent() {
  const [authReady, setAuthReady] = useState(false);
  const [pendingUser, setPendingUser] = useState<User | null>(null);
  const [user, setUser] = useState<UserSession | null>(null);
  const [progress, setProgress] = useState<UserProgress>(() => emptyProgress());
  const [hash, setHash] = useState<string>(() => window.location.hash || '#/');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setPendingUser(null);
        setProgress(emptyProgress());
        setAuthReady(true);
        return;
      }

      try {
        const profile = await fetchUserProfile(fbUser.uid);
        if (profile) {
          setUser({
            id: profile.uid,
            name: profile.name,
            group: profile.group,
            role: profile.role,
            email: fbUser.email || undefined,
            photoURL: fbUser.photoURL || undefined,
          });
          setPendingUser(null);
          if (profile.role === 's') {
            const cloud = await fetchCloudProgress(profile.uid);
            setProgress(cloud);
          } else {
            setProgress(emptyProgress());
          }
        } else {
          setUser(null);
          setPendingUser(fbUser);
        }
      } catch (err) {
        console.error('Failed to hydrate session:', err);
        setUser(null);
        setPendingUser(fbUser);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash || '#/');
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextHash: string) => {
    if (window.location.hash === nextHash) {
      setHash(nextHash);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      window.location.hash = nextHash;
    }
  };

  const handleAuthenticated = async (session: UserSession) => {
    setUser(session);
    setPendingUser(null);
    if (session.role === 's') {
      const cloud = await fetchCloudProgress(session.id);
      setProgress(cloud);
    } else {
      setProgress(emptyProgress());
    }
    window.location.hash = session.role === 't' ? '#/t' : '#/';
    setHash(session.role === 't' ? '#/t' : '#/');
  };

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    setPendingUser(null);
    setProgress(emptyProgress());
  };

  const updateProgress = (updater: (prev: UserProgress) => UserProgress) => {
    if (!user || user.role !== 's') return;
    setProgress((prev) => {
      const next = updater(prev);
      if (next !== prev) {
        void syncCloudProgress(user.id, next).catch((err) => {
          console.error('Cloud progress sync error:', err);
        });
      }
      return next;
    });
  };

  const handleAward = (lessonIndex: number, key: string, xp: number) => {
    updateProgress((prev) => {
      const k = `${lessonIndex}:${key}`;
      if (prev.ans[k]) return prev;
      return {
        ...prev,
        ans: { ...prev.ans, [k]: 1 },
        pts: prev.pts + xp,
      };
    });
  };

  const handleSelfTestComplete = (lessonIndex: number, pct: number, passed: boolean) => {
    updateProgress((prev) => {
      const prevBest = prev.st[lessonIndex] || 0;
      const alreadyDone = !!prev.done[lessonIndex];
      const gain = passed && !alreadyDone ? 50 : 0;
      return {
        ...prev,
        st: { ...prev.st, [lessonIndex]: Math.max(prevBest, pct) },
        done: passed ? { ...prev.done, [lessonIndex]: 1 } : prev.done,
        pts: prev.pts + gain,
      };
    });
  };

  const handleSaveCreative = (lessonIndex: number, text: string) => {
    updateProgress((prev) => ({
      ...prev,
      cr: { ...prev.cr, [lessonIndex]: text },
    }));
  };

  const handleResetProgress = () => {
    if (!user || user.role !== 's') return;
    const clean = emptyProgress();
    setProgress(clean);
    void resetCloudProgress(user.id).catch((err) => {
      console.error('Failed to reset progress:', err);
    });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen sky-page-bg relative overflow-hidden flex items-center justify-center p-6">
        <SkyClouds />
        <AuroraParticles />
        <div className="relative z-10 rounded-3xl bg-white/90 backdrop-blur-xl border border-white px-8 py-6 shadow-xl text-center">
          <div className="text-lg font-extrabold text-[#0f1b4d]">INFORMATIKA</div>
          <p className="text-sm text-slate-600 mt-1">Платформа жүктелуде…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthGate pendingUser={pendingUser} onAuthenticated={handleAuthenticated} />;
  }

  const route = parseHash(hash, progress);

  return (
    <div className="min-h-screen relative sky-page-bg">
      <SkyClouds />
      <AuroraParticles />

      <div className="relative z-10">
        <Navbar
          user={user}
          pts={progress.pts}
          activePage={route.page}
          onNavigate={navigate}
          onLogout={handleLogout}
          overHero={false}
        />

        {route.page === 'home' && (
          <HomePage user={user} progress={progress} onNavigate={navigate} />
        )}

        {route.page === 'l' && (
          <LessonWorkspace
            lessonIndex={route.lessonIndex}
            tab={route.tab}
            user={user}
            progress={progress}
            onNavigate={navigate}
            onAward={handleAward}
            onSelfTestComplete={handleSelfTestComplete}
            onSaveCreative={handleSaveCreative}
          />
        )}

        {route.page === 'tasks' && (
          <TasksPage progress={progress} onNavigate={navigate} />
        )}

        {route.page === 'gl' && <GlossaryPage onNavigate={navigate} />}

        {route.page === 'lib' && <LibraryPage />}

        {route.page === 'guide' && <GuidePage />}

        {route.page === 'games' && (
          <GamesPage user={user} progress={progress} onAward={handleAward} />
        )}

        {route.page === 'me' && (
          <ProgressPage
            user={user}
            progress={progress}
            onNavigate={navigate}
            onResetProgress={handleResetProgress}
          />
        )}

        {route.page === 't' && <TeacherCabinetPage user={user} />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
