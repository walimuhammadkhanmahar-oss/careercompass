import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Info, Plus, Send, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { CATEGORIES, MESSAGES, PAKISTAN_CITIES } from '../../constants';
import { useToast } from '../../context/ToastContext';
import { isSafeHttpUrl, toInputDateValue } from '../../utils/format';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';

const EMPTY = {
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
};

export default function UserSubmitOpportunityPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    api
      .getMySubmission(id)
      .then((res) => {
        if (!active) return;
        const d = res.data;
        setForm({
          title: d.title || '',
          category: d.category || '',
          benefitSummary: d.benefitSummary || '',
          description: d.description || '',
          city: d.city || 'Nationwide',
          coverage: d.coverage || '',
          eligibility: d.eligibility || '',
          deadline: d.deadline ? toInputDateValue(d.deadline) : '',
          applicationUrl: d.applicationUrl || '',
          sourceName: d.sourceName || '',
          sourceUrl: d.sourceUrl || '',
          applicationSteps: d.applicationSteps?.length ? d.applicationSteps : [''],
        });
      })
      .catch((err) => {
        if (active) setLoadError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const setField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    if (formError) setFormError('');
  };

  const handleStep = (idx, val) => {
    setForm((prev) => {
      const next = [...prev.applicationSteps];
      next[idx] = val;
      return { ...prev, applicationSteps: next };
    });
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = MESSAGES.REQUIRED_TITLE;
    if (!form.category) errs.category = MESSAGES.REQUIRED_CATEGORY;
    if (!form.benefitSummary.trim()) errs.benefitSummary = MESSAGES.REQUIRED_BENEFIT;
    if (!form.applicationUrl.trim() || !isSafeHttpUrl(form.applicationUrl)) {
      errs.applicationUrl = MESSAGES.INVALID_APP_URL;
    }
    if (form.sourceUrl.trim() && !isSafeHttpUrl(form.sourceUrl)) {
      errs.sourceUrl = MESSAGES.INVALID_SOURCE_URL;
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');
    if (!validate()) {
      setFormError('Please correct the highlighted fields below.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        benefitSummary: form.benefitSummary.trim(),
        description: form.description.trim(),
        city: form.city || 'Not specified',
        coverage: form.coverage.trim(),
        eligibility: form.eligibility.trim(),
        deadline: form.deadline || null,
        applicationUrl: form.applicationUrl.trim(),
        sourceName: form.sourceName.trim(),
        sourceUrl: form.sourceUrl.trim(),
        applicationSteps: form.applicationSteps.map((s) => s.trim()).filter(Boolean),
      };

      const res = isEdit
        ? await api.updateSubmission(id, payload)
        : await api.createSubmission(payload);

      toast.success(res.message || 'Opportunity submitted for review!');
      navigate('/dashboard');
    } catch (err) {
      setFormError(err.message);
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="mx-auto max-w-3xl p-8"><LoadingState cards={0} /></div>;
  if (loadError) return <div className="mx-auto max-w-3xl p-8"><ErrorState message={loadError} /></div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/dashboard"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-900 hover:text-accent-600"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to my dashboard</span>
      </Link>

      <h1 className="text-2xl font-extrabold text-brand-950 sm:text-3xl">
        {isEdit ? 'Edit Your Submission' : 'Submit an Opportunity'}
      </h1>
      <p className="mt-1.5 text-sm text-slate-600">
        Share a job, government form, scholarship, or admission notice with the CareerCompass community.
      </p>

      <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50 p-4 text-sm text-brand-950">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-800" aria-hidden="true" />
        <p>
          <strong>Review Policy:</strong> All user submissions enter <strong>Under Review</strong> status first. An
          administrator checks the official source link and deadline before publishing it live to everyone.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <label htmlFor="sub-title" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Opportunity Title <span className="text-red-600">*</span>
          </label>
          <input
            id="sub-title"
            type="text"
            value={form.title}
            onChange={(e) => setField('title', e.target.value)}
            placeholder="e.g., Graduate Trainee Program — Karachi"
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${
              fieldErrors.title ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.title && <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.title}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sub-category" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Category <span className="text-red-600">*</span>
            </label>
            <select
              id="sub-category"
              value={form.category}
              onChange={(e) => setField('category', e.target.value)}
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm ${
                fieldErrors.category ? 'border-red-400' : 'border-slate-300'
              }`}
            >
              <option value="">Select category…</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            {fieldErrors.category && <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.category}</p>}
          </div>

          <div>
            <label htmlFor="sub-city" className="mb-1.5 block text-sm font-semibold text-slate-800">
              City
            </label>
            <select
              id="sub-city"
              value={form.city}
              onChange={(e) => setField('city', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            >
              {PAKISTAN_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="sub-benefit" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Benefit Summary <span className="text-red-600">*</span>
          </label>
          <textarea
            id="sub-benefit"
            rows={2}
            maxLength={320}
            value={form.benefitSummary}
            onChange={(e) => setField('benefitSummary', e.target.value)}
            placeholder="Briefly state salary, stipend, tuition waiver, or public service benefit…"
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${
              fieldErrors.benefitSummary ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.benefitSummary && (
            <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.benefitSummary}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sub-deadline" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Last Date / Deadline <span className="text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="sub-deadline"
              type="date"
              value={form.deadline}
              onChange={(e) => setField('deadline', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="sub-source-name" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Organization / Source Name
            </label>
            <input
              id="sub-source-name"
              type="text"
              value={form.sourceName}
              onChange={(e) => setField('sourceName', e.target.value)}
              placeholder="e.g., Official Organization Name"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="sub-app-url" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Official Application URL <span className="text-red-600">*</span>
          </label>
          <input
            id="sub-app-url"
            type="url"
            value={form.applicationUrl}
            onChange={(e) => setField('applicationUrl', e.target.value)}
            placeholder="https://official-website.org/apply"
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${
              fieldErrors.applicationUrl ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.applicationUrl && (
            <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.applicationUrl}</p>
          )}
        </div>

        <div>
          <label htmlFor="sub-source-url" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Original Notice URL <span className="text-xs font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="sub-source-url"
            type="url"
            value={form.sourceUrl}
            onChange={(e) => setField('sourceUrl', e.target.value)}
            placeholder="https://official-website.org/notice"
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${
              fieldErrors.sourceUrl ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.sourceUrl && (
            <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.sourceUrl}</p>
          )}
        </div>

        <div>
          <label htmlFor="sub-desc" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Description &amp; Details
          </label>
          <textarea
            id="sub-desc"
            rows={3}
            value={form.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="Include factual summary details from the official notice…"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="sub-elig" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Eligibility / Requirements
          </label>
          <textarea
            id="sub-elig"
            rows={2}
            value={form.eligibility}
            onChange={(e) => setField('eligibility', e.target.value)}
            placeholder="Education, age, or location requirements (optional)…"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-800">Application Steps</span>
            <button
              type="button"
              onClick={() =>
                form.applicationSteps.length < 15 &&
                setForm((p) => ({ ...p, applicationSteps: [...p.applicationSteps, ''] }))
              }
              className="inline-flex items-center gap-1 rounded-lg border border-brand-900 px-2.5 py-1 text-xs font-semibold text-brand-900 hover:bg-brand-50"
            >
              <Plus className="h-3.5 w-3.5" /> Add Step
            </button>
          </div>
          <div className="space-y-2">
            {form.applicationSteps.map((step, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-900 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <input
                  type="text"
                  value={step}
                  onChange={(e) => handleStep(i, e.target.value)}
                  placeholder={`Step ${i + 1}`}
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => {
                      const next = p.applicationSteps.filter((_, idx) => idx !== i);
                      return { ...p, applicationSteps: next.length ? next : [''] };
                    })
                  }
                  aria-label={`Remove step ${i + 1}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <Link
            to="/dashboard"
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-accent-700 disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Submitting…' : isEdit ? 'Update Submission' : 'Submit for Review'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
