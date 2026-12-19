import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Clock,
  Edit3,
  FilePlus2,
  FileText,
  History,
  Layers,
  ListChecks,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DeadlineBadge from '../../components/common/DeadlineBadge';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { formatDateTime, formatDeadlineDate } from '../../utils/format';

export default function AdminDashboardPage() {
  const { clearAuth } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAdminStats();
      setStats(res.data);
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
  }, [clearAuth, navigate]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return <LoadingState message="Loading dashboard summary…" cards={3} />;
  }

  if (error || !stats) {
    return <ErrorState message={error || 'Unable to load dashboard.'} onRetry={loadStats} />;
  }

  const { totals, byCategory, closingSoonItems, recentItems, recentLogs, closingSoonDays } = stats;
  const maxCategoryCount = Math.max(1, ...byCategory.map((c) => c.count));

  const metricCards = [
    {
      label: 'Total Records',
      value: totals.total,
      icon: Layers,
      tone: 'bg-brand-50 text-brand-900',
      link: '/admin/opportunities',
    },
    {
      label: 'Published',
      value: totals.published,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-800',
      link: '/admin/opportunities?status=published',
    },
    {
      label: 'Drafts & Review',
      value: totals.draft + totals.review,
      icon: FileText,
      tone: 'bg-amber-50 text-amber-900',
      link: '/admin/opportunities?status=draft',
    },
    {
      label: `Closing Soon (≤${closingSoonDays}d)`,
      value: totals.closingSoon,
      icon: AlertTriangle,
      tone: 'bg-orange-50 text-accent-700',
      link: '/admin/opportunities?status=published&deadlineState=closing_soon',
    },
    {
      label: 'Expired Published',
      value: totals.expiredPublished,
      icon: Clock,
      tone: 'bg-red-50 text-red-800',
      link: '/admin/opportunities?status=published&deadlineState=expired',
    },
    {
      label: 'Unpublished / Archived',
      value: totals.unpublished + totals.archived,
      icon: Archive,
      tone: 'bg-slate-100 text-slate-700',
      link: '/admin/opportunities?status=unpublished',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-950 sm:text-3xl">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor published opportunities, approaching deadlines, drafts, and recent administrator activity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/opportunities"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-brand-900 hover:bg-slate-50"
          >
            <ListChecks className="h-4 w-4" aria-hidden="true" />
            Manage Listings
          </Link>
          <Link
            to="/admin/opportunities/new"
            className="inline-flex items-center gap-2 rounded-xl bg-accent-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-accent-700"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            Add Opportunity
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.link}
              className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-brand-600/50 hover:shadow-md"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{card.label}</p>
                <p className="mt-2 text-3xl font-extrabold text-brand-950">{card.value}</p>
              </div>
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.tone}`}>
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Middle Row: Category Breakdown + Closing Soon */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-brand-950">Listings by Category</h2>
          <p className="mt-0.5 text-xs text-slate-500">All statuses combined across the five fixed categories.</p>

          <div className="mt-5 space-y-4">
            {byCategory.map((cat) => {
              const widthPct = Math.round((cat.count / maxCategoryCount) * 100);
              return (
                <div key={cat.slug}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <Link
                      to={`/admin/opportunities?category=${encodeURIComponent(cat.name)}`}
                      className="font-semibold text-slate-800 hover:text-brand-900"
                    >
                      {cat.name}
                    </Link>
                    <span className="font-bold text-brand-900">{cat.count}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-800 to-accent-500 transition-all"
                      style={{ width: `${cat.count === 0 ? 0 : Math.max(4, widthPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-brand-950">Urgent Deadlines to Review</h2>
              <p className="mt-0.5 text-xs text-slate-500">Published items closing within {closingSoonDays} days.</p>
            </div>
            <Link
              to="/admin/opportunities?status=published&deadlineState=closing_soon"
              className="text-xs font-semibold text-accent-700 hover:underline"
            >
              View all
            </Link>
          </div>

          {closingSoonItems.length === 0 ? (
            <p className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              No published opportunities are closing in the next {closingSoonDays} days.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {closingSoonItems.map((item) => (
                <li key={item._id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      to={`/admin/opportunities/${item._id}/edit`}
                      className="block truncate text-sm font-bold text-brand-950 hover:text-accent-700"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.category} · {item.city} · Due {formatDeadlineDate(item.deadline)}
                    </p>
                  </div>
                  <DeadlineBadge
                    deadlineStatus={item.deadlineStatus}
                    deadlineLabel={item.deadlineLabel}
                    deadline={item.deadline}
                    compact
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Bottom Row: Recent Listings + Audit Logs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-950">Recently Updated Listings</h2>
            <Link to="/admin/opportunities" className="text-xs font-semibold text-brand-900 hover:underline">
              Manage all
            </Link>
          </div>

          <ul className="divide-y divide-slate-100">
            {recentItems.map((item) => (
              <li key={item._id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <StatusBadge status={item.status} />
                    <span>{item.category}</span>
                    <span>· {formatDateTime(item.updatedAt)}</span>
                  </div>
                </div>
                <Link
                  to={`/admin/opportunities/${item._id}/edit`}
                  aria-label={`Edit ${item.title}`}
                  className="shrink-0 rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-brand-700 hover:text-brand-900"
                >
                  <Edit3 className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-brand-800" aria-hidden="true" />
              <h2 className="text-lg font-bold text-brand-950">Recent Audit Activity</h2>
            </div>
            <Link to="/admin/audit-logs" className="text-xs font-semibold text-brand-900 hover:underline">
              View full log
            </Link>
          </div>

          <ul className="divide-y divide-slate-100">
            {recentLogs.map((log) => (
              <li key={log._id} className="py-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-900">
                    {log.action}
                  </span>
                  <span className="text-xs text-slate-400">{formatDateTime(log.createdAt)}</span>
                </div>
                <p className="mt-1 truncate text-xs font-medium text-slate-700">
                  {log.opportunityTitle || log.details}
                </p>
                {log.administratorEmail && (
                  <p className="mt-0.5 text-[11px] text-slate-400">by {log.administratorEmail}</p>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
