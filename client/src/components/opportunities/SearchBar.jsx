import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  onClear,
  placeholder = 'Search jobs, scholarships, forms, cities…',
  size = 'md',
  buttonLabel = 'Search',
  id = 'opportunity-search',
}) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit(value);
  };

  const isLarge = size === 'lg';

  return (
    <form onSubmit={handleFormSubmit} role="search" className="w-full">
      <label htmlFor={id} className="sr-only">
        Search opportunities by keyword
      </label>
      <div
        className={`flex items-center gap-2 rounded-2xl border border-slate-200 bg-white shadow-sm transition focus-within:border-brand-600 focus-within:ring-3 focus-within:ring-brand-100 ${
          isLarge ? 'p-1.5 sm:p-2' : 'p-1.5'
        }`}
      >
        <div className="flex flex-1 items-center gap-2.5 pl-2.5 sm:pl-3">
          <Search className={`${isLarge ? 'h-5 w-5' : 'h-4 w-4'} shrink-0 text-slate-400`} aria-hidden="true" />
          <input
            id={id}
            type="search"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            maxLength={120}
            className={`w-full min-w-0 bg-transparent text-slate-900 placeholder-slate-400 focus:outline-none ${
              isLarge ? 'py-2 text-sm sm:text-base' : 'py-1.5 text-sm'
            }`}
          />
          {value && (
            <button
              type="button"
              onClick={onClear || (() => onChange(''))}
              aria-label="Clear search query"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className={`shrink-0 rounded-xl bg-accent-600 font-semibold text-white shadow-xs transition hover:bg-accent-700 ${
            isLarge ? 'px-5 py-2.5 text-sm sm:px-7 sm:py-3 sm:text-base' : 'px-4 py-2 text-sm'
          }`}
        >
          {buttonLabel}
        </button>
      </div>
    </form>
  );
}
