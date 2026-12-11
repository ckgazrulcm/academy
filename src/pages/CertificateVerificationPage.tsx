import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { BadgeCheck, Ban, Search, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Language } from '../types/database';
import { StatusAlert } from '../components/StatusAlert';

interface VerificationPayload {
  found: boolean;
  status?: 'valid' | 'revoked';
  certificate_number?: string;
  recipient_name?: string;
  course_code?: string;
  course_titles?: Partial<Record<Language, string>>;
  competency_level?: string;
  final_score?: number;
  learning_hours?: number;
  issued_at?: string;
  revoked_at?: string | null;
  issuer_name?: string;
  accreditation_notice?: string;
}

export function CertificateVerificationPage() {
  const { token: paramToken } = useParams();
  const { t, language } = useLanguage();

  const [inputToken, setInputToken] = useState(paramToken || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationPayload | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const verify = useCallback(async (tokenToCheck: string) => {
    const trimmed = tokenToCheck.trim();
    if (!trimmed || !isSupabaseConfigured) return;

    setLoading(true);
    setErrorMsg(null);
    const { data, error } = await supabase.rpc('verify_certificate', { p_token: trimmed });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setResult(data as VerificationPayload);
  }, []);

  useEffect(() => {
    if (paramToken) {
      setInputToken(paramToken);
      void verify(paramToken);
    }
  }, [paramToken, verify]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void verify(inputToken);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <div className="card-surface p-6 sm:p-8">
        <div className="mb-6 space-y-1.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            {t.certificates.verifyTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.certificates.verifySubtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              required
              value={inputToken}
              onChange={(e) => setInputToken(e.target.value)}
              placeholder={t.certificates.verifyInputPlaceholder}
              className="input-field ps-9"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary shrink-0">
            {loading ? t.common.loading : t.certificates.verifyButton}
          </button>
        </form>

        {errorMsg && <div className="mt-4"><StatusAlert variant="error">{errorMsg}</StatusAlert></div>}

        {result && !result.found && (
          <div className="mt-6">
            <StatusAlert variant="warning">{t.certificates.statusNotFound}</StatusAlert>
          </div>
        )}

        {result && result.found && (
          <div className="mt-6 space-y-5 rounded-2xl border border-slate-200 p-6 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                {result.status === 'valid' ? (
                  <BadgeCheck className="h-6 w-6 text-emerald-600" />
                ) : (
                  <Ban className="h-6 w-6 text-rose-600" />
                )}
                <span
                  className={`rounded-lg px-3 py-1 text-xs font-extrabold ${
                    result.status === 'valid'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                  }`}
                >
                  {result.status === 'valid' ? t.certificates.statusValid : t.certificates.statusRevoked}
                </span>
              </div>
              <span className="font-mono text-xs text-slate-500">{result.certificate_number}</span>
            </div>

            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">{t.certificates.awardedTo}</dt>
                <dd className="font-bold text-navy-900 dark:text-white">{result.recipient_name}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.certificates.courseCodeLabel}</dt>
                <dd className="font-bold text-navy-900 dark:text-white">
                  {result.course_code} —{' '}
                  {result.course_titles?.[language] || result.course_titles?.en || result.course_titles?.ms}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.certificates.levelLabel}</dt>
                <dd className="font-semibold text-navy-900 dark:text-white">{result.competency_level}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.certificates.scoreLabel}</dt>
                <dd className="font-semibold text-navy-900 dark:text-white">{result.final_score}%</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.certificates.hoursLabel}</dt>
                <dd className="font-semibold text-navy-900 dark:text-white">
                  {result.learning_hours} {t.common.hours}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.certificates.issuedDateLabel}</dt>
                <dd className="font-semibold text-navy-900 dark:text-white">
                  {result.issued_at ? new Date(result.issued_at).toLocaleDateString() : '-'}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">{t.certificates.issuerLabel}</dt>
                <dd className="font-semibold text-navy-900 dark:text-white">{result.issuer_name}</dd>
              </div>
            </dl>

            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-navy-950 dark:text-slate-400">
              {t.certificates.disclaimer}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
