import { useState } from 'react';
import { ChevronDown, Filter, RotateCcw, X } from 'lucide-react';
import { CATEGORIES } from '../../constants';

export default function FilterPanel({
  category,
  city,
  deadlineState,
  sort,
  cities = [],
  hideCategory = false,
  onChange,
  onClearAll,
  activeCount = 0,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const controls = (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {!hideCategory && (
        <div>
          <label htmlFor="filter-category" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            Category
          </label>
          <select
            id="filter-category"
            value={category || ''}
            onChange={(e) => onChange({ category: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 transition focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="filter-city" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
          City / Coverage
        </label>
        <select
          id="filter-city"
          value={city || ''}
          onChange={(e) => onChange({ city: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 transition focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
        >
          <option value="">All Cities</option>
          {cities.map((cityName) => (
            <option key={cityName} value={cityName}>
              {cityName}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-deadline" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
          Deadline Status
        </label>
        <select
          id="filter-deadline"
          value={deadlineState || 'active'}
          onChange={(e) => onChange({ deadlineState: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 transition focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
        >
          <option value="active">Open / Active only</option>
          <option value="closing_soon">Closing Soon</option>
          <option value="upcoming">Upcoming</option>
          <option value="not_specified">Deadline Not Specified</option>
          <option value="expired">Expired Archive</option>
          <option value="all">All (including Expired)</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-sort" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
          Sort By
        </label>
        <select
          id="filter-sort"
          value={sort || 'latest'}
          onChange={(e) => onChange({ sort: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 transition focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
        >
          <option value="latest">Newest Published</option>
          <option value="deadline_asc">Nearest Deadline First</option>
          <option value="deadline_desc">Farthest Deadline First</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      {/* Mobile toggle header */}
      <div className="flex items-center justify-between gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-brand-900"
        >
          <Filter className="h-4 w-4 text-accent-600" aria-hidden="true" />
          <span>Filters &amp; Sort</span>
          {activeCount > 0 && (
            <span className="rounded-full bg-accent-600 px-2 py-0.5 text-xs font-bold text-white">
              {activeCount}
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 transition ${mobileOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-700 hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear all
          </button>
        )}
      </div>

      {/* Responsive filter controls — single DOM instance so label htmlFor IDs stay unique */}
      <div
        className={
          mobileOpen
            ? 'mt-4 block border-t border-slate-100 pt-4 lg:mt-0 lg:border-t-0 lg:pt-0'
            : 'hidden lg:block'
        }
      >
        {controls}
      </div>

      {/* Active filter summary chips (always visible on mobile & desktop per SRS Section 12.4) */}
      {(activeCount > 0 || (!hideCategory && category) || city || (deadlineState && deadlineState !== 'active')) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
          <span className="text-xs font-semibold text-slate-500">Active:</span>

          {!hideCategory && category && (
            <button
              type="button"
              onClick={() => onChange({ category: '' })}
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-900 hover:bg-brand-100"
            >
              <span>Category: {category}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          {city && (
            <button
              type="button"
              onClick={() => onChange({ city: '' })}
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-900 hover:bg-brand-100"
            >
              <span>City: {city}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          {deadlineState && deadlineState !== 'active' && (
            <button
              type="button"
              onClick={() => onChange({ deadlineState: 'active' })}
              className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-accent-700 hover:bg-orange-100"
            >
              <span>
                Status:{' '}
                {deadlineState === 'closing_soon'
                  ? 'Closing Soon'
                  : deadlineState === 'upcoming'
                    ? 'Upcoming'
                    : deadlineState === 'not_specified'
                      ? 'Not Specified'
                      : deadlineState === 'expired'
                        ? 'Expired'
                        : 'All'}
              </span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onClearAll}
            className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-accent-700 hover:text-accent-600 hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
