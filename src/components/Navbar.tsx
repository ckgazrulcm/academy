import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Globe, GraduationCap, LogOut, Menu, Moon, Shield, Sun, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { Language } from '../types/database';

const LANGUAGES: Array<{ code: Language; label: string }> = [
  { code: 'ms', label: 'BM' },
  { code: 'en', label: 'EN' },
  { code: 'ar', label: 'AR' },
];

export function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user, profile, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLanguageChange = async (lang: Language) => {
    await setLanguage(lang, user?.id);
  };

  const handleLogout = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-navy-800 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-navy-950/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 to-brand-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-base">
              {t.brand.name}
            </span>
            <span className="block text-[11px] font-medium text-brand-600 dark:text-brand-400">
              {t.brand.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            {t.nav.home}
          </NavLink>
          <NavLink to="/courses" className={navLinkClass}>
            {t.nav.courses}
          </NavLink>
          <NavLink to="/community" className={navLinkClass}>
            {t.nav.community}
          </NavLink>
          <NavLink to="/verify" className={navLinkClass}>
            {t.nav.verify}
          </NavLink>
          {user && (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                {t.nav.dashboard}
              </NavLink>
              <NavLink to="/certificates" className={navLinkClass}>
                {t.nav.certificates}
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                {t.nav.profile}
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1">
                <Shield className="h-3.5 w-3.5" />
                {t.nav.admin}
              </span>
            </NavLink>
          )}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* 3-Language Switcher */}
          <div
            role="group"
            aria-label={t.nav.language}
            className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-navy-900"
          >
            <Globe className="mx-1.5 hidden h-3.5 w-3.5 text-slate-400 sm:block" />
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => void handleLanguageChange(l.code)}
                className={`rounded-lg px-2 py-1 text-xs font-bold transition ${
                  language === l.code
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.nav.themeLight : t.nav.themeDark}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-navy-800"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="max-w-[140px] truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
                {profile?.full_name || user.email}
              </span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-navy-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t.nav.logout}
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-secondary px-3.5 py-2 text-xs">
                {t.nav.login}
              </Link>
              <Link to="/register" className="btn-primary px-3.5 py-2 text-xs">
                {t.nav.register}
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden dark:border-slate-700 dark:text-slate-300"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-navy-950">
          <div className="flex flex-col gap-1">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
              {t.nav.home}
            </NavLink>
            <NavLink to="/courses" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              {t.nav.courses}
            </NavLink>
            <NavLink to="/community" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              {t.nav.community}
            </NavLink>
            <NavLink to="/verify" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              {t.nav.verify}
            </NavLink>
            {user ? (
              <>
                <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  {t.nav.dashboard}
                </NavLink>
                <NavLink to="/certificates" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  {t.nav.certificates}
                </NavLink>
                <NavLink to="/profile" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  {t.nav.profile}
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                    {t.nav.admin}
                  </NavLink>
                )}
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-rose-600 dark:border-slate-700"
                >
                  <LogOut className="h-4 w-4" />
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary text-center">
                  {t.nav.login}
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary text-center">
                  {t.nav.register}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
