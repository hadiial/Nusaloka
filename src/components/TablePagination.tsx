import React from 'react';

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemLabel: string;
  onPageChange: (page: number) => void;
  showPageNumbers?: boolean;
  strongNumbers?: boolean;
  className?: string;
}

export const TablePagination: React.FC<TablePaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemLabel,
  onPageChange,
  showPageNumbers = false,
  strongNumbers = true,
  className,
}) => {
  const containerClass =
    className ??
    'px-4 py-3 border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between gap-4 text-label-md text-light-on-surface-variant';

  const navButtonClass = showPageNumbers
    ? 'px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed font-semibold'
    : 'px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-50';

  return (
    <div className={containerClass}>
      <span className="tabular-nums">
        Halaman{' '}
        {strongNumbers ? (
          <strong className="text-light-on-surface">{currentPage}</strong>
        ) : (
          currentPage
        )}{' '}
        dari{' '}
        {strongNumbers ? (
          <strong className="text-light-on-surface">{totalPages}</strong>
        ) : (
          totalPages
        )}{' '}
        ({totalItems} {itemLabel})
      </span>
      <div className={showPageNumbers ? 'flex items-center gap-1.5' : 'flex gap-2'}>
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          className={navButtonClass}
        >
          Sebelumnya
        </button>
        {showPageNumbers &&
          totalPages > 1 &&
          Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange(pageNum)}
              className={`min-w-[34px] px-2.5 py-1.5 rounded border text-label-md font-semibold tabular-nums transition-colors ${
                pageNum === currentPage
                  ? 'border-light-primary bg-light-primary text-light-on-primary'
                  : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-light-on-surface'
              }`}
            >
              {pageNum}
            </button>
          ))}
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          className={navButtonClass}
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
};
