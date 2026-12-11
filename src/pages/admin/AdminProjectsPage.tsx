import { useCallback, useEffect, useState } from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import { AdminNav } from '../../components/AdminNav';
import { useLanguage } from '../../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { CommunitySubmission, Project } from '../../types/database';
import { StatusAlert } from '../../components/StatusAlert';

interface ProjectWithAuthor extends Project {
  profiles?: { full_name: string };
}

export function AdminProjectsPage() {
  const { t } = useLanguage();
  const [projects, setProjects] = useState<ProjectWithAuthor[]>([]);
  const [communityQueue, setCommunityQueue] = useState<CommunitySubmission[]>([]);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [feedbacks, setFeedbacks] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [{ data: projData }, { data: commData }] = await Promise.all([
      supabase
        .from('projects')
        .select('*, profiles(full_name)')
        .order('submitted_at', { ascending: false }),
      supabase
        .from('community_submissions')
        .select('*')
        .order('created_at', { ascending: false }),
    ]);

    setProjects((projData as ProjectWithAuthor[]) || []);
    setCommunityQueue((commData as CommunitySubmission[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleGradeProject = async (
    projectId: string,
    decision: 'approved' | 'revision_required' | 'rejected'
  ) => {
    setErrorMsg(null);
    setMessage(null);
    const score = Number(scores[projectId] ?? 85);
    if (Number.isNaN(score) || score < 0 || score > 100) {
      setErrorMsg('Score must be between 0 and 100.');
      return;
    }

    const { error } = await supabase.rpc('admin_grade_project', {
      p_project_id: projectId,
      p_score: score,
      p_decision: decision,
      p_feedback: feedbacks[projectId] || '',
    });

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setMessage(`Project graded (${decision}, ${score}%). Competency & certificate eligibility recalculated.`);
    await loadAll();
  };

  const handleModerateCommunity = async (id: string, status: 'approved' | 'rejected') => {
    setErrorMsg(null);
    setMessage(null);
    const { error } = await supabase.rpc('admin_moderate_community', {
      p_submission_id: id,
      p_status: status,
      p_note: '',
    });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setMessage(`Community submission ${status}.`);
    await loadAll();
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{t.admin.navProjects}</h1>
      <AdminNav />

      {errorMsg && <StatusAlert variant="error">{errorMsg}</StatusAlert>}
      {message && <StatusAlert variant="success">{message}</StatusAlert>}

      {/* Practical Project Reviews */}
      <section className="card-surface p-6">
        <h2 className="mb-4 text-lg font-bold text-navy-900 dark:text-white">
          Practical Projects ({projects.length})
        </h2>
        {loading ? (
          <p className="text-sm text-slate-500">{t.common.loading}</p>
        ) : projects.length === 0 ? (
          <p className="text-sm text-slate-500">{t.common.noData}</p>
        ) : (
          <div className="space-y-4">
            {projects.map((p) => (
              <div key={p.id} className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-brand-600">{p.profiles?.full_name || p.user_id}</span>
                    <h3 className="text-base font-bold text-navy-900 dark:text-white">{p.title}</h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{p.description}</p>
                    {p.project_url && (
                      <a
                        href={p.project_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                      >
                        {p.project_url} <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold dark:bg-navy-800">
                    {t.project.statuses[p.status]}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-4">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    placeholder="Score (0-100)"
                    value={scores[p.id] ?? '85'}
                    onChange={(e) => setScores((prev) => ({ ...prev, [p.id]: e.target.value }))}
                    className="input-field text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Reviewer feedback"
                    value={feedbacks[p.id] ?? ''}
                    onChange={(e) => setFeedbacks((prev) => ({ ...prev, [p.id]: e.target.value }))}
                    className="input-field text-xs sm:col-span-3"
                  />
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleGradeProject(p.id, 'approved')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {t.admin.approve}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleGradeProject(p.id, 'revision_required')}
                    className="btn-secondary px-3.5 py-2 text-xs"
                  >
                    {t.admin.requestRevision}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleGradeProject(p.id, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    <X className="h-3.5 w-3.5" />
                    {t.admin.reject}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Community Hub Moderation */}
      <section className="card-surface p-6">
        <h2 className="mb-4 text-lg font-bold text-navy-900 dark:text-white">
          Community Hub Moderation ({communityQueue.length})
        </h2>
        {communityQueue.length === 0 ? (
          <p className="text-sm text-slate-500">{t.common.noData}</p>
        ) : (
          <div className="space-y-3">
            {communityQueue.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center dark:border-slate-800"
              >
                <div>
                  <span className="text-xs font-bold uppercase text-brand-600">{item.status}</span>
                  <h3 className="font-bold text-navy-900 dark:text-white">{item.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{item.summary}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleModerateCommunity(item.id, 'approved')}
                    className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    {t.admin.approve}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleModerateCommunity(item.id, 'rejected')}
                    className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    {t.admin.reject}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
