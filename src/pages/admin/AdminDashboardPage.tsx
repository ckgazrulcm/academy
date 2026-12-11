import { useCallback, useEffect, useState } from 'react';
import { Award, BookOpen, Download, FolderCheck, Shield, Users } from 'lucide-react';
import { AdminNav } from '../../components/AdminNav';
import { useLanguage } from '../../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { AuditLog } from '../../types/database';
import { buildCsvContent } from '../../lib/competency';

export function AdminDashboardPage() {
  const { t } = useLanguage();
  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    activeCourses: 0,
    pendingProjects: 0,
    pendingCommunity: 0,
    issuedCerts: 0,
  });
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);

    const [
      { count: usersCount },
      { count: coursesCount },
      { count: projCount },
      { count: commCount },
      { count: certCount },
      { data: logData },
    ] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('courses').select('*', { count: 'exact', head: true }).eq('is_published', true),
      supabase.from('projects').select('*', { count: 'exact', head: true }).eq('status', 'submitted'),
      supabase.from('community_submissions').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('certificates').select('*', { count: 'exact', head: true }).eq('status', 'valid'),
      supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(25),
    ]);

    setMetrics({
      totalUsers: usersCount || 0,
      activeCourses: coursesCount || 0,
      pendingProjects: projCount || 0,
      pendingCommunity: commCount || 0,
      issuedCerts: certCount || 0,
    });
    setLogs((logData as AuditLog[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleExportAuditCsv = () => {
    const csv = buildCsvContent(
      ['ID', 'Actor ID', 'Action', 'Target Type', 'Target ID', 'Metadata', 'Created At'],
      logs.map((l) => [
        l.id,
        l.actor_id,
        l.action,
        l.target_type,
        l.target_id,
        JSON.stringify(l.metadata),
        l.created_at,
      ])
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `azrul-ai-academy-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{t.admin.navOverview}</h1>
        <button type="button" onClick={handleExportAuditCsv} className="btn-secondary text-xs">
          <Download className="h-4 w-4" />
          {t.common.exportCsv}
        </button>
      </div>

      <AdminNav />

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
        </div>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{t.admin.metrics.totalUsers}</span>
                <Users className="h-4 w-4 text-brand-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-navy-900 dark:text-white">{metrics.totalUsers}</p>
            </div>
            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{t.admin.metrics.activeCourses}</span>
                <BookOpen className="h-4 w-4 text-brand-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-navy-900 dark:text-white">{metrics.activeCourses}</p>
            </div>
            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{t.admin.metrics.pendingProjects}</span>
                <FolderCheck className="h-4 w-4 text-amber-500" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-navy-900 dark:text-white">{metrics.pendingProjects}</p>
            </div>
            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{t.admin.metrics.pendingCommunity}</span>
                <Shield className="h-4 w-4 text-amber-500" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-navy-900 dark:text-white">{metrics.pendingCommunity}</p>
            </div>
            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{t.admin.metrics.issuedCerts}</span>
                <Award className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-navy-900 dark:text-white">{metrics.issuedCerts}</p>
            </div>
          </section>

          <section className="card-surface p-6">
            <h2 className="mb-4 text-lg font-bold text-navy-900 dark:text-white">{t.admin.auditLogs}</h2>
            {logs.length === 0 ? (
              <p className="text-sm text-slate-500">{t.common.noData}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <tr>
                      <th className="py-2.5 pe-4 text-start">Action</th>
                      <th className="py-2.5 pe-4 text-start">Target</th>
                      <th className="py-2.5 pe-4 text-start">Metadata</th>
                      <th className="py-2.5 text-start">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-2.5 pe-4 font-bold text-navy-900 dark:text-white">{log.action}</td>
                        <td className="py-2.5 pe-4 font-mono text-slate-600 dark:text-slate-300">
                          {log.target_type} {log.target_id ? `(${log.target_id.slice(0, 12)})` : ''}
                        </td>
                        <td className="py-2.5 pe-4 text-slate-500">{JSON.stringify(log.metadata)}</td>
                        <td className="py-2.5 text-slate-500">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
