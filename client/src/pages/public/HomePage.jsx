import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  ExternalLink,
  Filter,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { api } from '../../services/api';
import SearchBar from '../../components/opportunities/SearchBar';
import CategoryNav from '../../components/opportunities/CategoryNav';
import OpportunityCard from '../../components/opportunities/OpportunityCard';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Pagination from '../../components/common/Pagination';

export default function HomePage() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const [categories, setCategories] = useState([]);
  const [closingSoon, setClosingSoon] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async (targetPage = 1) => {
    setLoading(true);
    setError('');
    try {
      const [catRes, oppRes, urgentRes] = await Promise.all([
        api.getCategories(),
        api.getOpportunities({ page: targetPage, limit: 9, sort: 'latest' }),
        api.getOpportunities({ deadlineState: 'closing_soon', sort: 'deadline_asc', limit: 3 }),
      ]);
      setCategories(catRes.data || []);
      setOpportunities(oppRes.data || []);
      setPagination(oppRes.pagination || { page: targetPage, limit: 9, total: 0, totalPages: 1 });
      setClosingSoon(urgentRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(page);
  }, [page, loadData]);

  const handleHeroSearch = (term) => {
    const trimmed = term.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/search');
    }
  };

  const totalActive = categories.reduce((sum, c) => sum + (c.activeCount || 0), 0);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-blue-400/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-blue-100 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-accent-400" aria-hidden="true" />
              <span>Pakistan&apos;s Centralized Opportunities &amp; Deadline Hub</span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Discover Verified Paths for{' '}
              <span className="text-accent-400">Jobs, Forms &amp; Scholarships</span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-blue-100 sm:text-lg">
              Stop searching across scattered links and forwarded messages. CareerCompass organizes active
              opportunities with clear benefits, highlighted deadlines, simple steps, and official application
              portals.
            </p>

            {/* Prominent Search Bar */}
            <div className="mx-auto mt-8 max-w-2xl text-left">
              <SearchBar
                id="hero-search"
                value={searchInput}
                onChange={setSearchInput}
                onSubmit={handleHeroSearch}
                onClear={() => setSearchInput('')}
                size="lg"
                placeholder="Search by title, keyword, organization, or city (e.g., Teacher, Karachi)…"
              />
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-blue-200">
                <span className="font-medium">Popular searches:</span>
                {['Teacher', 'Scholarship', 'Karachi', 'Lahore', 'License'].map((term) => (
                  <Link
                    key={term}
                    to={`/search?q=${encodeURIComponent(term)}`}
                    className="rounded-full border border-blue-400/30 bg-white/10 px-2.5 py-1 font-medium text-white transition hover:border-accent-400 hover:bg-accent-500"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>

            {/* Subtle Stats Row */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-7 text-center sm:mx-auto sm:max-w-lg">
              <div>
                <p className="text-2xl font-extrabold text-white sm:text-3xl">{totalActive || '—'}</p>
                <p className="mt-0.5 text-xs font-medium text-blue-200">Open Listings</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-accent-400 sm:text-3xl">{closingSoon.length}</p>
                <p className="mt-0.5 text-xs font-medium text-blue-200">Closing Soon</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white sm:text-3xl">5</p>
                <p className="mt-0.5 text-xs font-medium text-blue-200">Core Categories</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-brand-950">Browse by Category</h2>
            <p className="mt-1 text-sm text-slate-600">
              Jump directly into the opportunities that matter most to you.
            </p>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-900 hover:text-accent-600"
          >
            <span>Explore with filters</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <CategoryNav categoryCounts={categories} variant="cards" />
      </section>

      {/* Closing Soon Highlights */}
      {!loading && !error && closingSoon.length > 0 && (
        <section className="border-y border-orange-200/80 bg-orange-50/70">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-600 text-white shadow-xs">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-extrabold text-brand-950 sm:text-2xl">
                    Closing Soon — Deadline Alerts
                  </h2>
                  <p className="text-sm text-orange-900/85">
                    These active opportunities are approaching their closing date. Review official requirements promptly.
                  </p>
                </div>
              </div>
              <Link
                to="/search?deadlineState=closing_soon&sort=deadline_asc"
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-orange-300 bg-white px-4 py-2 text-sm font-semibold text-accent-700 transition hover:bg-accent-600 hover:text-white sm:self-auto"
              >
                <span>View all closing soon</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {closingSoon.map((item) => (
                <OpportunityCard key={item._id} opportunity={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Opportunities */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-brand-950">Latest Open Opportunities</h2>
            <p className="mt-1 text-sm text-slate-600">
              Newest published listings first. Expired notices are separated into the archive.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/search?deadlineState=expired"
              className="text-xs font-semibold text-slate-500 underline-offset-4 hover:text-brand-900 hover:underline sm:text-sm"
            >
              View expired archive
            </Link>
            <Link
              to="/search"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-800"
            >
              <Filter className="h-4 w-4" aria-hidden="true" />
              <span>Filter All</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingState cards={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadData(page)} />
        ) : opportunities.length === 0 ? (
          <EmptyState
            title="No open opportunities right now"
            description="Check back soon or browse the expired archive to inspect previously published listings."
            actionLabel="View Expired Archive"
            onAction={() => navigate('/search?deadlineState=expired')}
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {opportunities.map((item) => (
                <OpportunityCard key={item._id} opportunity={item} />
              ))}
            </div>

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={(nextPage) => {
                setPage(nextPage);
                window.scrollTo({ top: 520, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </section>

      {/* How It Works / Trust Banner */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold text-brand-950">How CareerCompass Helps You</h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Built for clarity, speed, and honest guidance — without forcing visitors to create an account.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-900 text-white">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-bold text-brand-950">Structured &amp; Filterable</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Every listing is placed in a consistent category with city coverage, benefit summary, and
                searchable text so you find relevant options faster.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-600 text-white">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-bold text-brand-950">Clear Deadline Highlighting</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Approaching deadlines are flagged with accessible text labels and orange highlights. Missing
                deadlines are clearly marked &ldquo;Not specified&rdquo; — never guessed.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-900 text-white">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-bold text-brand-950">Direct Official Sources</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Each detail page provides simple steps and links straight to the external official portal so you
                stay in full control of your application.
              </p>
              <Link
                to="/about"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent-700 hover:underline"
              >
                <span>Read our transparency policy</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
