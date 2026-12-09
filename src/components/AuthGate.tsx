import { useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { ArrowRight, Check, Copy, GraduationCap, LogOut, ShieldCheck } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { checkIsAdmin, fetchUserProfile, saveUserProfileAndInit } from '../services/backend';
import type { UserRole, UserSession } from '../types/curriculum';
import { D, N, totalTaskCount } from '../utils/storage';
import { AuroraParticles } from './AuroraParticles';
import { BrandEmblem } from './Navbar';
import { SkyClouds } from './SkyClouds';
import { PlatformGuideSection } from './PlatformGuideSection';

interface AuthGateProps {
  pendingUser?: User | null;
  onAuthenticated: (session: UserSession) => Promise<void> | void;
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.72-2.45 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.15 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.02c-.25-.72-.39-1.5-.39-2.3s.14-1.58.39-2.3V6.28H1.03C.37 7.6 0 9.09 0 10.72c0 1.63.37 3.12 1.03 4.44l4-1.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.85 1.03 7.28l4 3.14c.98-2.94 3.73-5.67 6.97-5.67Z"
      />
    </svg>
  );
}

export function AuthGate({ pendingUser = null, onAuthenticated }: AuthGateProps) {
  const [loadingRole, setLoadingRole] = useState<UserRole | null>(null);
  const [authError, setAuthError] = useState('');
  const [needsOnboarding, setNeedsOnboarding] = useState<User | null>(pendingUser);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [teacherDenied, setTeacherDenied] = useState(false);

  const [fullName, setFullName] = useState(pendingUser?.displayName || '');
  const [group, setGroup] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  const activeUser = needsOnboarding || pendingUser;

  const handleGoogleSignIn = async (intendedRole: UserRole) => {
    setAuthError('');
    setTeacherDenied(false);
    setLoadingRole(intendedRole);

    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const fbUser = cred.user;
      const adminOk = await checkIsAdmin(fbUser.uid, fbUser.email, fbUser.emailVerified);
      setIsAdminUser(adminOk);

      const existingProfile = await fetchUserProfile(fbUser.uid);

      if (intendedRole === 't') {
        if (!adminOk) {
          setNeedsOnboarding(fbUser);
          setFullName(fbUser.displayName || '');
          setTeacherDenied(true);
          setLoadingRole(null);
          return;
        }
        const profile = await saveUserProfileAndInit({
          uid: fbUser.uid,
          email: fbUser.email || '',
          name: existingProfile?.name || fbUser.displayName || 'Оқытушы',
          group: existingProfile?.group || 'Педагог',
          role: 't',
          isAdminUser: true,
        });
        await onAuthenticated({
          id: profile.uid,
          name: profile.name,
          group: profile.group,
          role: 't',
          email: fbUser.email || undefined,
          photoURL: fbUser.photoURL || undefined,
        });
        return;
      }

      if (existingProfile) {
        await onAuthenticated({
          id: existingProfile.uid,
          name: existingProfile.name,
          group: existingProfile.group,
          role: existingProfile.role,
          email: fbUser.email || undefined,
          photoURL: fbUser.photoURL || undefined,
        });
        return;
      }

      setNeedsOnboarding(fbUser);
      setFullName(fbUser.displayName || '');
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      const msg = err instanceof Error ? err.message : '';
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        msg.includes('popup-closed-by-user') ||
        msg.includes('cancelled-popup-request')
      ) {
        setAuthError('Google терезесі жабылды. Қайта кіріп көріңіз.');
      } else if (code === 'auth/popup-blocked' || msg.includes('popup-blocked')) {
        setAuthError(
          'Браузер қалқымалы терезені (pop-up) бұғаттады. Осы сайтқа pop-up рұқсат беріп, қайта басыңыз.'
        );
      } else if (code === 'auth/unauthorized-domain' || msg.includes('unauthorized-domain')) {
        setAuthError(
          'Бұл домен Firebase Authentication рұқсат тізіміне енбеген (auth/unauthorized-domain).'
        );
      } else if (code === 'auth/network-request-failed' || msg.includes('network-request-failed')) {
        setAuthError('Желі байланысы үзілді. Интернетті тексеріп қайта кіріңіз.');
      } else {
        setAuthError(
          `Google арқылы кіру сәтсіз аяқталды${code ? ` (${code})` : ''}. Қайта байқап көріңіз.`
        );
      }
    } finally {
      setLoadingRole(null);
    }
  };

  const handleCompleteStudentSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUser) return;
    const cleanName = fullName.trim().replace(/\s+/g, ' ');
    const cleanGroup = group.trim();
    if (cleanName.length < 2 || cleanGroup.length < 2) {
      setAuthError('Аты-жөніңізді және оқу тобыңызды (мысалы, ИС-21) толтырыңыз.');
      return;
    }

    setSavingProfile(true);
    setAuthError('');
    try {
      const profile = await saveUserProfileAndInit({
        uid: activeUser.uid,
        email: activeUser.email || '',
        name: cleanName,
        group: cleanGroup,
        role: 's',
        isAdminUser,
      });
      await onAuthenticated({
        id: profile.uid,
        name: profile.name,
        group: profile.group,
        role: profile.role,
        email: activeUser.email || undefined,
        photoURL: activeUser.photoURL || undefined,
      });
    } catch {
      setAuthError('Деректерді сақтау кезінде қате кетті. Қайта көріңіз.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSwitchAccount = async () => {
    await signOut(auth);
    setNeedsOnboarding(null);
    setTeacherDenied(false);
    setAuthError('');
    setFullName('');
    setGroup('');
  };

  return (
    <div className="min-h-screen sky-page-bg relative overflow-hidden flex flex-col justify-center px-3 sm:px-4 py-6 sm:py-10">
      <SkyClouds />
      <AuroraParticles />

      <div className="relative z-10 max-w-5xl w-full mx-auto">
        {/* Top brand bar */}
        <div className="flex items-center justify-between gap-4 mb-5 sm:mb-7 text-[#0f1b4d]">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <BrandEmblem />
            <div>
              <div className="text-lg sm:text-xl font-extrabold tracking-tight leading-none">INFORMATIKA</div>
              <div className="text-[11px] sm:text-xs text-[#5b7691] mt-1">
                Цифрлық білім платформасы · қазақ тілінде
              </div>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs font-semibold text-[#5b7691] tabular-nums">
            <span>{D.SEC.length} модуль</span>
            <span aria-hidden="true">·</span>
            <span>{N} сабақ</span>
            <span aria-hidden="true">·</span>
            <span>{totalTaskCount()} тапсырма</span>
          </div>
        </div>

        {/* Main Cosmic Glass Shell */}
        <div className="rounded-[24px] sm:rounded-[30px] overflow-hidden border border-white/95 bg-white/90 shadow-[0_32px_80px_-20px_rgba(29,78,216,0.34)]">
          <div className="px-5 sm:px-10 pt-7 sm:pt-9 pb-6 sm:pb-7 text-white border-b border-white/25 aurora-cosmic-card">
            <div className="text-[11px] sm:text-xs tracking-[0.18em] sm:tracking-[0.22em] uppercase text-white font-semibold mb-2.5">
              GOOGLE АККАУНТ · БҰЛТТЫҚ ДЕРЕКҚОР
            </div>
            <h1 className="text-2xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] max-w-2xl text-balance text-white">
              Информатиканы бір платформада үйреніңіз
            </h1>
            <p className="text-sm sm:text-base text-white mt-3 max-w-2xl leading-relaxed">
              Google аккаунтыңызбен бір рет кіріңіз — барлық дәрістер, тапсырмалар, XP және
              жетістіктер серверде қауіпсіз сақталады.
            </p>
            <div className="flex flex-wrap gap-3 mt-6 text-xs sm:text-sm font-semibold text-white/95 tabular-nums">
              <div className="px-3.5 py-2 rounded-xl bg-white/15 border border-white/30 backdrop-blur-sm">
                <strong className="text-base mr-1.5">{D.SEC.length}</strong> модуль
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-white/15 border border-white/30 backdrop-blur-sm">
                <strong className="text-base mr-1.5">{N}</strong> сабақ
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-white/15 border border-white/30 backdrop-blur-sm">
                <strong className="text-base mr-1.5">{totalTaskCount()}</strong> тапсырма
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-white/15 border border-white/30 backdrop-blur-sm">
                <strong className="text-base mr-1.5">Google</strong> қорғалған кіру
              </div>
            </div>
          </div>

          {activeUser ? (
            /* Onboarding / Profile Setup after Google Auth */
            <div className="p-6 sm:p-8 bg-slate-50/95 backdrop-blur-xl">
              <div className="max-w-lg mx-auto bg-white rounded-2xl p-6 sm:p-7 border border-blue-100 shadow-[0_16px_38px_-18px_rgba(37,99,235,0.28)] space-y-5">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3 min-w-0">
                    {activeUser.photoURL ? (
                      <img
                        src={activeUser.photoURL}
                        alt={activeUser.displayName || 'Google'}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full border border-blue-200 object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 font-extrabold grid place-items-center shrink-0">
                        {(activeUser.displayName || activeUser.email || 'G')[0].toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-[#0f1b4d] truncate">
                        {activeUser.displayName || 'Google пайдаланушысы'}
                      </div>
                      <div className="text-xs text-slate-500 truncate">{activeUser.email}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSwitchAccount}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Ауыстыру</span>
                  </button>
                </div>

                {teacherDenied && (
                  <div className="rounded-xl bg-violet-50 border border-violet-200 p-4 text-xs sm:text-sm text-violet-950 space-y-2">
                    <div className="font-bold">Оқытушы рұқсаты әлі берілмеген</div>
                    <p className="text-violet-800 leading-relaxed">
                      Оқытушы панеліне кіру үшін платформа әкімшісі сіздің UID кодыңызды қосуы
                      қажет. Төмендегі UID-ді оқытушыға жіберіңіз немесе студент ретінде тіркеле
                      аласыз.
                    </p>
                    <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-violet-200">
                      <code className="text-xs font-mono text-[#0f1b4d] truncate">
                        {activeUser.uid}
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(activeUser.uid).catch(() => {});
                          setCopiedUid(true);
                          setTimeout(() => setCopiedUid(false), 1800);
                        }}
                        className="px-2.5 py-1 rounded-md bg-violet-100 text-violet-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedUid ? 'Көшірілді' : 'Көшіру'}</span>
                      </button>
                    </div>
                  </div>
                )}

                <form onSubmit={handleCompleteStudentSetup} className="space-y-3.5">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#0f1b4d]">
                      Студент профилін аяқтау
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Бұл деректер оқытушы журналы мен сертификатта көрсетіледі.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0f1b4d] mb-1">
                      Аты-жөні
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setAuthError('');
                      }}
                      placeholder="Мысалы, Асан Әсетов"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:border-blue-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0f1b4d] mb-1">
                      Оқу тобы
                    </label>
                    <input
                      type="text"
                      value={group}
                      onChange={(e) => {
                        setGroup(e.target.value);
                        setAuthError('');
                      }}
                      placeholder="Мысалы, ИС-21"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:border-blue-500 transition-colors"
                    />
                  </div>

                  {authError && <p className="text-xs font-semibold text-rose-600">{authError}</p>}

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="w-full py-3 px-5 rounded-xl font-bold text-sm text-white aurora-cosmic-card hover:brightness-110 shadow-md inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {savingProfile ? 'Сақталуда...' : 'Тіркелуді аяқтау және бастау'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* Dual Google Sign-In Cards */
            <div className="p-4 sm:p-8 bg-slate-50/95 backdrop-blur-xl space-y-4">
              <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
                {/* Teacher Card */}
                <div className="bg-white rounded-2xl p-6 border border-violet-200/90 shadow-[0_14px_34px_-18px_rgba(124,58,237,0.32)] flex flex-col">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-600 text-white grid place-items-center shadow-md">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-[#0f1b4d] leading-tight">Оқытушы</h2>
                      <p className="text-xs text-slate-500">Арнайы пән педагогы</p>
                    </div>
                  </div>

                  <ul className="my-4 space-y-2 text-sm text-slate-600">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-violet-600 shrink-0" />
                      <span>Барлық студенттер мен топтар базасы</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-violet-600 shrink-0" />
                      <span>Нақты уақыттағы прогресс пен XP</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-violet-600 shrink-0" />
                      <span>CSV жүктеу және оқытушы рұқсатын беру</span>
                    </li>
                  </ul>

                  <div className="mt-auto pt-2 space-y-2.5">
                    <button
                      type="button"
                      disabled={loadingRole !== null}
                      onClick={() => handleGoogleSignIn('t')}
                      className="w-full py-3.5 px-5 rounded-xl font-bold text-sm text-[#0f1b4d] bg-white hover:bg-violet-50 border-2 border-violet-200 shadow-sm inline-flex items-center justify-center gap-3 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-60"
                    >
                      <GoogleGlyph />
                      <span>
                        {loadingRole === 't'
                          ? 'Кіру орындалуда...'
                          : 'Google арқылы кіру (Оқытушы)'}
                      </span>
                    </button>
                    <p className="text-xs text-slate-500">
                      Құпиясөз немесе PIN қажет емес — Google аккаунты арқылы расталады.
                    </p>
                  </div>
                </div>

                {/* Student Card */}
                <div className="bg-white rounded-2xl p-6 border border-cyan-200/90 shadow-[0_14px_34px_-18px_rgba(6,182,212,0.32)] flex flex-col">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 via-sky-500 to-blue-600 text-white grid place-items-center shadow-md">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-[#0f1b4d] leading-tight">Студент</h2>
                      <p className="text-xs text-slate-500">Білім алушы</p>
                    </div>
                  </div>

                  <ul className="my-4 space-y-2 text-sm text-slate-600">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-sky-600 shrink-0" />
                      <span>{N} сабақ: теория мен интерактивті зертхана</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-sky-600 shrink-0" />
                      <span>Тапсырмалар, XP және деңгейлер жүйесі</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-sky-600 shrink-0" />
                      <span>Бұлтта сақталатын прогресс және сертификат</span>
                    </li>
                  </ul>

                  <div className="mt-auto pt-2 space-y-2.5">
                    <button
                      type="button"
                      disabled={loadingRole !== null}
                      onClick={() => handleGoogleSignIn('s')}
                      className="w-full py-3.5 px-5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:brightness-110 shadow-[0_12px_24px_-8px_rgba(37,99,235,0.65)] inline-flex items-center justify-center gap-3 transition-transform active:scale-[0.98] cursor-pointer disabled:opacity-60"
                    >
                      <span className="w-6 h-6 rounded-full bg-white grid place-items-center">
                        <GoogleGlyph />
                      </span>
                      <span>
                        {loadingRole === 's'
                          ? 'Кіру орындалуда...'
                          : 'Google арқылы кіру / тіркелу'}
                      </span>
                    </button>
                    <p className="text-xs text-slate-500">
                      Кез келген құрылғыдан Google-мен кіргенде барлық нәтижеңіз ашылады.
                    </p>
                  </div>
                </div>
              </div>

              {authError && (
                <p className="text-center text-xs sm:text-sm font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl py-2.5 px-4">
                  {authError}
                </p>
              )}
            </div>
          )}

          {/* Illustrated Guide directly below login cards */}
          <PlatformGuideSection />
        </div>
      </div>
    </div>
  );
}
