import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ExternalLink, Inbox } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Pagination from '../../components/common/Pagination';
import { formatDateTime, isSafeHttpUrl } from '../../utils/format';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'rejected', label: 'Not Selected' },
];

export default function AdminApplicationsPage() {
  const { clearAuth } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [counts, setCounts] = useState({ all: 0, submitted: 0, under_review: 0, shortlisted: 0, rejected: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [notes, setNotes] = useState({});

  const loadApps = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAdminApplications({ status: statusFilter, page, limit: 20 });
      setItems(res.data || []);
      setCounts(res.counts || { all: 0, submitted: 0, under_review: 0, shortlisted: 0, rejected: 0 });
      setPagination(res.pagination || { page, limit: 20, total: 0, totalPages: 1 });
      const initialNotes = {};
      for (const app of res.data || []) {
        initialNotes[app._id] = app.reviewerNote || '';
      }
      setNotes(initialNotes);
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
  }, [statusFilter, page, clearAuth, navigate]);

  useEffect(() => {
    loadApps();
  }, [loadApps]);

  const handleUpdate = async (appId, status) => {
    setBusyId(appId);
    try {
      await api.updateAdminApplication(appId, {
        status,
        reviewerNote: notes[appId] || '',
      });
      toast.success('Application status updated.');
      await loadApps();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-900 text-white">
          <Inbox className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-brand-950 sm:text-3xl">Submitted Applications</h1>
          <p className="text-sm text-slate-600">
            Review applications submitted through CareerCompass, update statuses, and add feedback notes.
          </p>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => {
              setStatusFilter(t.value);
              setPage(1);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              statusFilter === t.value
                ? 'bg-brand-900 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.label} ({counts[t.value] ?? 0})
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState message="Loading applications…" cards={0} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadApps} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No applications found"
          description="When applicants apply to opportunities on CareerCompass, their submissions will appear here."
        />
      ) : (
        <div className="space-y-4">
          {items.map((app) => {
            const safeResume = isSafeHttpUrl(app.resumeUrl) ? app.resumeUrl : '';
            const isBusy = busyId === app._id;
            return (
              <div key={app._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-brand-50 px-2.5 py-0.5 font-mono text-xs font-bold text-brand-900">
                        {app.referenceId}
                      </span>
                      <span className="text-xs text-slate-500">{formatDateTime(app.createdAt)}</span>
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-brand-950">{app.fullName}</h2>
                      <p className="text-sm text-slate-600">
                        {app.email}
                        {app.phone ? ` · ${app.phone}` : ''}
                        {app.city ? ` · ${app.city}` : ''}
                      </p>
                    </div>

                    <p className="text-sm text-slate-700">
                      <strong>Qualification:</strong> {app.qualification}
                    </p>

                    {app.opportunity && (
                      <p className="text-sm text-slate-700">
                        <strong>Opportunity:</strong>{' '}
                        <Link
                          to={`/opportunities/${app.opportunity.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-brand-900 underline hover:text-accent-600"
                        >
                          {app.opportunity.title}
                        </Link>
                      </p>
                    )}

                    {safeResume && (
                      <a
                        href={safeResume}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-700 hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Resume / Portfolio Link</span>
                      </a>
                    )}

                    {app.coverMessage && (
                      <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                        {app.coverMessage}
                      </div>
                    )}
                  </div>

                  {/* Admin Review Controls */}
                  <div className="w-full shrink-0 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 lg:w-72">
                    <label htmlFor={`note-${app._id}`} className="block text-xs font-bold uppercase text-slate-500">
                      Reviewer Note (optional)
                    </label>
                    <input
                      id={`note-${app._id}`}
                      type="text"
                      value={notes[app._id] ?? ''}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [app._id]: e.target.value }))}
                      placeholder="Short note shown to applicant…"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-brand-700 focus:outline-none"
                    />

                    <label htmlFor={`status-${app._id}`} className="block text-xs font-bold uppercase text-slate-500">
                      Application Status
                    </label>
                    <select
                      id={`status-${app._id}`}
                      disabled={isBusy}
                      value={app.status}
                      onChange={(e) => handleUpdate(app._id, e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-brand-700 focus:outline-none"
                    >
                      <option value="submitted">Submitted</option>
                      <option value="under_review">Under Review</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="rejected">Not Selected</option>
                    </select>
                  </div>
                </div>
              </div>
            );
          })}

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
