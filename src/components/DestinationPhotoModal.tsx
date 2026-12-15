import React, { useEffect } from 'react';
import { DestinationPhoto } from '../types';
import { SafeImage } from './SafeImage';

interface DestinationPhotoModalProps {
  open: boolean;
  destinationName: string;
  photos: DestinationPhoto[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}

export const DestinationPhotoModal: React.FC<DestinationPhotoModalProps> = ({
  open,
  destinationName,
  photos,
  activeIndex,
  onSelectIndex,
  onPrev,
  onNext,
  onClose,
}) => {
  const totalPhotos = photos.length;
  const safeIndex = totalPhotos > 0 ? Math.min(activeIndex, totalPhotos - 1) : 0;
  const activePhoto = photos[safeIndex] ?? photos[0];

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && totalPhotos > 1) {
        onPrev();
      } else if (e.key === 'ArrowRight' && totalPhotos > 1) {
        onNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, totalPhotos, onClose, onPrev, onNext]);

  if (!open || !activePhoto) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-xs flex flex-col items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau foto penuh ${destinationName}`}
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="w-full max-w-6xl flex items-center justify-between gap-4 pb-3 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-title-md font-bold truncate">{destinationName}</p>
          {totalPhotos > 1 && (
            <p className="text-label-md text-slate-300 tabular-nums">
              Foto {safeIndex + 1} dari {totalPhotos}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-label-md font-semibold transition-colors cursor-pointer"
          aria-label="Tutup tampilan foto penuh"
        >
          <span className="material-symbols-outlined text-[19px]">close</span>
          <span>Tutup</span>
        </button>
      </div>

      {/* Image Stage */}
      <div
        className="relative flex-1 w-full max-w-6xl flex items-center justify-center min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        <SafeImage
          src={activePhoto.url_foto}
          alt={activePhoto.keterangan || destinationName}
          className="max-h-[76vh] max-w-full w-auto h-auto object-contain rounded-lg shadow-2xl select-none"
        />

        {totalPhotos > 1 && (
          <>
            <button
              type="button"
              onClick={onPrev}
              aria-label="Foto sebelumnya"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white shadow-lg transition-colors absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[24px]">chevron_left</span>
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Foto berikutnya"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white shadow-lg transition-colors absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[24px]">chevron_right</span>
            </button>
          </>
        )}
      </div>

      {/* Caption & Dots */}
      <div
        className="w-full max-w-3xl pt-3 flex flex-col items-center gap-2.5 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {activePhoto.keterangan && (
          <p className="text-body-md text-slate-200">{activePhoto.keterangan}</p>
        )}
        {totalPhotos > 1 && (
          <div className="flex items-center justify-center gap-1.5">
            {photos.map((photo, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={photo.id}
                  type="button"
                  aria-label={`Tampilkan foto ke-${idx + 1}`}
                  onClick={() => onSelectIndex(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    isActive ? 'w-5 bg-white' : 'w-2 bg-white/45 hover:bg-white/75'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};