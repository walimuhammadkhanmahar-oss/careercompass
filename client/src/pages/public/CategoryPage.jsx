import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getCategoryBySlug } from '../../constants';
import { api } from '../../services/api';
import SearchBar from '../../components/opportunities/SearchBar';
import FilterPanel from '../../components/opportunities/FilterPanel';
import OpportunityCard from '../../components/opportunities/OpportunityCard';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Pagination from '../../components/common/Pagination';
import NotFoundPage from './NotFoundPage';

export default function CategoryPage() {
  const { category: slugParam } = useParams();
  const categoryMeta = getCategoryBySlug(slugParam);
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q') || '';
  const city = searchParams.get('city') || '';
  const deadlineState = searchParams.get('deadlineState') || 'active';
  const sort = searchParams.get('sort') || 'latest';
  const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);

  const [queryInput, setQueryInput] = useState(q);
  const [cities, setCities] = useState([]);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setQueryInput(q);
  }, [q]);

  useEffect(() => {
    let active = true;
    api
      .getCities()
      .then((res) => {
        if (active) setCities(res.data || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const updateParams = useCallback(
    (updates) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, val] of Object.entries(updates)) {
          if (!val || (key === 'deadlineState' && val === 'active') || (key === 'sort' && val === 'latest')) {
            next.delete(key);
          } else {
            next.set(key, String(val));
          }
        }
        if (!('page' in updates)) {
          next.delete('page');
        }
        return next;
      });
    },
    [setSearchParams]
  );

  const loadListings = useCallback(async () => {
    if (!categoryMeta) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.getOpportunities({
        category: categoryMeta.name,
        q,
        city,
        deadlineState,
        sort,
        page,
        limit: 12,
      });
      setItems(res.data || []);
      setPagination(res.pagination || { page, limit: 12, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [categoryMeta, q, city, deadlineState, sort, page]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  // Debounced live search (functional updater prevents stale filter overwrites)
  useEffect(() => {
    const trimmedInput = queryInput.trim();
    const trimmedCurrent = q.trim();
    if (trimmedInput === trimmedCurrent) return undefined;
    const timer = setTimeout(() => {
      updateParams({ q: trimmedInput });
    }, 350);
    return () => clearTimeout(timer);
  }, [queryInput, q, updateParams]);

  if (!categoryMeta) {
    return <NotFoundPage />;
  }

  const activeFilterCount = [q, city, deadlineState !== 'active' ? deadlineState : ''].filter(Boolean).length;

  const clearAll = () => {
    setQueryInput('');
    setSearchParams(new URLSearchParams());
  };

  return (
    <div>
      {/* Category Header */}
      <section className="bg-brand-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-xs font-medium text-blue-200">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-white">{categoryMeta.name}</span>
          </nav>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{categoryMeta.name}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
                {categoryMeta.description}
              </p>
            </div>
            {!loading && !error && (
              <div className="shrink-0 rounded-xl border border-blue-400/30 bg-white/10 px-4 py-2 text-sm font-semibold">
                <span className="text-accent-400">{pagination.total}</span>{' '}
                {pagination.total === 1 ? 'listing' : 'listings'} found
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Search & Filters */}
        <SearchBar
          id="category-search"
          value={queryInput}
          onChange={setQueryInput}
          onSubmit={(val) => updateParams({ q: val.trim() })}
          onClear={() => {
            setQueryInput('');
            updateParams({ q: '' });
          }}
          placeholder={`Search inside ${categoryMeta.name}…`}
        />

        <FilterPanel
          hideCategory
          city={city}
          deadlineState={deadlineState}
          sort={sort}
          cities={cities}
          activeCount={activeFilterCount}
          onChange={(updates) => updateParams(updates)}
          onClearAll={clearAll}
        />

        {/* Dynamic screen reader count announcement */}
        <p aria-live="polite" className="sr-only">
          {loading ? 'Loading opportunities' : `${pagination.total} matching ${categoryMeta.name} listings`}
        </p>

        {/* Results */}
        {loading ? (
          <LoadingState cards={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadListings} />
        ) : items.length === 0 ? (
          <EmptyState
            title={`No ${categoryMeta.name.toLowerCase()} match your filters`}
            actionLabel="Clear Filters"
            onAction={clearAll}
            secondaryAction={
              <Link
                to="/search"
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-brand-900 hover:bg-slate-50"
              >
                Browse All Categories
              </Link>
            }
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <OpportunityCard key={item._id} opportunity={item} />
              ))}
            </div>

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={(nextPage) => {
                updateParams({ page: nextPage });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
