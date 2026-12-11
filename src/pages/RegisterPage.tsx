import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { validateRegistrationInput } from '../lib/competency';
import { StatusAlert } from '../components/StatusAlert';

export function RegisterPage() {
  const { t, language } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [ageEligible, setAgeEligible] = useState(false);
  const [isMinor, setIsMinor] = useState(false);
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const validation = validateRegistrationInput({
      fullName,
      email,
      password,
      ageEligible,
      isMinor,
      guardianConsent,
      acceptedTerms,
    });

    if (!validation.valid) {
      const firstKey = validation.errors[0] as keyof typeof t.auth.validation;
      setErrorMsg(t.auth.validation[firstKey]);
      return;
    }

    if (!isSupabaseConfigured) {
      setErrorMsg(t.common.configWarningBody);
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          full_name: fullName.trim(),
          preferred_language: language,
          is_minor: isMinor,
          age_eligibility_confirmed: ageEligible,
          guardian_consent_confirmed: isMinor ? guardianConsent : true,
        },
      },
    });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSuccessMsg(t.auth.verifyEmailNotice);
  };

  return (
    <div className="mx-auto max-w-md py-4">
      <div className="card-surface p-6 sm:p-8">
        <div className="mb-6 space-y-1.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            <UserPlus className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{t.auth.registerTitle}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.auth.registerSubtitle}</p>
        </div>

        {errorMsg && (
          <div className="mb-4">
            <StatusAlert variant="error">{errorMsg}</StatusAlert>
          </div>
        )}
        {successMsg && (
          <div className="mb-4">
            <StatusAlert variant="success">{successMsg}</StatusAlert>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.auth.fullName}
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t.auth.fullNamePlaceholder}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.auth.email}
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.auth.password} ({t.auth.passwordHint})
            </label>
            <div className="relative">
              <input
                id="reg-password"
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
                className="absolute inset-y-0 end-2 flex items-center gap-1 px-2 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                <span>{showPassword ? t.auth.hidePassword : t.auth.showPassword}</span>
              </button>
            </div>
          </div>

          {/* Age eligibility, minor & guardian consent, terms */}
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-navy-950/60">
            <label className="flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={ageEligible}
                onChange={(e) => setAgeEligible(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span className="text-slate-700 dark:text-slate-300">{t.auth.ageConfirm}</span>
            </label>

            <label className="flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={isMinor}
                onChange={(e) => setIsMinor(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span className="font-medium text-slate-700 dark:text-slate-300">{t.auth.isMinorLabel}</span>
            </label>

            {isMinor && (
              <label className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-2.5 dark:border-amber-900/50 dark:bg-amber-950/30">
                <input
                  type="checkbox"
                  checked={guardianConsent}
                  onChange={(e) => setGuardianConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-amber-400 text-brand-600 focus:ring-brand-500"
                />
                <span className="text-amber-900 dark:text-amber-200">{t.auth.guardianConfirm}</span>
              </label>
            )}

            <label className="flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span className="text-slate-700 dark:text-slate-300">
                {t.auth.termsConfirm}{' '}
                <Link to="/privacy" className="font-semibold text-brand-600 underline">
                  {t.nav.privacy}
                </Link>{' '}
                &{' '}
                <Link to="/terms" className="font-semibold text-brand-600 underline">
                  {t.nav.terms}
                </Link>
              </span>
            </label>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? t.common.submitting : t.auth.registerButton}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600 dark:text-slate-400">
          {t.auth.alreadyHaveAccount}{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
            {t.nav.login}
          </Link>
        </p>
      </div>
    </div>
  );
}
