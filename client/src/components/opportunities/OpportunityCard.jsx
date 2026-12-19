import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bookmark, CheckCircle2, MapPin } from 'lucide-react';
import DeadlineBadge from '../common/DeadlineBadge';
import { formatDeadlineDate } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function OpportunityCard({ opportunity }) {
  const { isUser, isAdmin, savedIds, appliedIds, toggleSave } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const isClosingSoon = opportunity.deadlineStatus === 'closing_soon';
  const isExpired = opportunity.deadlineStatus === 'expired';
  const isSaved = savedIds.includes(opportunity._id);
  const hasApplied = isUser && appliedIds.includes(opportunity._id);

  const handleBookmark = async () => {
    if (isAdmin) {
      toast.info('Bookmarks are available for regular user accounts.');
      return;
    }
    if (!isUser) {
      toast.info('Please sign in to save opportunities to your dashboard.');
      navigate('/login');
      return;
    }
    if (saving) return;
    setSaving(true);
    try {
      const res = await toggleSave(opportunity._id);
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <article
      className={`group flex h-full flex-col rounded-2xl border bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
        isClosingSoon
          ? 'border-orange-200 ring-1 ring-orange-100'
          : isExpired
            ? 'border-slate-200 bg-slate-50/70'
            : 'border-slate-200 hover:border-brand-600/50'
      }`}
    >
      {/* Top badges */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-900">
            {opportunity.category}
          </span>
          {opportunity.isDemo && (
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
              Demo
            </span>
          )}
        </div>
        <DeadlineBadge
          deadlineStatus={opportunity.deadlineStatus}
          deadlineLabel={opportunity.deadlineLabel}
          deadline={opportunity.deadline}
          compact
        />
      </div>

      {/* Title */}
      <h3 className="mt-3.5 text-base font-bold leading-snug text-brand-950 transition group-hover:text-brand-700 sm:text-[17px]">
        <Link to={`/opportunities/${opportunity.slug}`} className="focus:outline-none">
          <span className="break-words">{opportunity.title}</span>
        </Link>
      </h3>

      {/* Benefit Summary */}
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
        {opportunity.benefitSummary}
      </p>

      {/* Source / City metadata */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-500">
        <span className="inline-flex min-w-0 items-center gap-1">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="truncate">{opportunity.city || 'Not specified'}</span>
        </span>
        {opportunity.sourceName && (
          <span className="truncate max-w-[200px]" title={opportunity.sourceName}>
            {opportunity.sourceName}
          </span>
        )}
      </div>

      {/* Footer row: Deadline date + Action */}
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs sm:text-sm">
        <div className="min-w-0">
          <span className="block text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Last Date
          </span>
          <span
            className={`block truncate font-semibold ${
              isClosingSoon ? 'text-accent-700' : isExpired ? 'text-red-700' : 'text-slate-800'
            }`}
          >
            {opportunity.deadline ? formatDeadlineDate(opportunity.deadline) : 'Not specified'}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!isExpired && (
            <button
              type="button"
              disabled={saving}
              onClick={handleBookmark}
              aria-pressed={isSaved}
              aria-label={isSaved ? 'Remove from saved' : 'Save opportunity'}
              title={isSaved ? 'Saved — click to remove' : 'Save opportunity'}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                isSaved
                  ? 'border-accent-300 bg-accent-50 text-accent-700 hover:bg-accent-100'
                  : 'border-slate-200 bg-white text-slate-500 hover:border-brand-600 hover:text-brand-900'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          )}
          <Link
            to={`/opportunities/${opportunity.slug}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-brand-900 bg-white px-3 py-2 text-xs font-semibold text-brand-900 transition hover:bg-brand-50"
          >
            <span>Details</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          {!isExpired && (
            hasApplied ? (
              <Link
                to="/dashboard?tab=applications"
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Applied</span>
              </Link>
            ) : (
              <Link
                to={`/opportunities/${opportunity.slug}/apply`}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-accent-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-accent-700"
              >
                <span>Apply</span>
              </Link>
            )
          )}
        </div>
      </div>
    </article>
  );
}
