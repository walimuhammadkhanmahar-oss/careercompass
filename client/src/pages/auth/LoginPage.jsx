import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Compass, Eye, EyeOff, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const { isAuthenticated, isAdmin, checking, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fromPath = location.state?.from?.pathname;

  if (!checking && isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : fromPath || '/dashboard'} replace />;
  }

  const validate = () => {
    const errs = {};
    const trimmed = email.trim();
    if (!trimmed) errs.email = 'Enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) errs.email = 'Enter a valid email address.';
    if (!password) errs.password = 'Enter your password.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      const account = await signIn({ email: email.trim(), password });
      if (account.role === 'administrator') {
        toast.success('Signed in to CareerCompass Admin Console.');
        navigate('/admin/dashboard', { replace: true });
      } else {
        toast.success(`Welcome back, ${account.name}!`);
        navigate(fromPath && !fromPath.startsWith('/admin') ? fromPath : '/dashboard', { replace: true });
      }
    } catch (err) {
      setFormError(err.message || 'Invalid email or password.');
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:py-16">
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand-900 hover:text-accent-600"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to home</span>
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-lg sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-900 text-white shadow-sm">
            <Compass className="h-7 w-7 text-accent-400" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-brand-950">Sign In to CareerCompass</h1>
            <p className="text-xs font-medium text-slate-500">Access saved listings, submit opportunities, or manage the site</p>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setFieldErrors((prev) => ({ ...prev, email: '' }));
                setFormError('');
              }}
              placeholder="you@example.org"
              aria-invalid={Boolean(fieldErrors.email)}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
                fieldErrors.email
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                  : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
              }`}
            />
            {fieldErrors.email && <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.email}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, password: '' }));
                  setFormError('');
                }}
                placeholder="Enter your password"
                aria-invalid={Boolean(fieldErrors.password)}
                className={`w-full rounded-xl border px-3.5 py-2.5 pr-11 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
                  fieldErrors.password
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-300 focus:border-brand-700 focus:ring-brand-100'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Signing in…' : 'Sign In'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an account yet?{' '}
          <Link to="/register" className="font-bold text-brand-900 hover:text-accent-600 hover:underline">
            Create Free Account
          </Link>
        </p>

        <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50/70 p-3.5 text-xs leading-relaxed text-slate-600">
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-800" aria-hidden="true" />
            <p>
              Both regular users and site administrators can sign in here. You will be automatically directed to
              your dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
