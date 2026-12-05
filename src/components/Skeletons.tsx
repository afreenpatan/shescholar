import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';

export function OpportunityGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading opportunities">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="rounded-xl border border-[#E6E2EE] bg-white p-5">
          <div className="h-3 w-36 rounded bg-[#E6E2EE]/70" />
          <div className="mt-3 h-5 w-4/5 rounded bg-[#E6E2EE]/80" />
          <div className="mt-2 h-4 w-1/2 rounded bg-[#E6E2EE]/60" />
          <div className="mt-5 h-10 w-full rounded bg-[#FAF9FC]" />
          <div className="mt-4 flex gap-3">
            <div className="h-9 flex-1 rounded-lg bg-[#E6E2EE]/70" />
            <div className="h-9 w-20 rounded-lg bg-[#E6E2EE]/60" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorBanner({
  message = 'Something went wrong while loading opportunities.',
  onRetry,
  onGoBack,
}: {
  message?: string;
  onRetry?: () => void;
  onGoBack?: () => void;
}) {
  return (
    <div className="rounded-xl border border-[#E6E2EE] bg-white p-6 text-center">
      <AlertCircle className="mx-auto h-8 w-8 text-[#B91C1C]" />
      <h3 className="mt-3 font-display text-base font-semibold text-[#181424]">{message}</h3>
      <p className="mt-1 text-sm text-[#524C63]">Please try again or return to the previous view.</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-lg bg-[#4A1D6B] px-4 py-2 text-sm font-medium text-white transition-settle hover:bg-[#381453]"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Try Again</span>
          </button>
        )}
        {onGoBack && (
          <button
            type="button"
            onClick={onGoBack}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E6E2EE] px-4 py-2 text-sm font-medium text-[#181424] transition-settle hover:bg-[#FAF9FC]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Go Back</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-xl border border-[#E6E2EE] bg-white p-8 text-center">
      <h3 className="font-display text-base font-semibold text-[#181424]">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[#524C63]">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-lg bg-[#4A1D6B] px-4 py-2 text-sm font-medium text-white transition-settle hover:bg-[#381453]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
