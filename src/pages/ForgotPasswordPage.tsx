import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { StatusAlert } from '../components/StatusAlert';

export function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isSupabaseConfigured) {
      setErrorMsg(t.common.configWarningBody);
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setSuccessMsg(t.auth.resetSentNotice);
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="card-surface p-6 sm:p-8">
        <div className="mb-6 space-y-1.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{t.auth.forgotTitle}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.auth.forgotSubtitle}</p>
        </div>

        {errorMsg && <div className="mb-4"><StatusAlert variant="error">{errorMsg}</StatusAlert></div>}
        {successMsg && <div className="mb-4"><StatusAlert variant="success">{successMsg}</StatusAlert></div>}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.auth.email}
            </label>
            <input
              id="forgot-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className="input-field"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? t.common.submitting : t.auth.sendResetButton}
          </button>
        </form>

        <p className="mt-5 text-center text-xs">
          <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
            {t.common.back} — {t.nav.login}
          </Link>
        </p>
      </div>
    </div>
  );
}
