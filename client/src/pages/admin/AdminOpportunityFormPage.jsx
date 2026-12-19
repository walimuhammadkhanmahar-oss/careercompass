import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Plus,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import { api } from '../../services/api';
import { CATEGORIES, MESSAGES, PAKISTAN_CITIES } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isSafeHttpUrl, toInputDateValue } from '../../utils/format';
import OpportunityDetailView from '../../components/opportunities/OpportunityDetailView';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';

const EMPTY_FORM = {
  title: '',
  category: '',
  benefitSummary: '',
  description: '',
  city: 'Nationwide',
  coverage: '',
  eligibility: '',
  deadline: '',
  applicationUrl: '',
  sourceName: '',
  sourceUrl: '',
  applicationSteps: [''],
  tagsText: '',
  isDemo: false,
  categoryDetails: {
    employer: '',
    jobType: '',
    department: '',
    purpose: '',
    institution: '',
    levelOfStudy: '',
    fundingSummary: '',
    programme: '',
    intake: '',
    subtype: '',
  },
};

function computeClientDeadlinePreview(deadlineStr) {
  if (!deadlineStr) {
    return { deadlineStatus: 'not_specified', deadlineLabel: 'Deadline not specified' };
  }
  const parsed = new Date(`${deadlineStr}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return { deadlineStatus: 'not_specified', deadlineLabel: 'Invalid date' };
  }
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const targetUtc = Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate());
  const diffDays = Math.round((targetUtc - todayUtc) / 86400000);
  if (diffDays < 0) return { deadlineStatus: 'expired', deadlineLabel: 'Expired' };
  if (diffDays <= 7) {
    return {
      deadlineStatus: 'closing_soon',
      deadlineLabel:
        diffDays === 0
          ? 'Closes today'
          : diffDays === 1
            ? 'Closing soon (1 day left)'
            : `Closing soon (${diffDays} days left)`,
    };
  }
  return { deadlineStatus: 'upcoming', deadlineLabel: 'Upcoming' };
}

export default function AdminOpportunityFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { clearAuth } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [existingStatus, setExistingStatus] = useState('draft');
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [duplicates, setDuplicates] = useState([]);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    setLoading(true);
    setLoadError('');
    api
      .getAdminOpportunity(id)
      .then((res) => {
        if (!active) return;
        const d = res.data;
        setExistingStatus(d.status);
        setForm({
          title: d.title || '',
          category: d.category || '',
          benefitSummary: d.benefitSummary || '',
          description: d.description || '',
          city: d.city || 'Not specified',
          coverage: d.coverage || '',
          eligibility: d.eligibility || '',
          deadline: d.deadline ? toInputDateValue(d.deadline) : '',
          applicationUrl: d.applicationUrl || '',
          sourceName: d.sourceName || '',
          sourceUrl: d.sourceUrl || '',
          applicationSteps: d.applicationSteps && d.applicationSteps.length > 0 ? d.applicationSteps : [''],
          tagsText: (d.tags || []).join(', '),
          isDemo: Boolean(d.isDemo),
          categoryDetails: {
            ...EMPTY_FORM.categoryDetails,
            ...(d.categoryDetails || {}),
          },
        });
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) {
          clearAuth();
          navigate('/admin/login', { replace: true });
          return;
        }
        setLoadError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEdit, clearAuth, navigate]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
    if (formError) setFormError('');
  };

  const setCategoryDetail = (key, value) => {
    setForm((prev) => ({
      ...prev,
      categoryDetails: { ...prev.categoryDetails, [key]: value },
    }));
  };

  const handleStepChange = (index, value) => {
    setForm((prev) => {
      const steps = [...prev.applicationSteps];
      steps[index] = value;
      return { ...prev, applicationSteps: steps };
    });
  };

  const addStep = () => {
    if (form.applicationSteps.length >= 15) return;
    setForm((prev) => ({ ...prev, applicationSteps: [...prev.applicationSteps, ''] }));
  };

  const removeStep = (index) => {
    setForm((prev) => {
      const next = prev.applicationSteps.filter((_, i) => i !== index);
      return { ...prev, applicationSteps: next.length > 0 ? next : [''] };
    });
  };

  const runDuplicateCheck = async () => {
    if (form.title.trim().length < 4 && form.sourceUrl.trim().length < 10) return;
    try {
      const res = await api.checkDuplicates({
        title: form.title.trim(),
        sourceUrl: form.sourceUrl.trim(),
        sourceName: form.sourceName.trim(),
        excludeId: isEdit ? id : '',
      });
      setDuplicates(res.data || []);
    } catch {
      // Non-blocking hint
    }
  };

  const buildPayload = (targetStatus) => ({
    title: form.title.trim(),
    category: form.category,
    benefitSummary: form.benefitSummary.trim(),
    description: form.description.trim(),
    city: form.city.trim() || 'Not specified',
    coverage: form.coverage.trim(),
    eligibility: form.eligibility.trim(),
    deadline: form.deadline ? form.deadline : null,
    applicationUrl: form.applicationUrl.trim(),
    sourceName: form.sourceName.trim(),
    sourceUrl: form.sourceUrl.trim(),
    applicationSteps: form.applicationSteps.map((s) => s.trim()).filter(Boolean),
    tags: form.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8),
    isDemo: Boolean(form.isDemo),
    categoryDetails: form.categoryDetails,
    status: targetStatus,
  });

  const validateForm = (targetStatus) => {
    const errs = {};
    if (!form.title.trim()) errs.title = MESSAGES.REQUIRED_TITLE;
    else if (form.title.trim().length < 3) errs.title = 'Title must be at least 3 characters.';

    if (!form.category) errs.category = MESSAGES.REQUIRED_CATEGORY;
    if (!form.benefitSummary.trim()) errs.benefitSummary = MESSAGES.REQUIRED_BENEFIT;

    if (form.deadline) {
      const check = new Date(`${form.deadline}T12:00:00Z`);
      if (Number.isNaN(check.getTime())) errs.deadline = MESSAGES.INVALID_DEADLINE;
    }

    if (targetStatus === 'published' && !form.applicationUrl.trim()) {
      errs.applicationUrl = MESSAGES.INVALID_APP_URL;
    } else if (form.applicationUrl.trim() && !isSafeHttpUrl(form.applicationUrl)) {
      errs.applicationUrl = MESSAGES.INVALID_APP_URL;
    }

    if (form.sourceUrl.trim() && !isSafeHttpUrl(form.sourceUrl)) {
      errs.sourceUrl = MESSAGES.INVALID_SOURCE_URL;
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (targetStatus) => {
    if (submitting) return; // Prevent duplicate submissions (SRS Section 15.5)
    setFormError('');

    if (!validateForm(targetStatus)) {
      setFormError('Please correct the highlighted fields below.');
      setPreviewMode(false);
      return;
    }

    setSubmitting(true);
    try {
      const payload = buildPayload(targetStatus);
      const res = isEdit ? await api.updateOpportunity(id, payload) : await api.createOpportunity(payload);

      toast.success(
        targetStatus === 'published' ? MESSAGES.PUBLISH_SUCCESS : res.message || MESSAGES.SAVE_SUCCESS
      );
      navigate('/admin/opportunities');
    } catch (err) {
      if (err.status === 401) {
        clearAuth();
        navigate('/admin/login', { replace: true });
        return;
      }
      // Preserve form state on recoverable error (SRS Section 15.5 & 28.4)
      setFormError(err.message);
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      setPreviewMode(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Loading opportunity record…" cards={0} />;
  if (loadError) return <ErrorState message={loadError} onRetry={() => window.location.reload()} />;

  const previewRecord = {
    ...buildPayload(existingStatus),
    ...computeClientDeadlinePreview(form.deadline),
    updatedAt: new Date().toISOString(),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/admin/opportunities"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-900 hover:text-accent-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to listings
          </Link>
          <h1 className="text-2xl font-extrabold text-brand-950 sm:text-3xl">
            {isEdit ? 'Edit Opportunity' : 'Add New Opportunity'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Required fields are marked with <span className="font-bold text-red-600">*</span>. Leave deadline blank
            if not specified by the source.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError('');
            setPreviewMode((prev) => !prev);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-900 bg-white px-4 py-2.5 text-sm font-semibold text-brand-900 hover:bg-brand-50"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          <span>{previewMode ? 'Back to Editor' : 'Preview Listing'}</span>
        </button>
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {duplicates.length > 0 && !previewMode && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-bold">Possible duplicate record(s) found:</p>
          <ul className="mt-2 space-y-1 text-xs">
            {duplicates.map((dup) => (
              <li key={dup._id} className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  {dup.title} ({dup.category} · {dup.status})
                </span>
                <Link
                  to={`/admin/opportunities/${dup._id}/edit`}
                  className="font-semibold text-brand-900 underline"
                >
                  Open existing
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {previewMode ? (
        <div className="space-y-6">
          <OpportunityDetailView opportunity={previewRecord} isPreview />
          <div className="flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Continue Editing
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSave('draft')}
              className="inline-flex items-center gap-2 rounded-xl border border-brand-900 bg-white px-4 py-2.5 text-sm font-semibold text-brand-900 hover:bg-brand-50 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              Save as Draft
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSave('published')}
              className="inline-flex items-center gap-2 rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-accent-700 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Publishing…' : 'Publish Opportunity'}
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave(isEdit ? existingStatus : 'draft');
          }}
          noValidate
          className="space-y-6"
        >
          {/* Core Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-brand-950">Core Details</h2>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label htmlFor="opp-title" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Opportunity Title <span className="text-red-600">*</span>
                </label>
                <input
                  id="opp-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  onBlur={runDuplicateCheck}
                  maxLength={180}
                  placeholder="e.g., Junior Software Engineer — Lahore"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.title
                      ? 'border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
                  }`}
                />
                {fieldErrors.title && <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.title}</p>}
              </div>

              <div>
                <label htmlFor="opp-category" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Category <span className="text-red-600">*</span>
                </label>
                <select
                  id="opp-category"
                  value={form.category}
                  onChange={(e) => setField('category', e.target.value)}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.category
                      ? 'border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
                  }`}
                >
                  <option value="">Select a category…</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.category && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.category}</p>
                )}
              </div>

              <div>
                <label htmlFor="opp-deadline" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Last Date / Deadline <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="opp-deadline"
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setField('deadline', e.target.value)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.deadline
                      ? 'border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
                  }`}
                />
                {fieldErrors.deadline && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.deadline}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label htmlFor="opp-benefit" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Benefit Summary <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="opp-benefit"
                  rows={2}
                  maxLength={320}
                  value={form.benefitSummary}
                  onChange={(e) => setField('benefitSummary', e.target.value)}
                  placeholder="Concise summary of salary, stipend, tuition waiver, or public service benefit…"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.benefitSummary
                      ? 'border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
                  }`}
                />
                <div className="mt-1 flex justify-between text-xs">
                  <span className="text-red-600">{fieldErrors.benefitSummary || ''}</span>
                  <span className="text-slate-400">{form.benefitSummary.length}/320</span>
                </div>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="opp-desc" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Full Description
                </label>
                <textarea
                  id="opp-desc"
                  rows={4}
                  maxLength={5000}
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  placeholder="Provide factual summary details from the official notice…"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>

              <div>
                <label htmlFor="opp-city" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  City
                </label>
                <select
                  id="opp-city"
                  value={form.city}
                  onChange={(e) => setField('city', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-700 focus:outline-none"
                >
                  {PAKISTAN_CITIES.map((cityName) => (
                    <option key={cityName} value={cityName}>
                      {cityName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="opp-coverage" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Geographic Coverage <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="opp-coverage"
                  type="text"
                  value={form.coverage}
                  onChange={(e) => setField('coverage', e.target.value)}
                  maxLength={150}
                  placeholder="e.g., Nationwide, Punjab, Lahore / Hybrid"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-700 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="opp-eligibility" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Eligibility &amp; Requirements
                </label>
                <textarea
                  id="opp-eligibility"
                  rows={3}
                  maxLength={2000}
                  value={form.eligibility}
                  onChange={(e) => setField('eligibility', e.target.value)}
                  placeholder="Qualifications, age limit, domicile, marks requirement (leave blank if not supplied)…"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-700 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Optional Category-Specific Details (SRS Section 38.2) */}
          {form.category && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-brand-950">{form.category} Details (Optional)</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {form.category === 'Jobs' && (
                  <>
                    <div>
                      <label htmlFor="cd-employer" className="mb-1 block text-xs font-semibold text-slate-600">
                        Employer
                      </label>
                      <input
                        id="cd-employer"
                        type="text"
                        value={form.categoryDetails.employer}
                        onChange={(e) => setCategoryDetail('employer', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="cd-jobtype" className="mb-1 block text-xs font-semibold text-slate-600">
                        Job Type (e.g., Full-time, Contract)
                      </label>
                      <input
                        id="cd-jobtype"
                        type="text"
                        value={form.categoryDetails.jobType}
                        onChange={(e) => setCategoryDetail('jobType', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </>
                )}

                {form.category === 'Government Forms' && (
                  <>
                    <div>
                      <label htmlFor="cd-dept" className="mb-1 block text-xs font-semibold text-slate-600">
                        Issuing Department
                      </label>
                      <input
                        id="cd-dept"
                        type="text"
                        value={form.categoryDetails.department}
                        onChange={(e) => setCategoryDetail('department', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="cd-purpose" className="mb-1 block text-xs font-semibold text-slate-600">
                        Form Purpose
                      </label>
                      <input
                        id="cd-purpose"
                        type="text"
                        value={form.categoryDetails.purpose}
                        onChange={(e) => setCategoryDetail('purpose', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </>
                )}

                {form.category === 'Scholarships' && (
                  <>
                    <div>
                      <label htmlFor="cd-inst" className="mb-1 block text-xs font-semibold text-slate-600">
                        Awarding Institution
                      </label>
                      <input
                        id="cd-inst"
                        type="text"
                        value={form.categoryDetails.institution}
                        onChange={(e) => setCategoryDetail('institution', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="cd-level" className="mb-1 block text-xs font-semibold text-slate-600">
                        Level of Study
                      </label>
                      <input
                        id="cd-level"
                        type="text"
                        value={form.categoryDetails.levelOfStudy}
                        onChange={(e) => setCategoryDetail('levelOfStudy', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="cd-funding" className="mb-1 block text-xs font-semibold text-slate-600">
                        Funding Summary
                      </label>
                      <input
                        id="cd-funding"
                        type="text"
                        value={form.categoryDetails.fundingSummary}
                        onChange={(e) => setCategoryDetail('fundingSummary', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </>
                )}

                {form.category === 'Admissions' && (
                  <>
                    <div>
                      <label htmlFor="cd-ainst" className="mb-1 block text-xs font-semibold text-slate-600">
                        University / Institution
                      </label>
                      <input
                        id="cd-ainst"
                        type="text"
                        value={form.categoryDetails.institution}
                        onChange={(e) => setCategoryDetail('institution', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="cd-intake" className="mb-1 block text-xs font-semibold text-slate-600">
                        Intake (e.g., Spring 2027)
                      </label>
                      <input
                        id="cd-intake"
                        type="text"
                        value={form.categoryDetails.intake}
                        onChange={(e) => setCategoryDetail('intake', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="cd-prog" className="mb-1 block text-xs font-semibold text-slate-600">
                        Programme(s)
                      </label>
                      <input
                        id="cd-prog"
                        type="text"
                        value={form.categoryDetails.programme}
                        onChange={(e) => setCategoryDetail('programme', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </>
                )}

                {form.category === 'Others' && (
                  <div className="sm:col-span-2">
                    <label htmlFor="cd-subtype" className="mb-1 block text-xs font-semibold text-slate-600">
                      Opportunity Subtype (e.g., Bootcamp, Grant, Competition)
                    </label>
                    <input
                      id="cd-subtype"
                      type="text"
                      value={form.categoryDetails.subtype}
                      onChange={(e) => setCategoryDetail('subtype', e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Official Links & Source */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-brand-950">Official Source &amp; Application Links</h2>
            <p className="mt-1 text-xs text-slate-500">
              Only http:// or https:// web links are accepted. Verify both links before publishing.
            </p>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label htmlFor="opp-app-url" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Official Application URL <span className="text-xs font-normal text-slate-400">(required to publish)</span>
                </label>
                <input
                  id="opp-app-url"
                  type="url"
                  value={form.applicationUrl}
                  onChange={(e) => setField('applicationUrl', e.target.value)}
                  placeholder="https://official-portal.example.org/apply"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.applicationUrl
                      ? 'border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
                  }`}
                />
                {fieldErrors.applicationUrl && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.applicationUrl}</p>
                )}
              </div>

              <div>
                <label htmlFor="opp-source-name" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Source Organization Name
                </label>
                <input
                  id="opp-source-name"
                  type="text"
                  value={form.sourceName}
                  onChange={(e) => setField('sourceName', e.target.value)}
                  onBlur={runDuplicateCheck}
                  maxLength={160}
                  placeholder="e.g., Higher Education Commission"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-700 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="opp-source-url" className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Original Notice URL <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="opp-source-url"
                  type="url"
                  value={form.sourceUrl}
                  onChange={(e) => setField('sourceUrl', e.target.value)}
                  onBlur={runDuplicateCheck}
                  placeholder="https://official-site.example.org/notice"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.sourceUrl
                      ? 'border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
                  }`}
                />
                {fieldErrors.sourceUrl && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.sourceUrl}</p>
                )}
              </div>
            </div>
          </section>

          {/* Application Steps */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-brand-950">Simple Application Steps</h2>
                <p className="mt-0.5 text-xs text-slate-500">Short, ordered, action-oriented steps for visitors.</p>
              </div>
              <button
                type="button"
                onClick={addStep}
                disabled={form.applicationSteps.length >= 15}
                className="inline-flex items-center gap-1 rounded-lg border border-brand-900 px-3 py-1.5 text-xs font-semibold text-brand-900 hover:bg-brand-50 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Step
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {form.applicationSteps.map((step, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-900 text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={step}
                    onChange={(e) => handleStepChange(idx, e.target.value)}
                    maxLength={400}
                    aria-label={`Application step ${idx + 1}`}
                    placeholder={`Step ${idx + 1}: e.g., Open the official link and review eligibility`}
                    className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-700 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeStep(idx)}
                    aria-label={`Remove step ${idx + 1}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Tags & Demo Checkbox */}
            <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
              <div>
                <label htmlFor="opp-tags" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                  Tags (comma-separated, optional)
                </label>
                <input
                  id="opp-tags"
                  type="text"
                  value={form.tagsText}
                  onChange={(e) => setField('tagsText', e.target.value)}
                  placeholder="e.g., Full-time, Remote, Undergraduate"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex items-end pb-1">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isDemo}
                    onChange={(e) => setField('isDemo', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-accent-600 focus:ring-accent-500"
                  />
                  <span>Mark as fictional demonstration sample</span>
                </label>
              </div>
            </div>
          </section>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <button
              type="button"
              onClick={() => {
                setFormError('');
                setPreviewMode(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Eye className="h-4 w-4" />
              Preview First
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSave('draft')}
                className="inline-flex items-center gap-2 rounded-xl border border-brand-900 bg-white px-4 py-2.5 text-sm font-semibold text-brand-900 hover:bg-brand-50 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                Save as Draft
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSave('review')}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                Mark for Review
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSave('published')}
                className="inline-flex items-center gap-2 rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-accent-700 disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                {submitting ? 'Saving…' : isEdit && existingStatus === 'published' ? 'Update Published' : 'Publish Now'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
