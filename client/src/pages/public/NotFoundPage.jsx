import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-900">
        <Compass className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="mt-5 text-sm font-bold uppercase tracking-widest text-accent-600">404 — Page Not Found</p>
      <h1 className="mt-2 text-3xl font-extrabold text-brand-950">We couldn&apos;t find that page</h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        The page you requested may have been moved, renamed, or does not exist. Try returning home or searching
        published opportunities.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="rounded-xl bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
        >
          Go to Home
        </Link>
        <Link
          to="/search"
          className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-brand-900 hover:bg-slate-50"
        >
          Search Opportunities
        </Link>
      </div>
    </div>
  );
}
