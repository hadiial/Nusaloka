import React from 'react';

interface ErrorAlertBannerProps {
  message: string | null | undefined;
  onRetry: () => void;
  retryLabel?: string;
  className?: string;
}

export const ErrorAlertBanner: React.FC<ErrorAlertBannerProps> = ({
  message,
  onRetry,
  retryLabel = 'Muat Ulang',
  className = '',
}) => {
  if (!message) return null;

  return (
    <div
      className={`p-3.5 rounded-lg bg-error-container/70 text-on-error-container text-body-md flex items-center justify-between gap-3 ${className}`.trim()}
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onRetry}
        className="px-3 py-1 rounded-md bg-error text-on-error text-label-md font-semibold whitespace-nowrap"
      >
        {retryLabel}
      </button>
    </div>
  );
};
