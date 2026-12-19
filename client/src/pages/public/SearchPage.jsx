import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { api } from '../../services/api';
import SearchBar from '../../components/opportunities/SearchBar';
import FilterPanel from '../../components/opportunities/FilterPanel';
import OpportunityCard from '../../components/opportunities/OpportunityCard';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Pagination from '../../components/common/Pagination';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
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

  const loadResults = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getOpportunities({
        q,
        category,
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
  }, [q, category, city, deadlineState, sort, page]);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  // Debounced keyword update (functional updater prevents stale filter overwrites)
  useEffect(() => {
    const trimmedInput = queryInput.trim();
    const trimmedCurrent = q.trim();
    if (trimmedInput === trimmedCurrent) return undefined;
    const timer = setTimeout(() => {
      updateParams({ q: trimmedInput });
    }, 350);
    return () => clearTimeout(timer);
  }, [queryInput, q, updateParams]);

  const activeFilterCount = [q, category, city, deadlineState !== 'active' ? deadlineState : ''].filter(Boolean).length;

  const clearAll = () => {
    setQueryInput('');
    setSearchParams(new URLSearchParams());
  };

  return (
    <div>
      <section className="bg-brand-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-xs font-medium text-blue-200">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-white">Search &amp; Filters</span>
          </nav>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Search Opportunities</h1>
          <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-base">
            Combine keyword search, category, city, and deadline status filters to narrow results precisely.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <SearchBar
          id="global-search"
          value={queryInput}
          onChange={setQueryInput}
          onSubmit={(val) => updateParams({ q: val.trim() })}
          onClear={() => {
            setQueryInput('');
            updateParams({ q: '' });
          }}
          size="lg"
          placeholder="Search title, benefit, organization, description, or city…"
        />

        <FilterPanel
          category={category}
          city={city}
          deadlineState={deadlineState}
          sort={sort}
          cities={cities}
          activeCount={activeFilterCount}
          onChange={(updates) => updateParams(updates)}
          onClearAll={clearAll}
        />

        {/* Results Summary */}
        {!loading && !error && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
            <p aria-live="polite">
              Showing <strong className="text-slate-900">{pagination.total}</strong>{' '}
              {pagination.total === 1 ? 'opportunity' : 'opportunities'}
              {q ? (
                <>
                  {' '}
                  for &ldquo;<strong className="text-brand-900">{q}</strong>&rdquo;
                </>
              ) : null}
              {category ? (
                <>
                  {' '}
                  in <strong className="text-brand-900">{category}</strong>
                </>
              ) : null}
              {city ? (
                <>
                  {' '}
                  · <strong className="text-brand-900">{city}</strong>
                </>
              ) : null}
            </p>
          </div>
        )}

        {loading ? (
          <LoadingState cards={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadResults} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No matching opportunities"
            actionLabel="Clear All Filters"
            onAction={clearAll}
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
