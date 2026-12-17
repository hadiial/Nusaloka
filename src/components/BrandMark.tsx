import React from 'react';
import { BRAND_LOGOS } from '../utils/assets';

export type BrandMarkSize = 'sm' | 'md' | 'lg';
export type BrandMarkVariant = 'teal' | 'cream';

interface BrandMarkProps {
  size?: BrandMarkSize;
  variant?: BrandMarkVariant;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 'md',
  variant = 'teal',
  className = '',
}) => {
  const sizeClass =
    size === 'sm'
      ? 'h-9 w-12'
      : size === 'lg'
        ? 'h-14 w-[75px]'
        : 'h-12 w-16';

  const logoSrc = variant === 'cream' ? BRAND_LOGOS.cream : BRAND_LOGOS.teal;

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 ${sizeClass} ${className}`}
    >
      <img
        src={logoSrc}
        alt="Nusaloka"
        className="w-full h-full object-cover object-center select-none"
        draggable={false}
      />
    </span>
  );
};
