import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  Compass,
  FolderGit2,
  Medal,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  AssessmentAttempt,
  AssessmentResult,
  Certificate,
  CommunitySubmission,
  Course,
  CourseModule,
  LearningProgress,
  Project,
} from '../types/database';
import { evaluateCompetency } from '../lib/competency';

interface AnnouncementRow {
  id: string;
  translations: Record<'ms' | 'en' | 'ar', { title: string; body: string }>;
  created_at: string;
}

export function StudentDashboardPage() {
  const { user, profile } = useAuth();
  const { t, language } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [progress, setProgress] = useState<LearningProgress[]>([]);
  const [attempts, setAttempts] = useState<AssessmentAttempt[]>([]);
  const [results, setResults] = useState<AssessmentResult[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [communityMine, setCommunityMine] = useState<CommunitySubmission[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);

  const loadDashboard = useCallback(async () => {
    if (!user || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [
      { data: coursesData },
      { data: enrollData },
      { data: modData },
      { data: progData },
      { data: attemptData },
      { data: resultData },
      { data: projectData },
      { data: certData },
      { data: commData },
      { data: annData },
    ] = await Promise.all([
      supabase.from('courses').select('*, course_translations(*)').eq('is_published', true),
      supabase.from('enrollments').select('course_id').eq('user_id', user.id),
      supabase.from('modules').select('*').eq('is_published', true),
      supabase.from('learning_progress').select('*').eq('user_id', user.id),
      supabase.from('assessment_attempts').select('*').eq('user_id', user.id).order('submitted_at', { ascending: false }).limit(8),
      supabase.from('assessment_results').select('*').eq('user_id', user.id),
      supabase.from('projects').select('*').eq('user_id', user.id),
      supabase.from('certificates').select('*').eq('user_id', user.id),
      supabase.from('community_submissions').select('*').eq('user_id', user.id),
      supabase.from('announcements').select('*').eq('is_published', true).order('created_at', { ascending: false }).limit(3),
    ]);

    setCourses((coursesData as Course[]) || []);
    setEnrolledIds((enrollData || []).map((e) => e.course_id as string));
    setModules((modData as CourseModule[]) || []);
    setProgress((progData as LearningProgress[]) || []);
    setAttempts((attemptData as AssessmentAttempt[]) || []);
    setResults((resultData as AssessmentResult[]) || []);
    setProjects((projectData as Project[]) || []);
    setCertificates((certData as Certificate[]) || []);
    setCommunityMine((commData as CommunitySubmission[]) || []);
    setAnnouncements((annData as AnnouncementRow[]) || []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleEnroll = async (courseId: string) => {
    if (!user) return;
    await supabase.from('enrollments').upsert({ user_id: user.id, course_id: courseId });
    await loadDashboard();
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  const completedModuleIds = new Set(
    progress.filter((p) => p.lesson_completed && p.activity_completed).map((p) => p.module_id)
  );
  const completedCount = completedModuleIds.size;
  const totalModules = modules.length || 4;
  const progressPct = Math.round((completedCount / totalModules) * 100);

  const primaryResult = results[0];
  const competency = primaryResult
    ? evaluateCompetency({
        moduleQuizAvg: Number(primaryResult.module_quiz_avg),
        finalExamScore: Number(primaryResult.final_exam_score),
        projectScore: Number(primaryResult.project_score),
        activityCompletionPct: Number(primaryResult.activity_completion_pct),
        projectApproved: primaryResult.project_approved,
      })
    : evaluateCompetency({
        moduleQuizAvg: 0,
        finalExamScore: 0,
        projectScore: 0,
        activityCompletionPct: progressPct,
        projectApproved: false,
      });

  const earnedBadges = [
    { key: 'firstModule', label: t.dashboard.badges.firstModule, earned: completedCount >= 1 },
    { key: 'allModules', label: t.dashboard.badges.allModules, earned: totalModules > 0 && completedCount >= totalModules },
    { key: 'examPassed', label: t.dashboard.badges.examPassed, earned: (primaryResult?.final_exam_score ?? 0) >= 70 },
    { key: 'projectApproved', label: t.dashboard.badges.projectApproved, earned: Boolean(primaryResult?.project_approved) },
    { key: 'certified', label: t.dashboard.badges.certified, earned: certificates.some((c) => c.status === 'valid') },
  ];

  const enrolledCourses = courses.filter((c) => enrolledIds.includes(c.id));
  const availableCourses = courses.filter((c) => !enrolledIds.includes(c.id));
  const primaryCourseCode = enrolledCourses[0]?.code || courses[0]?.code || 'AI101';

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-brand-800 p-6 text-white shadow-lg sm:flex-row sm:items-center sm:p-8">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-200">{t.brand.name}</p>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            {t.dashboard.welcome}, {profile?.full_name || user?.email}!
          </h1>
          <p className="text-sm text-slate-200">{t.dashboard.subtitle}</p>
        </div>
        <Link
          to={`/courses/${primaryCourseCode}`}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-navy-900 shadow transition hover:bg-brand-50"
        >
          <PlayCircle className="h-4 w-4 text-brand-600" />
          {t.dashboard.continueLearning}
        </Link>
      </section>

      {/* KPI Row */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>{t.dashboard.overallProgress}</span>
            <BookOpen className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-navy-900 dark:text-white">{progressPct}%</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800">
            <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${progressPct}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {completedCount} / {totalModules} {t.dashboard.completedModules}
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>{t.dashboard.competencyScore}</span>
            <Sparkles className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-navy-900 dark:text-white">
            {competency.weightedScore}%
          </p>
          <p className="mt-1 text-xs font-medium text-brand-600 dark:text-brand-400">
            {competency.isEligible ? t.dashboard.eligibleYes : competency.competencyLevel}
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>{t.dashboard.submittedProjects}</span>
            <FolderGit2 className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-navy-900 dark:text-white">{projects.length}</p>
          <Link to={`/courses/${primaryCourseCode}/project`} className="mt-1 inline-block text-xs font-semibold text-brand-600 hover:underline">
            {t.course.submitProject} →
          </Link>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>{t.dashboard.earnedCertificates}</span>
            <Award className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-navy-900 dark:text-white">
            {certificates.filter((c) => c.status === 'valid').length}
          </p>
          <Link to="/certificates" className="mt-1 inline-block text-xs font-semibold text-brand-600 hover:underline">
            {t.nav.certificates} →
          </Link>
        </div>
      </section>

      {/* Competency Breakdown + Digital Badges */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-navy-900 dark:text-white">{t.dashboard.eligibilityTitle}</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {competency.isEligible ? t.dashboard.eligibleYes : t.dashboard.eligibleNo}
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <p className="text-xs text-slate-500">Module Quizzes (20%)</p>
              <p className="mt-1 text-lg font-bold text-navy-900 dark:text-white">
                {primaryResult?.module_quiz_avg ?? 0}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <p className="text-xs text-slate-500">Final Exam (30%)</p>
              <p className="mt-1 text-lg font-bold text-navy-900 dark:text-white">
                {primaryResult?.final_exam_score ?? 0}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <p className="text-xs text-slate-500">Practical Project (40%)</p>
              <p className="mt-1 text-lg font-bold text-navy-900 dark:text-white">
                {primaryResult?.project_score ?? 0}%{' '}
                <span className="text-xs font-normal text-slate-500">
                  ({primaryResult?.project_approved ? t.project.statuses.approved : t.course.inProgress})
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <p className="text-xs text-slate-500">Learning Activities (10%)</p>
              <p className="mt-1 text-lg font-bold text-navy-900 dark:text-white">
                {primaryResult?.activity_completion_pct ?? progressPct}%
              </p>
            </div>
          </div>
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center gap-2">
            <Medal className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-bold text-navy-900 dark:text-white">{t.dashboard.digitalBadges}</h2>
          </div>
          <div className="mt-4 space-y-2.5">
            {earnedBadges.map((b) => (
              <div
                key={b.key}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                  b.earned
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200'
                    : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-navy-950/50'
                }`}
              >
                <span>{b.label}</span>
                {b.earned && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enrolled & Available Courses */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h2 className="text-lg font-bold text-navy-900 dark:text-white">{t.dashboard.enrolledCourses}</h2>
          {enrolledCourses.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">{t.common.noData}</p>
          ) : (
            <div className="mt-4 space-y-3">
              {enrolledCourses.map((course) => {
                const tr =
                  course.course_translations?.find((x) => x.language === language) ||
                  course.course_translations?.[0];
                return (
                  <div key={course.id} className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div>
                      <span className="text-xs font-bold text-brand-600">{course.code}</span>
                      <h3 className="font-bold text-navy-900 dark:text-white">{tr?.title || course.code}</h3>
                      <p className="text-xs text-slate-500">
                        ~{course.duration_hours} {t.common.hours}
                      </p>
                    </div>
                    <Link to={`/courses/${course.code}`} className="btn-primary shrink-0 px-4 py-2 text-xs">
                      {t.dashboard.continueLearning}
                    </Link>
                  </div>
                );
              })}
            </div>
          )}

          {availableCourses.length > 0 && (
            <>
              <h3 className="mt-6 text-sm font-bold text-slate-700 dark:text-slate-300">
                {t.dashboard.availableCourses}
              </h3>
              <div className="mt-3 space-y-3">
                {availableCourses.map((course) => {
                  const tr =
                    course.course_translations?.find((x) => x.language === language) ||
                    course.course_translations?.[0];
                  return (
                    <div key={course.id} className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <div>
                        <span className="text-xs font-bold text-brand-600">{course.code}</span>
                        <h4 className="font-bold text-navy-900 dark:text-white">{tr?.title || course.code}</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleEnroll(course.id)}
                        className="btn-secondary shrink-0 px-4 py-2 text-xs"
                      >
                        {t.dashboard.enrollNow}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Quiz Results + Community + Announcements */}
        <div className="space-y-6">
          <div className="card-surface p-6">
            <h2 className="text-lg font-bold text-navy-900 dark:text-white">{t.dashboard.quizResults}</h2>
            {attempts.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">{t.common.noData}</p>
            ) : (
              <div className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
                {attempts.map((a) => (
                  <div key={a.id} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="text-xs text-slate-500">
                      {new Date(a.submitted_at).toLocaleDateString()} · {a.correct_count}/{a.total_questions}
                    </span>
                    <span
                      className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                        a.passed
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                      }`}
                    >
                      {a.score_percent}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900 dark:text-white">
                <Compass className="h-5 w-5 text-brand-600" />
                {t.dashboard.communityProjects}
              </h2>
              <Link to="/community" className="text-xs font-semibold text-brand-600 hover:underline">
                {t.nav.community} →
              </Link>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              {communityMine.length} {t.dashboard.submittedProjects}
            </p>
          </div>

          {announcements.length > 0 && (
            <div className="card-surface p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900 dark:text-white">
                <Bell className="h-5 w-5 text-brand-600" />
                {t.dashboard.announcements}
              </h2>
              <div className="mt-3 space-y-3">
                {announcements.map((ann) => {
                  const tr = ann.translations?.[language] || ann.translations?.en;
                  return (
                    <div key={ann.id} className="rounded-xl bg-slate-50 p-3.5 dark:bg-navy-950/60">
                      <p className="text-sm font-bold text-navy-900 dark:text-white">{tr?.title}</p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{tr?.body}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
