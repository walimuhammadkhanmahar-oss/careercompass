import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import Pagination from '../../components/common/Pagination';
import { formatDateTime } from '../../utils/format';

export default function AdminAuditLogsPage() {
  const { clearAuth } = useAuth();
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAuditLogs({ page, limit: 25 });
      setLogs(res.data || []);
      setPagination(res.pagination || { page, limit: 25, total: 0, totalPages: 1 });
    } catch (err) {
      if (err.status === 401) {
        clearAuth();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, clearAuth, navigate]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-900 text-white">
          <History className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-brand-950 sm:text-3xl">Audit Logs</h1>
          <p className="text-sm text-slate-600">
            Traceable history of administrator sign-ins, creates, updates, publishes, unpublishes, and removals.
          </p>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading audit history…" cards={0} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadLogs} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Timestamp</th>
                  <th className="px-4 py-3.5">Action</th>
                  <th className="px-4 py-3.5">Record / Details</th>
                  <th className="px-5 py-3.5">Administrator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-xs font-bold ${
                          log.action === 'LOGIN_FAILED' || log.action === 'DELETE'
                            ? 'bg-red-50 text-red-700'
                            : log.action === 'PUBLISH'
                              ? 'bg-emerald-50 text-emerald-800'
                              : log.action === 'UNPUBLISH' || log.action === 'ARCHIVE'
                                ? 'bg-orange-50 text-accent-700'
                                : 'bg-brand-50 text-brand-900'
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {log.opportunityTitle && (
                        <p className="font-semibold text-slate-900">{log.opportunityTitle}</p>
                      )}
                      <p className="text-xs text-slate-600">{log.details}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                      {log.administratorEmail || 'System'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-5 pb-5">
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
