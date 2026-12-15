import React from 'react';
import { ReservationStatus } from '../types';

interface ReservationStatusBadgeProps {
  status: ReservationStatus;
  pill?: boolean;
  className?: string;
}

const STATUS_TONE_CLASS: Record<ReservationStatus, string> = {
  confirmed: 'bg-success-container text-on-success-container',
  pending: 'bg-warning-container text-on-warning-container',
  cancelled: 'bg-error-container text-on-error-container',
};

export const ReservationStatusBadge: React.FC<ReservationStatusBadgeProps> = ({
  status,
  pill = false,
  className = '',
}) => {
  const shapeClass = pill ? 'rounded-full' : 'rounded';
  return (
    <span
      className={`inline-flex px-2.5 py-0.5 ${shapeClass} text-label-sm font-bold capitalize ${STATUS_TONE_CLASS[status]} ${className}`.trim()}
    >
      {status}
    </span>
  );
};
