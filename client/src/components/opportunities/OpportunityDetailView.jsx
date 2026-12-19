import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Globe,
  Info,
  MapPin,
  Send,
  ShieldAlert,
} from 'lucide-react';
import DeadlineBadge from '../common/DeadlineBadge';
import { extractDomain, formatDateTime, formatDeadlineDate, isSafeHttpUrl } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

/**
 * Shared detail presentation used on BOTH the public detail page and Admin Preview mode.
 */
export default function OpportunityDetailView({ opportunity, isPreview = false }) {
  const { isUser, isAdmin, savedIds, appliedIds, toggleSave } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const safeAppUrl = isSafeHttpUrl(opportunity.applicationUrl) ? opportunity.applicationUrl : '';
  const safeSourceUrl = isSafeHttpUrl(opportunity.sourceUrl) ? opportunity.sourceUrl : '';
  const isExpired = opportunity.deadlineStatus === 'expired';
  const isSaved = opportunity._id ? savedIds.includes(opportunity._id) : false;
  const hasApplied = isUser && opportunity._id ? appliedIds.includes(opportunity._id) : false;

  const handleSave = async () => {
    if (isPreview || !opportunity._id) return;
    if (isAdmin) {
      toast.info('Bookmarks are available for regular user accounts.');
      return;
    }
    if (!isUser) {
      toast.info('Please sign in to save opportunities.');
      navigate('/login');
      return;
    }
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

  const details = opportunity.categoryDetails || {};
  const detailRows = [
    details.employer && { label: 'Employer', value: details.employer },
    details.jobType && { label: 'Job Type', value: details.jobType },
    details.department && { label: 'Issuing Department', value: details.department },
    details.purpose && { label: 'Form Purpose', value: details.purpose },
    details.institution && { label: 'Institution', value: details.institution },
    details.levelOfStudy && { label: 'Level of Study', value: details.levelOfStudy },
    details.fundingSummary && { label: 'Funding Summary', value: details.fundingSummary },
    details.programme && { label: 'Programme', value: details.programme },
    details.intake && { label: 'Intake', value: details.intake },
    details.subtype && { label: 'Opportunity Type', value: details.subtype },
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      {isPreview && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
          Preview Mode — Review every field, deadline, and official link carefully before publishing.
        </div>
      )}

      {opportunity.isDemo && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            <strong>Demonstration Sample:</strong> This record contains fictional sample information provided for
            testing and academic evaluation. It is not a live vacancy or official notice.
          </span>
        </div>
      )}

      {isExpired && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="font-bold">Applications Closed (Expired)</p>
            <p className="mt-0.5 text-red-800">
              The listed deadline ({formatDeadlineDate(opportunity.deadline)}) has passed. Check the official source
              link to confirm whether an extension or new cycle has been announced.
            </p>
          </div>
        </div>
      )}

      {/* Main Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center rounded-full bg-brand-900 px-3 py-1 text-xs font-bold text-white">
            {opportunity.category}
          </span>
          <DeadlineBadge
            deadlineStatus={opportunity.deadlineStatus}
            deadlineLabel={opportunity.deadlineLabel}
            deadline={opportunity.deadline}
            showDate
          />
        </div>

        <h1 className="mt-4 break-words text-2xl font-extrabold leading-tight text-brand-950 sm:text-3xl">
          {opportunity.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-accent-600" aria-hidden="true" />
            {opportunity.city || 'Not specified'}
            {opportunity.coverage && opportunity.coverage !== opportunity.city ? ` (${opportunity.coverage})` : ''}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-brand-700" aria-hidden="true" />
            {opportunity.sourceName || 'Source not provided'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-brand-700" aria-hidden="true" />
            {opportunity.deadline ? formatDeadlineDate(opportunity.deadline) : 'Deadline not specified'}
          </span>
        </div>

        {/* Highlighted Benefit Summary */}
        <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/70 p-5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-brand-800">
            Key Benefits &amp; Value
          </h2>
          <p className="mt-1.5 text-base font-medium leading-relaxed text-brand-950">
            {opportunity.benefitSummary}
          </p>
        </div>

        {/* Primary CTA */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {!isPreview && opportunity.slug && !isExpired && (
            hasApplied ? (
              <Link
                to="/dashboard?tab=applications"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 sm:text-base"
              >
                <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                <span>Already Applied — View Status</span>
              </Link>
            ) : (
              <Link
                to={`/opportunities/${opportunity.slug}/apply`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-accent-700 sm:text-base"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Apply Now</span>
              </Link>
            )
          )}

          {safeAppUrl ? (
            <a
              href={safeAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold shadow-xs transition sm:text-base ${
                isExpired
                  ? 'bg-slate-600 text-white hover:bg-slate-700'
                  : 'border border-brand-900 bg-white text-brand-900 hover:bg-brand-50'
              }`}
            >
              <span>{isExpired ? 'Visit Official Link (Expired)' : 'Visit Official Website'}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-medium text-slate-600">
              Official external link not provided.
            </div>
          )}

          {safeSourceUrl && safeSourceUrl !== safeAppUrl && (
            <a
              href={safeSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-900 bg-white px-5 py-3.5 text-sm font-semibold text-brand-900 transition hover:bg-brand-50"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>View Official Notice</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}

          {!isPreview && opportunity._id && !isExpired && (
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              aria-pressed={isSaved}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-semibold transition ${
                isSaved
                  ? 'border-accent-300 bg-accent-50 text-accent-700 hover:bg-accent-100'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-brand-700 hover:text-brand-900'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isSaved ? 'Saved' : 'Save Opportunity'}</span>
            </button>
          )}
        </div>

        {safeAppUrl && (
          <p className="mt-3 flex items-start gap-1.5 text-xs text-slate-500">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-600" aria-hidden="true" />
            <span>
              You are leaving CareerCompass to visit an external website (
              <strong className="text-slate-700">{extractDomain(safeAppUrl)}</strong>). Please confirm all terms,
              eligibility, and deadlines directly on the official source.
            </span>
          </p>
        )}
      </div>

      {/* Content Sections */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Full Description */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-brand-950">Description &amp; Overview</h2>
            {opportunity.description ? (
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                {opportunity.description}
              </div>
            ) : (
              <p className="mt-3 text-sm italic text-slate-500">Additional description not provided by source.</p>
            )}
          </section>

          {/* Eligibility */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-brand-950">Eligibility &amp; Requirements</h2>
            {opportunity.eligibility ? (
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                {opportunity.eligibility}
              </div>
            ) : (
              <p className="mt-3 text-sm italic text-slate-500">
                Eligibility criteria not provided. Please review the official notice before applying.
              </p>
            )}
          </section>

          {/* Application Steps */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-brand-950">Simple Application Steps</h2>
            {opportunity.applicationSteps && opportunity.applicationSteps.length > 0 ? (
              <ol className="mt-4 space-y-3">
                {opportunity.applicationSteps.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-900 text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="pt-0.5 text-sm leading-relaxed text-slate-700 sm:text-[15px]">{step}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm italic text-slate-500">
                Step-by-step guidance not provided. Open the official application link to view instructions.
              </p>
            )}
            <p className="mt-5 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
              <span>
                Following these steps helps you reach the official portal, but does not guarantee selection,
                admission, or approval.
              </span>
            </p>
          </section>
        </div>

        {/* Sidebar Metadata */}
        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-brand-950">Quick Summary</h2>
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              <div className="py-2.5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Category</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{opportunity.category}</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Location / Coverage</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {opportunity.coverage || opportunity.city || 'Not specified'}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Application Deadline</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {opportunity.deadline ? formatDeadlineDate(opportunity.deadline) : 'Deadline not specified'}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Source Organization</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {opportunity.sourceName || 'Not provided'}
                </dd>
              </div>
              {detailRows.map((row) => (
                <div key={row.label} className="py-2.5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{row.label}</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">{row.value}</dd>
                </div>
              ))}
              {opportunity.publishedAt && (
                <div className="py-2.5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Published</dt>
                  <dd className="mt-0.5 text-slate-700">{formatDateTime(opportunity.publishedAt)}</dd>
                </div>
              )}
              {opportunity.updatedAt && (
                <div className="py-2.5">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Last Updated</dt>
                  <dd className="mt-0.5 text-slate-700">{formatDateTime(opportunity.updatedAt)}</dd>
                </div>
              )}
            </dl>

            {opportunity.tags && opportunity.tags.length > 0 && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Tags</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {opportunity.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-brand-100 bg-brand-50/70 p-5 text-xs leading-relaxed text-brand-950">
            <h3 className="font-bold text-brand-900">Information Accuracy Disclaimer</h3>
            <p className="mt-1.5 text-slate-700">
              CareerCompass summarizes publicly available opportunity information for discovery. External
              organizations may modify deadlines, fees, or criteria without notice. Always rely on the official
              source notice.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
