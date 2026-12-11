import React, { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { Language, ThemeMode } from '../types/database';
import { StatusAlert } from '../components/StatusAlert';

export function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);
    setMessage(null);

    if (fullName.trim().length < 2) {
      setErrorMsg(t.auth.validation.name_short);
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        preferred_language: language,
        theme_preference: theme,
      })
      .eq('id', user.id);

    setSaving(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    await refreshProfile();
    setMessage('Profile updated.');
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="card-surface p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{t.nav.profile}</h1>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
        </div>

        {errorMsg && <div className="mb-4"><StatusAlert variant="error">{errorMsg}</StatusAlert></div>}
        {message && <div className="mb-4"><StatusAlert variant="success">{message}</StatusAlert></div>}

        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.auth.fullName}
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.nav.language}
              </label>
              <select
                value={language}
                onChange={(e) => void setLanguage(e.target.value as Language, user?.id)}
                className="input-field"
              >
                <option value="ms">Bahasa Melayu (MS)</option>
                <option value="en">English (EN)</option>
                <option value="ar">العربية (AR)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Theme
              </label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as ThemeMode)}
                className="input-field"
              >
                <option value="light">{t.nav.themeLight}</option>
                <option value="dark">{t.nav.themeDark}</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? t.common.saving : t.common.save}
          </button>
        </form>
      </div>
    </div>
  );
}
