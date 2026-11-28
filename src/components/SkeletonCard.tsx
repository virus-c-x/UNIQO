import React, { memo } from 'react';

export const SkeletonCard: React.FC = memo(() => {
  return (
    <div
      aria-hidden="true"
      className="optical-glass-surface flex flex-col justify-between rounded-2xl p-4"
    >
      <div>
        <div className="skeleton-shimmer aspect-[4/3] w-full rounded-xl" />
        <div className="mt-4 flex items-center justify-between">
          <div className="skeleton-shimmer h-3.5 w-32 rounded" />
          <div className="skeleton-shimmer h-3.5 w-16 rounded" />
        </div>
        <div className="skeleton-shimmer mt-3 h-6 w-48 rounded" />
        <div className="skeleton-shimmer mt-2 h-3.5 w-full rounded" />
        <div className="skeleton-shimmer mt-1.5 h-3.5 w-4/5 rounded" />
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#111115]/[0.06] pt-4">
        <div className="space-y-1.5">
          <div className="skeleton-shimmer h-2.5 w-20 rounded" />
          <div className="skeleton-shimmer h-5 w-16 rounded" />
        </div>
        <div className="skeleton-shimmer h-10 w-28 rounded-xl" />
      </div>
    </div>
  );
});

SkeletonCard.displayName = 'SkeletonCard';
