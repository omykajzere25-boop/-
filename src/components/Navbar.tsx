import { useState, useRef, useEffect } from 'react';
import { Search, LogOut, Menu, X } from 'lucide-react';
import { D, L, lessonNum } from '../utils/storage';
import type { UserSession } from '../types/curriculum';

interface NavbarProps {
  user: UserSession;
  pts: number;
  activePage: string;
  onNavigate: (hash: string) => void;
  onLogout: () => void;
  overHero?: boolean;
}

interface SearchHit {
  score: number;
  index: number;
  subtitle: string;
}

export function BrandEmblem() {
  return (
    <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0 drop-shadow-[0_6px_14px_rgba(37,99,235,0.45)]" aria-hidden="true">
      <defs>
        <linearGradient id="brandCubeTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A5F3FC" />
          <stop offset="100%" stopColor="#60A5FA" />
        </linearGradient>
        <linearGradient id="brandCubeLeft" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
        <linearGradient id="brandCubeRight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <polygon points="18,3 32,10.5 18,18 4,10.5" fill="url(#brandCubeTop)" />
      <polygon points="4,10.5 18,18 18,33 4,25.5" fill="url(#brandCubeLeft)" />
      <polygon points="32,10.5 18,18 18,33 32,25.5" fill="url(#brandCubeRight)" />
      <polygon points="18,8 26,12.5 18,17 10,12.5" fill="white" fillOpacity="0.45" />
    </svg>
  );
}

export function Navbar({ user, pts, activePage, onNavigate, onLogout, overHero = false }: NavbarProps) {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const searchHits: SearchHit[] = (() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: SearchHit[] = [];
    L.forEach((lesson, i) => {
      const titleMatch = (lesson.t + ' ' + lesson.tm).toLowerCase();
      const body = (lesson.lc || lesson.th).toLowerCase();
      const bodyIdx = body.indexOf(q);
      const termHit = D.TK[i]?.m.find((m) => m[0].toLowerCase().includes(q));
      if (titleMatch.includes(q)) {
        results.push({ score: 3, index: i, subtitle: lesson.tm.split('|')[0] });
      } else if (termHit) {
        results.push({ score: 2, index: i, subtitle: `${termHit[0]} — ${termHit[1]}` });
      } else if (bodyIdx >= 0) {
        results.push({
          score: 1,
          index: i,
          subtitle: '…' + body.slice(Math.max(0, bodyIdx - 28), bodyIdx + 68) + '…',
        });
      }
    });
    return results.sort((a, b) => b.score - a.score).slice(0, 8);
  })();

  const isTeacher = user.role === 't';
  const navLinks = [
    { key: 'home', label: 'Басты', hash: '#/' },
    { key: 'l', label: 'Сабақтар', hash: '#/l' },
    { key: 'tasks', label: 'Тапсырмалар', hash: '#/tasks' },
    { key: 'games', label: 'Ойын', hash: '#/games' },
    { key: 'gl', label: 'Глоссарий', hash: '#/gl' },
    isTeacher
      ? { key: 't', label: 'Оқытушы', hash: '#/t' }
      : { key: 'me', label: 'Үлгерім', hash: '#/me' },
  ];

  const barSurface = overHero
    ? 'bg-[#0b1f8c]/65 border-white/25 text-white shadow-[0_14px_40px_-14px_rgba(5,16,96,0.65)]'
    : 'bg-white/90 border-blue-100 text-[#0f1b4d] shadow-[0_12px_32px_-16px_rgba(29,111,214,0.28)]';

  const pillTrack = overHero
    ? 'bg-white/15 border border-white/25'
    : 'bg-blue-50/90 border border-blue-100/90';

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-4 pt-2.5 sm:pt-3 pb-1.5 sm:pb-2 no-print">
      <div
        className={`max-w-[1260px] mx-auto rounded-full border backdrop-blur-xl px-3 sm:px-4 py-1.5 sm:py-2 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8 transition-colors duration-200 ${barSurface}`}
      >
        {/* Zone 1: Brand wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('#/');
          }}
          className="flex items-center gap-2 sm:gap-2.5 font-extrabold text-base sm:text-lg tracking-tight whitespace-nowrap shrink-0"
        >
          <BrandEmblem />
          <span>INFORMATIKA</span>
        </a>

        {/* Zone 2: Single-line navigation pill cluster */}
        <nav
          aria-label="Негізгі мәзір"
          className={`hidden lg:flex items-center gap-1 p-1 rounded-full ${pillTrack}`}
        >
          {navLinks.map((item) => {
            const active = activePage === item.key;
            return (
              <a
                key={item.key}
                href={item.hash}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.hash);
                }}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
                  active
                    ? 'bg-white text-[#0f1b4d] shadow-sm'
                    : overHero
                      ? 'text-white/90 hover:text-white hover:bg-white/10'
                      : 'text-[#3d5480] hover:text-[#0f1b4d] hover:bg-white/60'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Search, XP & Primary Action */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div ref={searchWrapRef} className="relative hidden sm:block">
            <div className="relative flex items-center">
              <Search
                className={`w-4 h-4 absolute left-3 pointer-events-none ${
                  overHero ? 'text-white/75' : 'text-slate-400'
                }`}
              />
              <input
                type="search"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Тақырып немесе термин"
                aria-label="Іздеу"
                className={`h-9 pl-9 pr-3 rounded-full text-sm transition-all duration-200 w-40 focus:w-56 border ${
                  overHero
                    ? 'bg-white/15 border-white/25 text-white placeholder:text-white/70 focus:bg-white/25'
                    : 'bg-slate-50 border-blue-100 text-[#0f1b4d] placeholder:text-slate-400 focus:bg-white focus:border-blue-300'
                }`}
              />
            </div>

            {searchOpen && query.trim().length >= 2 && (
              <div className="absolute right-0 top-11 w-80 sm:w-96 max-h-80 overflow-auto rounded-2xl bg-white text-[#0f1b4d] border border-blue-100 shadow-2xl p-1.5 z-50">
                {searchHits.length > 0 ? (
                  searchHits.map((hit) => (
                    <button
                      key={hit.index}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setQuery('');
                        onNavigate(`#/l/${hit.index}`);
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-blue-50 transition-colors border-b border-slate-100 last:border-b-0"
                    >
                      <div className="text-sm font-bold text-[#0f1b4d]">
                        <span className="font-mono text-blue-600 mr-1.5">{lessonNum(hit.index)}</span>
                        {L[hit.index].t.split('.')[0]}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{hit.subtitle}</div>
                    </button>
                  ))
                ) : (
                  <div className="px-3 py-3 text-sm text-slate-500">
                    Ештеңе табылмады. Басқа сөзбен көріңіз.
                  </div>
                )}
              </div>
            )}
          </div>

          {!isTeacher && (
            <span
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-extrabold tabular-nums whitespace-nowrap shrink-0 ${
                overHero
                  ? 'bg-cyan-300/20 text-cyan-100 border border-cyan-200/35'
                  : 'bg-blue-50 text-blue-700 border border-blue-200'
              }`}
            >
              {pts} XP
            </span>
          )}

          <button
            type="button"
            onClick={onLogout}
            title="Шығу"
            aria-label="Шығу"
            className={`h-8 sm:h-9 px-2.5 sm:px-4 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-transform active:scale-95 cursor-pointer ${
              overHero
                ? 'bg-white text-[#0f1b4d] hover:bg-blue-50 shadow-md'
                : 'bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] text-white hover:brightness-110 shadow-sm'
            }`}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Шығу</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Мәзір"
            className={`lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center border cursor-pointer ${
              overHero ? 'bg-white/15 border-white/25 text-white' : 'bg-white border-blue-100 text-[#0f1b4d]'
            }`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden max-w-[1260px] mx-auto mt-2 rounded-2xl bg-white/95 backdrop-blur-xl border border-blue-100 shadow-xl p-3 flex flex-col gap-2 text-[#0f1b4d]">
          {/* Mobile Search */}
          <div className="relative sm:hidden">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Сабақ немесе термин іздеу..."
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-50 border border-blue-100 text-sm text-[#0f1b4d] focus:bg-white focus:border-blue-400"
            />
          </div>
          {query.trim().length >= 2 && (
            <div className="sm:hidden max-h-48 overflow-auto rounded-xl border border-blue-100 bg-slate-50/70 divide-y divide-slate-100">
              {searchHits.length > 0 ? (
                searchHits.map((hit) => (
                  <button
                    key={hit.index}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setQuery('');
                      onNavigate(`#/l/${hit.index}`);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-blue-50"
                  >
                    <span className="font-mono font-bold text-blue-600 mr-1.5">
                      {lessonNum(hit.index)}
                    </span>
                    <span className="font-bold text-[#0f1b4d]">{L[hit.index].t.split('.')[0]}</span>
                  </button>
                ))
              ) : (
                <div className="px-3 py-2 text-xs text-slate-500">Ештеңе табылмады.</div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate(item.hash);
                }}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold ${
                  activePage === item.key ? 'bg-blue-600 text-white' : 'hover:bg-blue-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
