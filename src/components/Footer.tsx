import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-slate-200 bg-white py-10 text-sm text-slate-600 dark:border-slate-800 dark:bg-navy-950 dark:text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-1">
          <p className="font-bold text-navy-900 dark:text-white">
            {t.brand.name} — {t.brand.tagline}
          </p>
          <p className="text-xs">
            {t.brand.founder} · {t.brand.domain} · {t.brand.country}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500">{t.brand.accreditationShort}</p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
          <Link to="/courses" className="hover:text-brand-600 dark:hover:text-brand-400">
            {t.nav.courses}
          </Link>
          <Link to="/verify" className="hover:text-brand-600 dark:hover:text-brand-400">
            {t.nav.verify}
          </Link>
          <Link to="/privacy" className="hover:text-brand-600 dark:hover:text-brand-400">
            {t.nav.privacy}
          </Link>
          <Link to="/terms" className="hover:text-brand-600 dark:hover:text-brand-400">
            {t.nav.terms}
          </Link>
          <Link to="/admin/login" className="text-slate-400 hover:text-brand-600 dark:hover:text-brand-400">
            {t.nav.admin}
          </Link>
        </div>
      </div>
    </footer>
  );
}
