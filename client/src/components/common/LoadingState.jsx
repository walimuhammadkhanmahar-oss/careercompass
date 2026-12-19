import { MESSAGES } from '../../constants';

export default function LoadingState({ message = MESSAGES.LOADING, cards = 6 }) {
  return (
    <div role="status" aria-live="polite" className="w-full">
      <p className="sr-only">{message}</p>
      <div className="mb-4 flex items-center gap-2 text-sm font-medium text-slate-600">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-900 border-t-transparent" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {cards > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: cards }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="h-5 w-24 animate-pulse rounded-full bg-slate-200" />
                <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100" />
              </div>
              <div className="h-5 w-11/12 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
              <div className="mt-2 space-y-2">
                <div className="h-3.5 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-3.5 w-5/6 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
