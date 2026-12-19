import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, CheckCircle2, Edit3, ExternalLink, FilePlus2, FileText, Send, User } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import OpportunityCard from '../../components/opportunities/OpportunityCard';
import StatusBadge from '../../components/common/StatusBadge';
import DeadlineBadge from '../../components/common/DeadlineBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { formatDateTime, formatDeadlineDate } from '../../utils/format';

const APP_STATUS_STYLES = {
  submitted: { label: 'Submitted', className: 'bg-brand-50 text-brand-900 border-brand-200' },
  under_review: { label: 'Under Review', className: 'bg-amber-50 text-amber-900 border-amber-300' },
  shortlisted: { label: 'Shortlisted', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  rejected: { label: 'Not Selected', className: 'bg-red-50 text-red-800 border-red-200' },
};

export default function UserDashboardPage() {
  const { account, savedIds } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [tab, setTab] = useState(
    ['saved', 'applications', 'submissions'].includes(initialTab) ? initialTab : 'saved'
  );
  const [saved, setSaved] = useState([]);
  const [applications, setApplications] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = searchParams.get('tab');
    if (['saved', 'applications', 'submissions'].includes(t)) {
      setTab(t);
    }
  }, [searchParams]);

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setSearchParams(nextTab === 'saved' ? {} : { tab: nextTab });
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [savedRes, appsRes, subRes] = await Promise.all([
        api.getSavedOpportunities(),
        api.getMyApplications(),
        api.getMySubmissions(),
      ]);
      setSaved(savedRes.data || []);
      setApplications(appsRes.data || []);
      setSubmissions(subRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const visibleSaved = saved.filter((item) => savedIds.includes(item._id));

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-brand-900 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-500 text-white shadow-md">
              <User className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold sm:text-3xl">Welcome, {account?.name}</h1>
              <p className="text-sm text-blue-200">{account?.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/search"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-400/40 bg-brand-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Browse &amp; Apply</span>
            </Link>
            <Link
              to="/submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-accent-600"
            >
              <FilePlus2 className="h-4.5 w-4.5" aria-hidden="true" />
              <span>Submit New Opportunity</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Quick Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">My Applications</p>
            <p className="mt-1.5 text-3xl font-extrabold text-accent-600">{applications.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Saved Opportunities</p>
            <p className="mt-1.5 text-3xl font-extrabold text-brand-950">{visibleSaved.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">My Submissions</p>
            <p className="mt-1.5 text-3xl font-extrabold text-brand-950">{submissions.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => switchTab('saved')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'saved'
                ? 'bg-brand-900 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span>Saved Opportunities ({visibleSaved.length})</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('applications')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'applications'
                ? 'bg-brand-900 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>My Applications ({applications.length})</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('submissions')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'submissions'
                ? 'bg-brand-900 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>My Submissions ({submissions.length})</span>
          </button>
        </div>

        {loading ? (
          <LoadingState message="Loading your dashboard…" cards={3} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : tab === 'saved' ? (
          visibleSaved.length === 0 ? (
            <EmptyState
              title="No saved opportunities yet"
              description="Click the bookmark icon on any job, form, scholarship, or admission to keep track of it here."
              secondaryAction={
                <Link
                  to="/search"
                  className="rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-700"
                >
                  Explore Opportunities
                </Link>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleSaved.map((item) => (
                <OpportunityCard key={item._id} opportunity={item} />
              ))}
            </div>
          )
        ) : tab === 'applications' ? (
          applications.length === 0 ? (
            <EmptyState
              title="No applications submitted yet"
              description="Find an opportunity and click Apply to submit your application and track its status here."
              secondaryAction={
                <Link
                  to="/search"
                  className="rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-700"
                >
                  Browse Opportunities
                </Link>
              }
            />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Reference ID</th>
                      <th className="px-4 py-3.5">Opportunity</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Applied On</th>
                      <th className="px-5 py-3.5">Reviewer Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {applications.map((app) => {
                      const st = APP_STATUS_STYLES[app.status] || APP_STATUS_STYLES.submitted;
                      return (
                        <tr key={app._id} className="hover:bg-slate-50/70">
                          <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-bold text-brand-900">
                            {app.referenceId}
                          </td>
                          <td className="max-w-xs px-4 py-4">
                            {app.opportunity ? (
                              <Link
                                to={`/opportunities/${app.opportunity.slug}`}
                                className="block truncate font-bold text-brand-950 hover:text-accent-600"
                              >
                                {app.opportunity.title}
                              </Link>
                            ) : (
                              <span className="text-slate-500">Listing removed</span>
                            )}
                            <p className="text-xs text-slate-500">
                              {app.opportunity?.category}
                              {app.opportunity?.city ? ` · ${app.opportunity.city}` : ''}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.className}`}
                            >
                              {st.label}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                            {formatDateTime(app.createdAt)}
                          </td>
                          <td className="max-w-xs px-5 py-4 text-xs text-slate-600">
                            {app.reviewerNote || <span className="italic text-slate-400">Pending review</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )
        ) : submissions.length === 0 ? (
          <EmptyState
            title="You haven't submitted any opportunities yet"
            description="Found a real job, scholarship, form, or admission notice? Submit it here and our admin team will review and publish it."
            secondaryAction={
              <Link
                to="/submit"
                className="rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-700"
              >
                Submit Opportunity
              </Link>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Title</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Deadline</th>
                    <th className="px-4 py-3.5">Updated</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {submissions.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/70">
                      <td className="max-w-xs px-5 py-4">
                        <p className="truncate font-bold text-brand-950">{item.title}</p>
                        <p className="truncate text-xs text-slate-500">{item.city || 'Not specified'}</p>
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
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                        {formatDateTime(item.updatedAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {item.status === 'published' ? (
                            <Link
                              to={`/opportunities/${item.slug}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-brand-900 px-2.5 py-1.5 text-xs font-semibold text-brand-900 hover:bg-brand-50"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              View Live
                            </Link>
                          ) : (
                            <Link
                              to={`/submit/${item._id}/edit`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-700 hover:text-brand-900"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Edit
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
