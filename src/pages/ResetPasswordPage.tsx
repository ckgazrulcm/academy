import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { StatusAlert } from '../components/StatusAlert';

export function ResetPasswordPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (password.length < 8) {
      setErrorMsg(t.auth.validation.password_short);
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSuccessMsg(t.auth.passwordUpdatedNotice);
    setTimeout(() => navigate('/login'), 1500);
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="card-surface p-6 sm:p-8">
        <div className="mb-6 space-y-1.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            <LockKeyhole className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{t.auth.resetTitle}</h1>
        </div>

        {errorMsg && <div className="mb-4"><StatusAlert variant="error">{errorMsg}</StatusAlert></div>}
        {successMsg && <div className="mb-4"><StatusAlert variant="success">{successMsg}</StatusAlert></div>}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor="reset-password" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.auth.password} ({t.auth.passwordHint})
            </label>
            <div className="relative">
              <input
                id="reset-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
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

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? t.common.saving : t.auth.updatePasswordButton}
          </button>
        </form>
      </div>
    </div>
  );
}
