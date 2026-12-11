import { Link } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, CheckCircle2, Globe2, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

export function LandingPage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();

  const courseTitles = {
    ms: 'AI101: Asas Kecerdasan Buatan',
    en: 'AI101: Artificial Intelligence Fundamentals',
    ar: 'AI101: أساسيات الذكاء الاصطناعي',
  };

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 px-6 py-14 text-white shadow-xl sm:px-12 sm:py-20">
        <div className="absolute -end-20 -top-20 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative max-w-3xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-brand-200">
            <Sparkles className="h-3.5 w-3.5" />
            {t.landing.badge}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-tight">
            {t.landing.heroTitle}
          </h1>
          <p className="text-base leading-relaxed text-slate-200 sm:text-lg">
            {t.landing.heroSubtitle}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to={user ? '/courses/AI101' : '/register'}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-400"
            >
              {t.landing.ctaStart}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              {t.landing.ctaCatalogue}
            </Link>
            <Link
              to="/verify"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              <ShieldCheck className="h-4 w-4" />
              {t.landing.ctaVerify}
            </Link>
          </div>
          <p className="pt-2 text-xs text-slate-300">{t.landing.founderNote}</p>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="grid gap-6 md:grid-cols-3">
        <div className="card-surface p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            <Users className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-navy-900 dark:text-white">{t.landing.openAccessTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t.landing.openAccessDesc}
          </p>
        </div>

        <div className="card-surface p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            <Globe2 className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-navy-900 dark:text-white">{t.landing.multilingualTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t.landing.multilingualDesc}
          </p>
        </div>

        <div className="card-surface p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            <Award className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-navy-900 dark:text-white">{t.landing.verifiedTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t.landing.verifiedDesc}
          </p>
        </div>
      </section>

      {/* Flagship AI101 + Competency Pathway */}
      <section className="grid gap-8 lg:grid-cols-5">
        <div className="card-surface flex flex-col justify-between p-7 lg:col-span-2">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
              <BookOpen className="h-3.5 w-3.5" />
              {t.landing.featuredCourseLabel}
            </span>
            <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white">
              {courseTitles[language]}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              ~3 {t.common.hours} · 4 Modules · MS / EN / AR
            </p>
            <ul className="space-y-2 pt-2 text-sm text-slate-700 dark:text-slate-200">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>Module 1: Introduction to Artificial Intelligence</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>Module 2: Generative AI and Large Language Models</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>Module 3: Prompt Engineering Fundamentals</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>Module 4: Responsible AI, Safety and Ethics</span>
              </li>
            </ul>
          </div>
          <Link to="/courses/AI101" className="btn-primary mt-6 w-full">
            {t.landing.ctaStart}
          </Link>
        </div>

        <div className="card-surface p-7 lg:col-span-3">
          <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">
            {t.landing.pathwayTitle}
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {t.landing.pathwayItems.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-navy-950/60"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-navy-900 dark:text-white">{item.label}</span>
                  <span className="rounded-lg bg-brand-600 px-2.5 py-0.5 text-xs font-extrabold text-white">
                    {item.weight}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-navy-950 dark:text-slate-400">
            {t.brand.accreditationShort}
          </p>
        </div>
      </section>
    </div>
  );
}
