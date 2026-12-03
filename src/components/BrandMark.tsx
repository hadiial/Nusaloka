import React from 'react';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 'md' }) => {
  const boxClass =
    size === 'sm'
      ? 'w-8 h-8 rounded-[9px]'
      : size === 'lg'
        ? 'w-11 h-11 rounded-[12px]'
        : 'w-9 h-9 rounded-[10px]';

  const iconSize = size === 'sm' ? 'text-[19px]' : size === 'lg' ? 'text-[25px]' : 'text-[21px]';

  return (
    <div
      className={`${boxClass} bg-[#0F766E] text-white flex items-center justify-center shadow-xs shrink-0`}
    >
      <span
        className={`material-symbols-outlined ${iconSize}`}
        style={{ fontVariationSettings: "'FILL' 0, 'wght' 600, 'GRAD' 0, 'opsz' 24" }}
      >
        travel_explore
      </span>
    </div>
  );
};
