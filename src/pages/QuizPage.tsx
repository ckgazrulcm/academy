import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Quiz, SanitizedQuestion } from '../types/database';
import { StatusAlert } from '../components/StatusAlert';

interface SubmissionFeedbackItem {
  question_id: string;
  selected_index: number | null;
  correct_option_index: number;
  is_correct: boolean;
  explanation: Record<'ms' | 'en' | 'ar', string>;
}

interface SubmissionResult {
  score_percent: number;
  correct_count: number;
  total_questions: number;
  passed: boolean;
  feedback: SubmissionFeedbackItem[];
}

export function QuizPage({ mode }: { mode: 'module' | 'final' }) {
  const { code = 'AI101', moduleId } = useParams();
  const { t, language } = useLanguage();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<SanitizedQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  useEffect(() => {
    async function load() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const { data: courseData } = await supabase
        .from('courses')
        .select('id')
        .eq('code', code.toUpperCase())
        .maybeSingle();

      if (!courseData) {
        setLoading(false);
        return;
      }

      let quizQuery = supabase
        .from('quizzes')
        .select('*')
        .eq('course_id', courseData.id)
        .eq('quiz_type', mode)
        .eq('is_published', true);

      if (mode === 'module' && moduleId) {
        quizQuery = quizQuery.eq('module_id', moduleId);
      }

      const { data: quizData } = await quizQuery.maybeSingle();
      if (!quizData) {
        setLoading(false);
        return;
      }
      setQuiz(quizData as Quiz);

      // Calls secure RPC that NEVER includes correct_option_index
      const { data: qData, error: qErr } = await supabase.rpc('get_quiz_questions', {
        p_quiz_id: quizData.id,
      });

      if (qErr) {
        setErrorMsg(qErr.message);
      } else {
        setQuestions((qData as SanitizedQuestion[]) || []);
      }
      setLoading(false);
    }

    void load();
  }, [code, moduleId, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quiz) return;
    setErrorMsg(null);

    if (Object.keys(answers).length < questions.length) {
      setErrorMsg(t.course.answersRequired);
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase.rpc('submit_quiz_attempt', {
      p_quiz_id: quiz.id,
      p_answers: answers,
    });
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setResult(data as SubmissionResult);
  };

  const handleRetake = () => {
    setResult(null);
    setAnswers({});
    setErrorMsg(null);
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  if (!quiz) {
    return <StatusAlert variant="error">{t.common.noData}</StatusAlert>;
  }

  const quizTitle =
    quiz.title_translations?.[language] ||
    quiz.title_translations?.en ||
    (mode === 'final' ? t.course.finalExamTitle : t.course.quizTitle);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Link to={`/courses/${code}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t.common.back} ({code})
        </Link>
        <span className="text-xs font-semibold text-slate-500">
          Passing: {quiz.passing_score}%
        </span>
      </div>

      <div className="card-surface p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{quizTitle}</h1>
        <p className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <ShieldAlert className="h-4 w-4 text-brand-600" />
          {t.course.securityNote}
        </p>

        {errorMsg && <div className="mt-4"><StatusAlert variant="error">{errorMsg}</StatusAlert></div>}

        {result ? (
          <div className="mt-6 space-y-6">
            <div
              className={`rounded-2xl border p-6 ${
                result.passed
                  ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                  : 'border-amber-200 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t.course.quizResultTitle}
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-navy-900 dark:text-white">
                    {result.score_percent}% ({result.correct_count}/{result.total_questions})
                  </p>
                </div>
                <span
                  className={`rounded-xl px-4 py-2 text-xs font-extrabold ${
                    result.passed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-600 text-white'
                  }`}
                >
                  {result.passed ? t.course.passed : t.course.notPassed}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {questions.map((q, idx) => {
                const fb = result.feedback.find((f) => f.question_id === q.id);
                const qTr = q.translations[language] || q.translations.en;
                return (
                  <div key={q.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-navy-900 dark:text-white">
                        {idx + 1}. {qTr?.prompt}
                      </p>
                      {fb?.is_correct ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                      )}
                    </div>
                    {fb && (
                      <div className="mt-2 space-y-1 text-xs">
                        <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {t.course.correctAnswer}: {qTr?.options?.[fb.correct_option_index]}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300">
                          {t.course.explanation}: {fb.explanation?.[language] || fb.explanation?.en}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={handleRetake} className="btn-secondary">
                {t.course.retakeQuiz}
              </button>
              <Link to="/dashboard" className="btn-primary">
                {t.nav.dashboard}
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-6">
            {questions.map((q, idx) => {
              const qTr = q.translations[language] || q.translations.en;
              return (
                <fieldset key={q.id} className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
                  <legend className="px-2 text-xs font-bold uppercase text-brand-600">
                    {t.course.questionProgress} {idx + 1} / {questions.length}
                  </legend>
                  <p className="mt-1 text-sm font-bold text-navy-900 dark:text-white sm:text-base">
                    {qTr?.prompt}
                  </p>
                  <div className="mt-3 space-y-2">
                    {(qTr?.options || []).map((opt, optIdx) => (
                      <label
                        key={optIdx}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition ${
                          answers[q.id] === optIdx
                            ? 'border-brand-600 bg-brand-50/70 font-semibold text-navy-900 dark:border-brand-500 dark:bg-brand-950/40 dark:text-white'
                            : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-navy-950'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          checked={answers[q.id] === optIdx}
                          onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className="h-4 w-4 text-brand-600 focus:ring-brand-500"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              );
            })}

            <button type="submit" disabled={submitting || questions.length === 0} className="btn-primary w-full">
              {submitting ? t.common.submitting : t.course.submitAnswers}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
