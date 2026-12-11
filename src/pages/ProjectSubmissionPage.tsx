import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FolderGit2, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Project, ProjectReview } from '../types/database';
import { StatusAlert } from '../components/StatusAlert';

export function ProjectSubmissionPage() {
  const { code = 'AI101' } = useParams();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [courseId, setCourseId] = useState<string | null>(null);
  const [existingProject, setExistingProject] = useState<Project | null>(null);
  const [reviews, setReviews] = useState<ProjectReview[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data: course } = await supabase
      .from('courses')
      .select('id')
      .eq('code', code.toUpperCase())
      .maybeSingle();

    if (!course) {
      setLoading(false);
      return;
    }
    setCourseId(course.id);

    const { data: proj } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id)
      .eq('course_id', course.id)
      .maybeSingle();

    if (proj) {
      const typed = proj as Project;
      setExistingProject(typed);
      setTitle(typed.title);
      setDescription(typed.description);
      setProjectUrl(typed.project_url || '');

      const { data: revData } = await supabase
        .from('project_reviews')
        .select('*')
        .eq('project_id', typed.id)
        .order('reviewed_at', { ascending: false });
      setReviews((revData as ProjectReview[]) || []);
    }
    setLoading(false);
  }, [code, user]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !courseId) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (title.trim().length < 3) {
      setErrorMsg('Project title must be at least 3 characters.');
      return;
    }

    setSaving(true);
    let attachmentPath = existingProject?.attachment_path || null;

    if (file) {
      const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${user.id}/${Date.now()}_${cleanName}`;
      const { error: uploadErr } = await supabase.storage
        .from('project-attachments')
        .upload(path, file, { upsert: true });
      if (uploadErr) {
        setSaving(false);
        setErrorMsg(uploadErr.message);
        return;
      }
      attachmentPath = path;
    }

    const { error } = await supabase.from('projects').upsert(
      {
        user_id: user.id,
        course_id: courseId,
        title: title.trim(),
        description: description.trim(),
        project_url: projectUrl.trim() || null,
        attachment_path: attachmentPath,
        status: 'submitted',
        submitted_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,course_id' }
    );

    setSaving(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSuccessMsg(t.project.submitSuccess);
    await loadData();
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to={`/courses/${code}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline">
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
        {t.common.back} ({code})
      </Link>

      <div className="card-surface p-6 sm:p-8">
        <div className="mb-6 flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60">
            <FolderGit2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{t.project.pageTitle}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.project.pageSubtitle}</p>
          </div>
        </div>

        {existingProject && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-navy-950/60">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-500">{t.project.currentStatus}:</span>
              <span className="rounded-lg bg-brand-600 px-3 py-1 font-bold text-white">
                {t.project.statuses[existingProject.status]}
              </span>
            </div>
            {reviews[0] && (
              <div className="mt-3 border-t border-slate-200 pt-3 text-sm dark:border-slate-800">
                <p className="font-bold text-navy-900 dark:text-white">
                  {t.project.adminScore}: {reviews[0].score}%
                </p>
                {reviews[0].feedback && (
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {t.project.reviewerFeedback}: {reviews[0].feedback}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {errorMsg && <div className="mb-4"><StatusAlert variant="error">{errorMsg}</StatusAlert></div>}
        {successMsg && <div className="mb-4"><StatusAlert variant="success">{successMsg}</StatusAlert></div>}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.project.projectTitle}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.project.projectDesc}
            </label>
            <textarea
              rows={6}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.project.projectUrl}
            </label>
            <input
              type="url"
              value={projectUrl}
              onChange={(e) => setProjectUrl(e.target.value)}
              placeholder="https://..."
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Upload className="h-3.5 w-3.5" />
              {t.project.attachment}
            </label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="input-field text-xs"
            />
          </div>

          <button type="submit" disabled={saving || existingProject?.status === 'approved'} className="btn-primary w-full">
            {saving
              ? t.common.submitting
              : existingProject
                ? t.project.updateBtn
                : t.project.submitBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
