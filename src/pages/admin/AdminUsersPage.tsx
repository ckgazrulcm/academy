import { useCallback, useEffect, useState } from 'react';
import { Download, Eye, Search, UserCheck, UserX, X } from 'lucide-react';
import { AdminNav } from '../../components/AdminNav';
import { useLanguage } from '../../contexts/LanguageContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { AdminUserRow, AssessmentResult, LearningProgress } from '../../types/database';
import { buildCsvContent } from '../../lib/competency';
import { StatusAlert } from '../../components/StatusAlert';

export function AdminUsersPage() {
  const { t } = useLanguage();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<AdminUserRow | null>(null);
  const [userProgress, setUserProgress] = useState<LearningProgress[]>([]);
  const [userResults, setUserResults] = useState<AssessmentResult[]>([]);

  const loadUsers = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.rpc('admin_list_users');
    if (error) {
      setErrorMsg(error.message);
    } else {
      setUsers((data as AdminUserRow[]) || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleToggleStatus = async (row: AdminUserRow) => {
    setErrorMsg(null);
    const nextStatus = row.account_status === 'active' ? 'suspended' : 'active';
    const { error } = await supabase.rpc('admin_set_user_status', {
      p_user_id: row.id,
      p_status: nextStatus,
    });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    await loadUsers();
  };

  const handleInspectProgress = async (row: AdminUserRow) => {
    setSelectedUser(row);
    const [{ data: prog }, { data: res }] = await Promise.all([
      supabase.from('learning_progress').select('*').eq('user_id', row.id),
      supabase.from('assessment_results').select('*').eq('user_id', row.id),
    ]);
    setUserProgress((prog as LearningProgress[]) || []);
    setUserResults((res as AssessmentResult[]) || []);
  };

  const filtered = users.filter((u) => {
    if (statusFilter !== 'all' && u.account_status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const handleExportCsv = () => {
    const csv = buildCsvContent(
      ['ID', 'Full Name', 'Email', 'Role', 'Status', 'Language', 'Enrolled', 'Certificates', 'Created At'],
      filtered.map((u) => [
        u.id,
        u.full_name,
        u.email,
        u.role,
        u.account_status,
        u.preferred_language,
        u.enrolled_count,
        u.certificate_count,
        u.created_at,
      ])
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `azrul-ai-academy-users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{t.admin.navUsers}</h1>
        <button type="button" onClick={handleExportCsv} className="btn-secondary text-xs">
          <Download className="h-4 w-4" />
          {t.common.exportCsv}
        </button>
      </div>

      <AdminNav />

      {errorMsg && <StatusAlert variant="error">{errorMsg}</StatusAlert>}

      <div className="card-surface p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.common.search}
              className="input-field ps-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'suspended')}
            className="input-field sm:w-48"
          >
            <option value="all">{t.common.all}</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">{t.common.loading}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 pe-4 text-start">{t.auth.fullName}</th>
                  <th className="py-2.5 pe-4 text-start">{t.auth.email}</th>
                  <th className="py-2.5 pe-4 text-start">Role</th>
                  <th className="py-2.5 pe-4 text-start">{t.common.status}</th>
                  <th className="py-2.5 pe-4 text-start">Enrolled / Certs</th>
                  <th className="py-2.5 text-end">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pe-4 font-bold text-navy-900 dark:text-white">
                      {u.full_name}
                      {u.is_minor && (
                        <span className="ms-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                          &lt;18
                        </span>
                      )}
                    </td>
                    <td className="py-3 pe-4 text-slate-600 dark:text-slate-300">{u.email}</td>
                    <td className="py-3 pe-4 uppercase">{u.role}</td>
                    <td className="py-3 pe-4">
                      <span
                        className={`rounded-md px-2 py-0.5 font-bold ${
                          u.account_status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {u.account_status}
                      </span>
                    </td>
                    <td className="py-3 pe-4">
                      {u.enrolled_count} / {u.certificate_count}
                    </td>
                    <td className="py-3 text-end">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => void handleInspectProgress(u)}
                          className="btn-secondary px-2.5 py-1 text-[11px]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {t.admin.viewProgress}
                        </button>
                        {u.role !== 'super_admin' && (
                          <button
                            type="button"
                            onClick={() => void handleToggleStatus(u)}
                            className="btn-secondary px-2.5 py-1 text-[11px]"
                          >
                            {u.account_status === 'active' ? (
                              <>
                                <UserX className="h-3.5 w-3.5 text-rose-600" />
                                {t.admin.suspend}
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                                {t.admin.activate}
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Individual Progress Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="card-surface max-h-[85vh] w-full max-w-lg overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-navy-900 dark:text-white">{selectedUser.full_name}</h2>
                <p className="text-xs text-slate-500">{selectedUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Modules Completed</p>
                <p className="mt-1 font-bold text-navy-900 dark:text-white">
                  {userProgress.filter((p) => p.lesson_completed && p.activity_completed).length} modules
                </p>
              </div>

              {userResults.map((res) => (
                <div key={res.id} className="rounded-xl border border-slate-200 p-4 text-xs dark:border-slate-800">
                  <p className="font-bold text-navy-900 dark:text-white">
                    Weighted Competency: {res.weighted_total_score}% ({res.is_eligible ? 'Eligible' : 'In Progress'})
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-300">
                    <span>Quiz Avg: {res.module_quiz_avg}%</span>
                    <span>Final Exam: {res.final_exam_score}%</span>
                    <span>Project: {res.project_score}%</span>
                    <span>Activities: {res.activity_completion_pct}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
