import React, { useCallback, useEffect, useState } from 'react';
import { Bookmark, ExternalLink, Heart, ImagePlus, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { CommunitySubmission } from '../types/database';
import { StatusAlert } from '../components/StatusAlert';

export function CommunityGalleryPage() {
  const { user, profile } = useAuth();
  const { t } = useLanguage();

  const [tab, setTab] = useState<'explore' | 'mine' | 'saved'>('explore');
  const [feed, setFeed] = useState<CommunitySubmission[]>([]);
  const [mine, setMine] = useState<CommunitySubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [projectLink, setProjectLink] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);

    const { data: approvedFeed } = await supabase.rpc('get_approved_community_feed');
    setFeed((approvedFeed as CommunitySubmission[]) || []);

    if (user) {
      const { data: mySubs } = await supabase
        .from('community_submissions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setMine((mySubs as CommunitySubmission[]) || []);
    } else {
      setMine([]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const canPost = Boolean(
    user &&
      profile?.account_status === 'active' &&
      profile?.age_eligibility_confirmed &&
      (!profile.is_minor || profile.guardian_consent_confirmed)
  );

  const getThumbnailUrl = (path: string | null) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return supabase.storage.from('community-thumbnails').getPublicUrl(path).data.publicUrl;
  };

  const handleToggleLike = async (sub: CommunitySubmission) => {
    if (!user) return;
    if (sub.viewer_has_liked) {
      await supabase.from('likes').delete().eq('user_id', user.id).eq('submission_id', sub.id);
    } else {
      await supabase.from('likes').insert({ user_id: user.id, submission_id: sub.id });
    }
    await loadData();
  };

  const handleToggleBookmark = async (sub: CommunitySubmission) => {
    if (!user) return;
    if (sub.viewer_has_bookmarked) {
      await supabase.from('bookmarks').delete().eq('user_id', user.id).eq('submission_id', sub.id);
    } else {
      await supabase.from('bookmarks').insert({ user_id: user.id, submission_id: sub.id });
    }
    await loadData();
  };

  const handleCreateSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !canPost) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (title.trim().length < 3) {
      setErrorMsg('Title must be at least 3 characters.');
      return;
    }

    setSubmitting(true);
    let thumbnailPath: string | null = null;

    if (thumbFile) {
      const safeName = thumbFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${user.id}/${Date.now()}_${safeName}`;
      const { error: upErr } = await supabase.storage
        .from('community-thumbnails')
        .upload(path, thumbFile, { upsert: true });
      if (upErr) {
        setSubmitting(false);
        setErrorMsg(upErr.message);
        return;
      }
      thumbnailPath = path;
    }

    const tags = tagsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5);

    const { error } = await supabase.from('community_submissions').insert({
      user_id: user.id,
      title: title.trim(),
      summary: summary.trim(),
      project_link: projectLink.trim() || null,
      thumbnail_path: thumbnailPath,
      tags,
    });

    setSubmitting(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setTitle('');
    setSummary('');
    setProjectLink('');
    setTagsRaw('');
    setThumbFile(null);
    setShowForm(false);
    setSuccessMsg(t.community.statuses.pending);
    await loadData();
    setTab('mine');
  };

  const displayedList =
    tab === 'explore'
      ? feed
      : tab === 'saved'
        ? feed.filter((item) => item.viewer_has_bookmarked)
        : mine;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white sm:text-3xl">
            {t.community.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.community.subtitle}</p>
        </div>

        {user ? (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="btn-primary text-xs"
          >
            <PlusCircle className="h-4 w-4" />
            {t.community.submitTitle}
          </button>
        ) : (
          <Link to="/register" className="btn-primary text-xs">
            {t.nav.register}
          </Link>
        )}
      </div>

      <StatusAlert variant="info">{t.community.moderationNotice}</StatusAlert>

      {user && !canPost && profile && (
        <StatusAlert variant="warning">{t.community.minorBlocked}</StatusAlert>
      )}

      {successMsg && <StatusAlert variant="success">{successMsg}</StatusAlert>}
      {errorMsg && <StatusAlert variant="error">{errorMsg}</StatusAlert>}

      {showForm && canPost && (
        <form onSubmit={(e) => void handleCreateSubmission(e)} className="card-surface space-y-4 p-6">
          <h2 className="text-lg font-bold text-navy-900 dark:text-white">{t.community.submitTitle}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.community.projectName}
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
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.community.link}
              </label>
              <input
                type="url"
                value={projectLink}
                onChange={(e) => setProjectLink(e.target.value)}
                placeholder="https://..."
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.community.summary}
            </label>
            <textarea
              rows={3}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.community.tags}
              </label>
              <input
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <ImagePlus className="h-3.5 w-3.5" />
                {t.community.thumbnail}
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setThumbFile(e.target.files?.[0] || null)}
                className="input-field text-xs"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={submitting} className="btn-primary text-xs">
              {submitting ? t.common.submitting : t.community.submitBtn}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-xs">
              {t.common.cancel}
            </button>
          </div>
        </form>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setTab('explore')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
            tab === 'explore'
              ? 'bg-brand-600 text-white'
              : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-navy-900 dark:text-slate-300'
          }`}
        >
          {t.community.tabExplore} ({feed.length})
        </button>
        {user && (
          <>
            <button
              type="button"
              onClick={() => setTab('mine')}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === 'mine'
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-navy-900 dark:text-slate-300'
              }`}
            >
              {t.community.tabMine} ({mine.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('saved')}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === 'saved'
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-navy-900 dark:text-slate-300'
              }`}
            >
              {t.community.tabSaved}
            </button>
          </>
        )}
      </div>

      {loading ? (
        <div className="flex min-h-[25vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
        </div>
      ) : displayedList.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">{t.common.noData}</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayedList.map((item) => {
            const imgUrl = getThumbnailUrl(item.thumbnail_path);
            return (
              <article key={item.id} className="card-surface flex flex-col justify-between overflow-hidden">
                <div>
                  {imgUrl ? (
                    <img src={imgUrl} alt={item.title} className="h-44 w-full object-cover" />
                  ) : (
                    <div className="flex h-32 items-center justify-center bg-gradient-to-br from-navy-900 to-brand-700 text-xs font-bold uppercase tracking-widest text-white/80">
                      Azrul AI Academy
                    </div>
                  )}

                  <div className="space-y-2.5 p-5">
                    {tab === 'mine' && (
                      <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-navy-800 dark:text-slate-200">
                        {t.community.statuses[item.status]}
                      </span>
                    )}
                    <h3 className="text-lg font-bold text-navy-900 dark:text-white">{item.title}</h3>
                    {item.author_name && (
                      <p className="text-xs font-medium text-brand-600 dark:text-brand-400">
                        {item.author_name}
                      </p>
                    )}
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.summary}
                    </p>
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-navy-800 dark:text-slate-300"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    {item.status === 'approved' && (
                      <>
                        <button
                          type="button"
                          disabled={!user}
                          onClick={() => void handleToggleLike(item)}
                          className={`inline-flex items-center gap-1 text-xs font-semibold transition ${
                            item.viewer_has_liked ? 'text-rose-600' : 'text-slate-500 hover:text-rose-600'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${item.viewer_has_liked ? 'fill-current' : ''}`} />
                          {item.like_count ?? 0}
                        </button>
                        <button
                          type="button"
                          disabled={!user}
                          onClick={() => void handleToggleBookmark(item)}
                          aria-label={t.community.bookmark}
                          className={`inline-flex items-center gap-1 text-xs font-semibold transition ${
                            item.viewer_has_bookmarked
                              ? 'text-brand-600'
                              : 'text-slate-500 hover:text-brand-600'
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${item.viewer_has_bookmarked ? 'fill-current' : ''}`}
                          />
                        </button>
                      </>
                    )}
                  </div>

                  {item.project_link && (
                    <a
                      href={item.project_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline"
                    >
                      Demo <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
