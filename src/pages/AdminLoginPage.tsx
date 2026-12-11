import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { StatusAlert } from '../components/StatusAlert';

export function AdminLoginPage() {
  const { t } = useLanguage();
  const { refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isSupabaseConfigured) {
      setErrorMsg(t.common.configWarningBody);
      return;
    }

    if (!username.trim() || password.length < 8) {
      setErrorMsg(t.auth.validation.password_short);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.functions.invoke('admin-login', {
      body: { username: username.trim().toLowerCase(), password },
    });

    if (error || !data?.session) {
      setLoading(false);
      setErrorMsg(error?.message || data?.error || 'Authentication failed');
      return;
    }

    const { error: sessionErr } = await supabase.auth.setSession({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    });

    if (sessionErr) {
      setLoading(false);
      setErrorMsg(sessionErr.message);
      return;
    }

    await refreshProfile();
    setLoading(false);
    navigate('/admin');
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <div className="card-surface border-t-4 border-t-navy-900 p-6 sm:p-8 dark:border-t-brand-500">
        <div className="mb-6 space-y-1.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white dark:bg-brand-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{t.admin.loginTitle}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.admin.loginSubtitle}</p>
        </div>

        {errorMsg && (
          <div className="mb-4">
            <StatusAlert variant="error">{errorMsg}</StatusAlert>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor="admin-username" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.admin.username}
            </label>
            <input
              id="admin-username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="azrul"
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.admin.password}
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field pe-20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 end-2 flex items-center gap-1 px-2 text-xs font-semibold text-slate-500"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                <span>{showPassword ? t.auth.hidePassword : t.auth.showPassword}</span>
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full bg-navy-900 hover:bg-navy-800 dark:bg-brand-600">
            {loading ? t.common.loading : t.admin.signInBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
