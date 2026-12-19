import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Archive,
  CheckCircle2,
  Edit3,
  ExternalLink,
  EyeOff,
  FilePlus2,
  Search,
  Trash2,
} from 'lucide-react';
import { api } from '../../services/api';
import { CATEGORIES, STATUS_OPTIONS } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/common/StatusBadge';
import DeadlineBadge from '../../components/common/DeadlineBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Pagination from '../../components/common/Pagination';
import ConfirmModal from '../../components/common/ConfirmModal';
import { formatDeadlineDate } from '../../utils/format';

export default function AdminOpportunitiesPage() {
  const { clearAuth } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const status = searchParams.get('status') || '';
  const category = searchParams.get('category') || '';
  const deadlineState = searchParams.get('deadlineState') || '';
  const q = searchParams.get('q') || '';
  const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);

  const [queryInput, setQueryInput] = useState(q);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  useEffect(() => {
    setQueryInput(q);
  }, [q]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (!v) next.delete(k);
      else next.set(k, String(v));
    }
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next);
  };

  const loadList = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAdminOpportunities({
        status,
        category,
        deadlineState,
        q,
        page,
        limit: 15,
        sort: 'latest',
      });
      setItems(res.data || []);
      setPagination(res.pagination || { page, limit: 15, total: 0, totalPages: 1 });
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
  }, [status, category, deadlineState, q, page, clearAuth, navigate]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const handleStatusChange = async (item, nextStatus) => {
    setBusyId(item._id);
    try {
      const res = await api.updateOpportunityStatus(item._id, nextStatus);
      toast.success(res.message || 'Status updated.');
      await loadList();
    } catch (err) {
      if (err.status === 401) {
        clearAuth();
        navigate('/admin/login', { replace: true });
        return;
      }
      toast.error(err.message);
    } finally {
      setBusyId(null);
      setConfirmState(null);
    }
  };

  const handleDelete = async (item, permanent) => {
    setBusyId(item._id);
    try {
      const res = await api.deleteOpportunity(item._id, permanent);
      toast.success(res.message || 'Record updated.');
      await loadList();
    } catch (err) {
      if (err.status === 401) {
        clearAuth();
        navigate('/admin/login', { replace: true });
        return;
      }
      toast.error(err.message);
    } finally {
      setBusyId(null);
      setConfirmState(null);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ q: queryInput.trim() });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-950 sm:text-3xl">Manage Opportunities</h1>
          <p className="mt-1 text-sm text-slate-600">
            Search, review, publish, unpublish, edit, or archive listings across the catalogue.
          </p>
        </div>
        <Link
          to="/admin/opportunities/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-accent-700"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          Add Opportunity
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        {/* Status Tabs */}
        <div className="mb-4 flex flex-wrap gap-1.5 border-b border-slate-100 pb-4">
          <button
            type="button"
            onClick={() => updateParams({ status: '' })}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              !status ? 'bg-brand-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Statuses
          </button>
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateParams({ status: opt.value })}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                status === opt.value
                  ? 'bg-brand-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 md:col-span-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search title, source, city…"
                aria-label="Search admin listings"
                className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-brand-700 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-brand-900 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
            >
              Search
            </button>
          </form>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => updateParams({ category: e.target.value })}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-700 focus:outline-none"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by deadline state"
            value={deadlineState}
            onChange={(e) => updateParams({ deadlineState: e.target.value })}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-700 focus:outline-none"
          >
            <option value="">All Deadlines</option>
            <option value="closing_soon">Closing Soon</option>
            <option value="upcoming">Upcoming</option>
            <option value="expired">Expired</option>
            <option value="not_specified">Not Specified</option>
          </select>
        </div>
      </div>

      {/* Table / List */}
      {loading ? (
        <LoadingState cards={0} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadList} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No records match this filter"
          description="Try resetting your status, category, or search filters, or create a new opportunity."
          actionLabel="Clear Filters"
          onAction={() => {
            setQueryInput('');
            setSearchParams(new URLSearchParams());
          }}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Opportunity</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => {
                  const isBusy = busyId === item._id;
                  return (
                    <tr key={item._id} className="transition hover:bg-slate-50/80">
                      <td className="max-w-xs px-5 py-4">
                        <div className="flex items-start gap-2">
                          <div className="min-w-0">
                            <Link
                              to={`/admin/opportunities/${item._id}/edit`}
                              className="block truncate font-bold text-brand-950 hover:text-accent-700"
                              title={item.title}
                            >
                              {item.title}
                            </Link>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {item.city || 'Not specified'}
                              {item.sourceName ? ` · ${item.sourceName}` : ''}
                              {item.submittedByEmail ? ` · Submitted by ${item.submittedByEmail}` : ''}
                              {item.isDemo ? ' · Demo' : ''}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-900">
                          {item.category}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge status={item.status} />
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <span className="text-xs font-semibold text-slate-800">
                            {item.deadline ? formatDeadlineDate(item.deadline) : 'Not specified'}
                          </span>
                          <DeadlineBadge
                            deadlineStatus={item.deadlineStatus}
                            deadlineLabel={item.deadlineLabel}
                            deadline={item.deadline}
                            compact
                          />
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          {item.status === 'published' && (
                            <Link
                              to={`/opportunities/${item.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open public page"
                              aria-label={`View public page for ${item.title}`}
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-brand-600 hover:text-brand-900"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                          )}

                          <Link
                            to={`/admin/opportunities/${item._id}/edit`}
                            title="Edit listing"
                            aria-label={`Edit ${item.title}`}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-brand-600 hover:text-brand-900"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>

                          {item.status !== 'published' ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(item, 'published')}
                              title="Publish listing"
                              aria-label={`Publish ${item.title}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Publish</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                setConfirmState({
                                  title: 'Unpublish Opportunity?',
                                  message: `"${item.title}" will be removed from public search and listings. It will remain safely stored in your admin console.`,
                                  confirmLabel: 'Unpublish',
                                  variant: 'accent',
                                  onConfirm: () => handleStatusChange(item, 'unpublished'),
                                })
                              }
                              title="Unpublish listing"
                              aria-label={`Unpublish ${item.title}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-xs font-semibold text-accent-700 hover:bg-orange-100 disabled:opacity-50"
                            >
                              <EyeOff className="h-3.5 w-3.5" />
                              <span>Unpublish</span>
                            </button>
                          )}

                          {item.status !== 'archived' ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                setConfirmState({
                                  title: 'Archive Opportunity?',
                                  message: `Archive "${item.title}"? This performs a safe soft removal and hides it from visitors.`,
                                  confirmLabel: 'Archive',
                                  variant: 'danger',
                                  onConfirm: () => handleDelete(item, false),
                                })
                              }
                              title="Archive (soft remove)"
                              aria-label={`Archive ${item.title}`}
                              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                            >
                              <Archive className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                setConfirmState({
                                  title: 'Permanently Delete?',
                                  message: `Permanently delete "${item.title}" from MongoDB? This action cannot be undone.`,
                                  confirmLabel: 'Delete Permanently',
                                  variant: 'danger',
                                  onConfirm: () => handleDelete(item, true),
                                })
                              }
                              title="Delete permanently"
                              aria-label={`Permanently delete ${item.title}`}
                              className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-700 hover:bg-red-100 disabled:opacity-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-5 pb-5">
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={(nextPage) => updateParams({ page: nextPage })}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel}
        variant={confirmState?.variant}
        loading={Boolean(busyId)}
        onConfirm={confirmState?.onConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
