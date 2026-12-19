import { SearchX } from 'lucide-react';
import { MESSAGES } from '../../constants';

export default function EmptyState({
  title = 'No opportunities found',
  description = MESSAGES.NO_RESULTS,
  actionLabel,
  onAction,
  secondaryAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-800">
        <SearchX className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">{description}</p>
      {(actionLabel && onAction) || secondaryAction ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-accent-700"
            >
              {actionLabel}
            </button>
          )}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
}
