import { AlertTriangle, RotateCw } from 'lucide-react';
import { MESSAGES } from '../../constants';

export default function ErrorState({
  title = 'Something went wrong',
  message = MESSAGES.NETWORK_ERROR,
  onRetry,
  action,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/70 px-6 py-12 text-center"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-red-950">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-red-800">{message}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-800"
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </button>
        )}
        {action}
      </div>
    </div>
  );
}
