import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Search } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Course } from '../types/database';

export function CourseCataloguePage() {
  const { t, language } = useLanguage();
  const [courses, setCourses] = useState<Course[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    supabase
      .from('courses')
      .select('*, course_translations(*)')
      .eq('is_published', true)
      .order('code', { ascending: true })
      .then(({ data }) => {
        setCourses((data as Course[]) || []);
        setLoading(false);
      });
  }, []);

  const filtered = courses.filter((c) => {
    const tr = c.course_translations?.find((x) => x.language === language) || c.course_translations?.[0];
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      c.code.toLowerCase().includes(q) ||
      (tr?.title || '').toLowerCase().includes(q) ||
      (tr?.description || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white sm:text-3xl">
            {t.course.catalogueTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.course.catalogueSubtitle}</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.course.searchPlaceholder}
            className="input-field ps-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">{t.common.noData}</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => {
            const tr =
              course.course_translations?.find((x) => x.language === language) ||
              course.course_translations?.[0];

            return (
              <article key={course.id} className="card-surface flex flex-col justify-between p-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-extrabold text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
                      {course.code}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5" />~{course.duration_hours} {t.common.hours}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-navy-900 dark:text-white">
                    {tr?.title || course.code}
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {tr?.subtitle || tr?.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold capitalize text-slate-500">
                    <BookOpen className="h-3.5 w-3.5" />
                    {course.level}
                  </span>
                  <Link to={`/courses/${course.code}`} className="btn-primary px-4 py-2 text-xs">
                    {t.dashboard.continueLearning}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
