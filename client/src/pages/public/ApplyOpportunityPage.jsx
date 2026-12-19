import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Info,
  MapPin,
  Send,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getCategorySlug, MESSAGES } from '../../constants';
import { formatDeadlineDate, isSafeHttpUrl } from '../../utils/format';
import DeadlineBadge from '../../components/common/DeadlineBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';

export default function ApplyOpportunityPage() {
  const { slug } = useParams();
  const { account, isUser, appliedIds, markApplied } = useAuth();
  const toast = useToast();

  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notFound, setNotFound] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    qualification: '',
    resumeUrl: '',
    coverMessage: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    if (isUser && account) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || account.name || '',
        email: prev.email || account.email || '',
      }));
    }
  }, [isUser, account]);

  const loadOpportunity = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    setNotFound(false);
    try {
      const res = await api.getOpportunityDetail(slug);
      setOpportunity(res.data);
    } catch (err) {
      if (err.status === 404) setNotFound(true);
      else setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadOpportunity();
    window.scrollTo({ top: 0 });
  }, [loadOpportunity]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    if (formError) setFormError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      errs.fullName = 'Enter your full name (at least 2 characters).';
    }
    if (!form.email.trim()) {
      errs.email = 'Enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (form.phone.trim() && (form.phone.trim().length < 7 || !/^[+\d\s\-()]+$/.test(form.phone.trim()))) {
      errs.phone = 'Enter a valid phone number or leave it blank.';
    }
    if (!form.qualification.trim()) {
      errs.qualification = 'Enter your highest qualification or current status.';
    }
    if (form.resumeUrl.trim() && !isSafeHttpUrl(form.resumeUrl)) {
      errs.resumeUrl = 'Enter a valid resume or portfolio URL using http:// or https://.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !opportunity) return;
    setFormError('');
    if (!validate()) {
      setFormError('Please review and fix the highlighted fields below.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.applyToOpportunity(opportunity.slug, {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        qualification: form.qualification.trim(),
        resumeUrl: form.resumeUrl.trim(),
        coverMessage: form.coverMessage.trim(),
      });
      if (isUser) markApplied(opportunity._id);
      setConfirmation(res.data);
      toast.success('Application submitted successfully!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFormError(err.message);
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <LoadingState message="Loading application form…" cards={0} />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState
          title="Opportunity Unavailable"
          message={MESSAGES.NOT_FOUND}
          action={
            <Link to="/search" className="rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-semibold text-white">
              Browse Opportunities
            </Link>
          }
        />
      </div>
    );
  }

  if (loadError || !opportunity) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState message={loadError || MESSAGES.NETWORK_ERROR} onRetry={loadOpportunity} />
      </div>
    );
  }

  const isExpired = opportunity.deadlineStatus === 'expired';
  const alreadyApplied = isUser && appliedIds.includes(opportunity._id);
  const safeAppUrl = isSafeHttpUrl(opportunity.applicationUrl) ? opportunity.applicationUrl : '';

  if (confirmation) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-brand-950 sm:text-3xl">
            Application Submitted!
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Your application for <strong className="text-brand-900">{opportunity.title}</strong> has been saved in
            CareerCompass.
          </p>

          <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-800">Tracking Reference ID</p>
            <p className="mt-1 font-mono text-2xl font-extrabold tracking-wide text-brand-950">
              {confirmation.referenceId}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Save this reference ID for your records. Confirmation email: <strong>{confirmation.email}</strong>
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {isUser ? (
              <Link
                to="/dashboard?tab=applications"
                className="rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-accent-700"
              >
                Track in My Applications
              </Link>
            ) : (
              <Link
                to="/register"
                className="rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-accent-700"
              >
                Create Account to Track Status
              </Link>
            )}
            <Link
              to={`/opportunities/${opportunity.slug}`}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-brand-900 hover:bg-slate-50"
            >
              Back to Opportunity
            </Link>
            <Link
              to="/search"
              className="rounded-xl border border-brand-900 bg-white px-5 py-2.5 text-sm font-semibold text-brand-900 hover:bg-brand-50"
            >
              Browse More Opportunities
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to={`/opportunities/${opportunity.slug}`}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-900 hover:text-accent-600"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Opportunity Details</span>
      </Link>

      {/* Opportunity Summary Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/category/${getCategorySlug(opportunity.category)}`}
            className="rounded-full bg-brand-900 px-3 py-1 text-xs font-bold text-white"
          >
            {opportunity.category}
          </Link>
          <DeadlineBadge
            deadlineStatus={opportunity.deadlineStatus}
            deadlineLabel={opportunity.deadlineLabel}
            deadline={opportunity.deadline}
            compact
          />
        </div>
        <h1 className="mt-3 text-2xl font-extrabold text-brand-950 sm:text-3xl">
          Apply for: {opportunity.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-brand-700" aria-hidden="true" />
            {opportunity.sourceName || 'Organization not specified'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-accent-600" aria-hidden="true" />
            {opportunity.city || 'Not specified'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-brand-700" aria-hidden="true" />
            {opportunity.deadline ? formatDeadlineDate(opportunity.deadline) : 'Deadline not specified'}
          </span>
        </div>
      </div>

      {/* Already Applied State */}
      {alreadyApplied && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="font-bold">You have already applied to this opportunity.</p>
              <p className="mt-0.5 text-emerald-800">
                View your tracking reference ID and current review status in your dashboard.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard?tab=applications"
            className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            View My Applications
          </Link>
        </div>
      )}

      {/* Expired State */}
      {isExpired ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-900">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            <div>
              <p className="text-base font-bold">Applications Are Closed</p>
              <p className="mt-1">
                The closing deadline ({formatDeadlineDate(opportunity.deadline)}) has already passed, so new
                applications cannot be submitted.
              </p>
              {safeAppUrl && (
                <a
                  href={safeAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800"
                >
                  <span>Check Official Notice</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {/* English Transparency Notice */}
          <div className="flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50/80 p-4 text-xs leading-relaxed text-brand-950 sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-800" aria-hidden="true" />
            <span>
              Complete this English application form to submit your request inside CareerCompass and receive a
              tracking reference ID.{' '}
              {safeAppUrl && (
                <>
                  You can also visit the{' '}
                  <a
                    href={safeAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-accent-700 underline hover:text-accent-600"
                  >
                    official external portal
                  </a>{' '}
                  to double-check original requirements.
                </>
              )}
            </span>
          </div>

          {!isUser && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 sm:text-sm">
              <span>Want to track your application status later?</span>
              <Link to="/login" className="font-bold text-brand-900 hover:text-accent-600 hover:underline">
                Sign in to your account
              </Link>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-900"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          {/* Application Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
          >
            <h2 className="text-lg font-bold text-brand-950">Applicant Information</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="app-full-name" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Full Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="app-full-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.fullName
                      ? 'border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
                  }`}
                />
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="app-email" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Email Address <span className="text-red-600">*</span>
                </label>
                <input
                  id="app-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.email
                      ? 'border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
                  }`}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="app-phone" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Phone Number <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="app-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  placeholder="+92 300 1234567"
                  aria-invalid={Boolean(fieldErrors.phone)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.phone
                      ? 'border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
                  }`}
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="app-city" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  City <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="app-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setField('city', e.target.value)}
                  placeholder="e.g., Karachi, Lahore, Islamabad"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="app-qual" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Highest Qualification / Background <span className="text-red-600">*</span>
                </label>
                <input
                  id="app-qual"
                  type="text"
                  value={form.qualification}
                  onChange={(e) => setField('qualification', e.target.value)}
                  placeholder="e.g., BS Computer Science, Intermediate (FSc), or 2 years experience"
                  aria-invalid={Boolean(fieldErrors.qualification)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.qualification
                      ? 'border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
                  }`}
                />
                {fieldErrors.qualification && (
                  <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.qualification}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="app-resume" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Resume / Portfolio Link <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="app-resume"
                  type="url"
                  value={form.resumeUrl}
                  onChange={(e) => setField('resumeUrl', e.target.value)}
                  placeholder="https://drive.google.com/... or https://github.com/..."
                  aria-invalid={Boolean(fieldErrors.resumeUrl)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.resumeUrl
                      ? 'border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
                  }`}
                />
                {fieldErrors.resumeUrl && (
                  <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.resumeUrl}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="app-cover" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Cover Message / Statement of Interest{' '}
                  <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <textarea
                  id="app-cover"
                  rows={4}
                  maxLength={2000}
                  value={form.coverMessage}
                  onChange={(e) => setField('coverMessage', e.target.value)}
                  placeholder="Write a brief message explaining why you are a strong fit for this opportunity…"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
                <p className="mt-1 text-right text-xs text-slate-400">{form.coverMessage.length}/2000</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
              <Link
                to={`/opportunities/${opportunity.slug}`}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-accent-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? 'Submitting Application…' : 'Submit Application'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
