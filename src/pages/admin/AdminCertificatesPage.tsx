import { useCallback, useEffect, useState } from 'react';
import { Ban, Download, RotateCcw, Search } from 'lucide-react';
import { AdminNav } from '../../components/AdminNav';
import { useLanguage } from '../../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { Certificate } from '../../types/database';
import { buildCsvContent } from '../../lib/competency';
import { StatusAlert } from '../../components/StatusAlert';

export function AdminCertificatesPage() {
  const { t } = useLanguage();
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadCerts = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .order('issued_at', { ascending: false });
    if (error) setErrorMsg(error.message);
    else setCerts((data as Certificate[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadCerts();
  }, [loadCerts]);

  const handleRevoke = async (cert: Certificate) => {
    const reason = window.prompt('Revocation reason:', 'Administrative review');
    if (reason === null) return;
    const { error } = await supabase.rpc('admin_revoke_certificate', {
      p_certificate_id: cert.id,
      p_reason: reason,
    });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    await loadCerts();
  };

  const handleRestore = async (cert: Certificate) => {
    const { error } = await supabase.rpc('admin_restore_certificate', {
      p_certificate_id: cert.id,
    });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    await loadCerts();
  };

  const filtered = certs.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.recipient_name.toLowerCase().includes(q) ||
      c.certificate_number.toLowerCase().includes(q) ||
      c.verification_token.toLowerCase().includes(q)
    );
  });

  const handleExportCsv = () => {
    const csv = buildCsvContent(
      ['Certificate Number', 'Recipient Name', 'Level', 'Score', 'Status', 'Issued At', 'Verification Token'],
      filtered.map((c) => [
        c.certificate_number,
        c.recipient_name,
        c.competency_level,
        c.final_score,
        c.status,
        c.issued_at,
        c.verification_token,
      ])
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `azrul-ai-academy-certificates-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{t.admin.navCertificates}</h1>
        <button type="button" onClick={handleExportCsv} className="btn-secondary text-xs">
          <Download className="h-4 w-4" />
          {t.common.exportCsv}
        </button>
      </div>

      <AdminNav />

      {errorMsg && <StatusAlert variant="error">{errorMsg}</StatusAlert>}

      <div className="card-surface p-5">
        <div className="relative mb-4 max-w-md">
          <Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.common.search}
            className="input-field ps-9"
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">{t.common.loading}</p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">{t.common.noData}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 pe-4 text-start">{t.certificates.certIdLabel}</th>
                  <th className="py-2.5 pe-4 text-start">{t.auth.fullName}</th>
                  <th className="py-2.5 pe-4 text-start">{t.common.score}</th>
                  <th className="py-2.5 pe-4 text-start">{t.common.status}</th>
                  <th className="py-2.5 text-end">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((cert) => (
                  <tr key={cert.id}>
                    <td className="py-3 pe-4 font-mono font-bold text-navy-900 dark:text-white">
                      {cert.certificate_number}
                    </td>
                    <td className="py-3 pe-4 font-semibold">{cert.recipient_name}</td>
                    <td className="py-3 pe-4">
                      {cert.final_score}% ({cert.competency_level})
                    </td>
                    <td className="py-3 pe-4">
                      <span
                        className={`rounded px-2 py-0.5 font-bold ${
                          cert.status === 'valid'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {cert.status}
                      </span>
                    </td>
                    <td className="py-3 text-end">
                      {cert.status === 'valid' ? (
                        <button
                          type="button"
                          onClick={() => void handleRevoke(cert)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          {t.admin.revokeCert}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleRestore(cert)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900 dark:text-emerald-300"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          {t.admin.restoreCert}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
