import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  BookCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FolderGit2,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Course, CourseModule, LearningProgress, Quiz } from '../types/database';
import { LessonMarkdown } from '../components/LessonMarkdown';
import { StatusAlert } from '../components/StatusAlert';

export function CourseLearningPage() {
  const { code = 'AI101' } = useParams();
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, LearningProgress>>({});
  const [enrolled, setEnrolled] = useState(false);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [activityText, setActivityText] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCourse = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data: courseData } = await supabase
      .from('courses')
      .select('*, course_translations(*)')
      .eq('code', code.toUpperCase())
      .maybeSingle();

    if (!courseData) {
      setLoading(false);
      return;
    }
    setCourse(courseData as Course);

    const [{ data: modData }, { data: quizData }] = await Promise.all([
      supabase
        .from('modules')
        .select('*, lesson_translations(*)')
        .eq('course_id', courseData.id)
        .eq('is_published', true)
        .order('module_number', { ascending: true }),
      supabase.from('quizzes').select('*').eq('course_id', courseData.id).eq('is_published', true),
    ]);

    const typedMods = (modData as CourseModule[]) || [];
    setModules(typedMods);
    setQuizzes((quizData as Quiz[]) || []);

    if (typedMods.length > 0 && !activeModuleId) {
      setActiveModuleId(typedMods[0].id);
    }

    if (user) {
      const [{ data: enrollData }, { data: progData }] = await Promise.all([
        supabase
          .from('enrollments')
          .select('id')
          .eq('user_id', user.id)
          .eq('course_id', courseData.id)
          .maybeSingle(),
        supabase
          .from('learning_progress')
          .select('*')
          .eq('user_id', user.id)
          .in(
            'module_id',
            typedMods.map((m) => m.id)
          ),
      ]);

      setEnrolled(Boolean(enrollData));
      const map: Record<string, LearningProgress> = {};
      (progData as LearningProgress[] | null)?.forEach((p) => {
        map[p.module_id] = p;
      });
      setProgressMap(map);
    }

    setLoading(false);
  }, [code, user, activeModuleId]);

  useEffect(() => {
    void loadCourse();
  }, [loadCourse]);

  const activeModule = modules.find((m) => m.id === activeModuleId) || modules[0] || null;
  const activeLesson =
    activeModule?.lesson_translations?.find((lt) => lt.language === language) ||
    activeModule?.lesson_translations?.[0];

  useEffect(() => {
    if (activeModule) {
      setActivityText(progressMap[activeModule.id]?.activity_response?.text || '');
      setSaveMessage(null);
      setErrorMessage(null);
    }
  }, [activeModule, progressMap]);

  const ensureEnrollment = async () => {
    if (!user || !course || enrolled) return;
    await supabase.from('enrollments').upsert({ user_id: user.id, course_id: course.id });
    setEnrolled(true);
  };

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeModule) return;
    setErrorMessage(null);
    setSaveMessage(null);

    const minWords = activeLesson?.interactive_activity?.minWords || 5;
    const wordCount = activityText.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount < minWords) {
      setErrorMessage(`Minimum ${minWords} words required (${wordCount}/${minWords}).`);
      return;
    }

    setSaving(true);
    await ensureEnrollment();

    const { data, error } = await supabase
      .from('learning_progress')
      .upsert(
        {
          user_id: user.id,
          module_id: activeModule.id,
          lesson_completed: true,
          activity_completed: true,
          activity_response: { text: activityText.trim() },
          completed_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,module_id' }
      )
      .select()
      .single();

    setSaving(false);
    if (error) {
      setErrorMessage(error.message);
      return;
    }

    if (data) {
      setProgressMap((prev) => ({ ...prev, [activeModule.id]: data as LearningProgress }));
      setSaveMessage(t.course.activitySaved);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!course) {
    return <StatusAlert variant="error">{t.common.noData}</StatusAlert>;
  }

  const courseTr =
    course.course_translations?.find((x) => x.language === language) || course.course_translations?.[0];
  const activeQuiz = quizzes.find((q) => q.quiz_type === 'module' && q.module_id === activeModule?.id);
  const finalExam = quizzes.find((q) => q.quiz_type === 'final');

  return (
    <div className="space-y-6">
      {/* Course Header */}
      <section className="card-surface p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-extrabold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                {course.code}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" />~{course.duration_hours} {t.common.hours}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
              {courseTr?.title || course.code}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{courseTr?.subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {finalExam && (
              <Link to={`/courses/${course.code}/final-exam`} className="btn-secondary text-xs">
                <Award className="h-4 w-4 text-brand-600" />
                {t.course.takeFinalExam}
              </Link>
            )}
            <Link to={`/courses/${course.code}/project`} className="btn-primary text-xs">
              <FolderGit2 className="h-4 w-4" />
              {t.course.submitProject}
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Module List Sidebar */}
        <aside className="space-y-3 lg:col-span-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            {t.course.modulesTitle}
          </h2>
          {modules.map((mod) => {
            const tr =
              mod.lesson_translations?.find((lt) => lt.language === language) || mod.lesson_translations?.[0];
            const prog = progressMap[mod.id];
            const done = Boolean(prog?.lesson_completed && prog?.activity_completed);
            const selected = activeModule?.id === mod.id;

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModuleId(mod.id)}
                className={`w-full rounded-2xl border p-4 text-start transition ${
                  selected
                    ? 'border-brand-600 bg-brand-50/70 shadow-sm dark:border-brand-500 dark:bg-brand-950/40'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-navy-900'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
                      Module {mod.module_number} · {mod.estimated_minutes} {t.common.minutes}
                    </span>
                    <p className="mt-1 text-sm font-bold text-navy-900 dark:text-white">
                      {tr?.title || `Module ${mod.module_number}`}
                    </p>
                  </div>
                  {done && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Lesson Content */}
        <div className="space-y-6 lg:col-span-8">
          {activeModule && activeLesson ? (
            <div className="card-surface space-y-6 p-6 sm:p-8">
              <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                  Module {activeModule.module_number}
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-navy-900 dark:text-white">
                  {activeLesson.title}
                </h2>
              </div>

              {/* Objectives */}
              <div className="rounded-2xl bg-slate-50 p-5 dark:bg-navy-950/60">
                <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900 dark:text-white">
                  <BookCheck className="h-4 w-4 text-brand-600" />
                  {t.course.objectives}
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                  {(activeLesson.objectives || []).map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Lesson Markdown */}
              <div>
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
                  {t.course.lessonContent}
                </h3>
                <LessonMarkdown content={activeLesson.content_markdown} />
              </div>

              {/* Practical Examples */}
              {Array.isArray(activeLesson.practical_examples) && activeLesson.practical_examples.length > 0 && (
                <div className="space-y-3">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900 dark:text-white">
                    <Lightbulb className="h-4 w-4 text-amber-500" />
                    {t.course.practicalExamples}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {activeLesson.practical_examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                      >
                        <p className="text-sm font-bold text-navy-900 dark:text-white">{ex.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {ex.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Interactive Activity */}
              <div className="rounded-2xl border border-brand-200 bg-brand-50/40 p-5 dark:border-brand-900/50 dark:bg-brand-950/20">
                <h3 className="flex items-center gap-2 text-base font-bold text-navy-900 dark:text-white">
                  <Sparkles className="h-4 w-4 text-brand-600" />
                  {activeLesson.interactive_activity?.title || t.course.interactiveActivity}
                </h3>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
                  {activeLesson.interactive_activity?.prompt}
                </p>

                {user ? (
                  <form onSubmit={(e) => void handleSaveActivity(e)} className="mt-4 space-y-3">
                    {errorMessage && <StatusAlert variant="error">{errorMessage}</StatusAlert>}
                    {saveMessage && <StatusAlert variant="success">{saveMessage}</StatusAlert>}
                    <textarea
                      rows={4}
                      value={activityText}
                      onChange={(e) => setActivityText(e.target.value)}
                      placeholder={
                        activeLesson.interactive_activity?.placeholder || t.course.activityPlaceholder
                      }
                      className="input-field"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button type="submit" disabled={saving} className="btn-primary text-xs">
                        {saving ? t.common.saving : t.course.saveActivity}
                      </button>

                      {activeQuiz && (
                        <Link
                          to={`/courses/${course.code}/quiz/${activeModule.id}`}
                          className="btn-secondary text-xs"
                        >
                          <ClipboardCheck className="h-4 w-4 text-brand-600" />
                          {t.course.takeQuiz}
                        </Link>
                      )}
                    </div>
                  </form>
                ) : (
                  <div className="mt-4">
                    <Link to="/register" className="btn-primary text-xs">
                      {t.nav.register}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="card-surface p-8 text-sm text-slate-500">{t.common.noData}</div>
          )}
        </div>
      </div>
    </div>
  );
}
