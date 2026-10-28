import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md ${className}`}
      style={{
        backgroundColor: 'var(--border-subtle)',
      }}
    />
  );
};

export const MetricCardSkeleton: React.FC = () => {
  return (
    <div
      className="p-4 rounded-xl border space-y-2.5"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-6 w-6 rounded-lg" />
      </div>
      <Skeleton className="h-7 w-24" />
      <Skeleton className="h-2.5 w-36" />
    </div>
  );
};

export const FindingRowSkeleton: React.FC = () => {
  return (
    <div
      className="p-3.5 rounded-xl border flex items-center justify-between gap-3"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-3 flex-1">
        <Skeleton className="h-4 w-4 rounded-full shrink-0" />
        <Skeleton className="h-4 w-16 shrink-0" />
        <Skeleton className="h-4 w-48 flex-1" />
      </div>
      <Skeleton className="h-4 w-16 shrink-0" />
    </div>
  );
};

export const HealthGaugeSkeleton: React.FC<{ size?: number }> = ({ size = 140 }) => {
  return (
    <div
      className="flex items-center justify-center rounded-full animate-pulse border"
      style={{
        width: size,
        height: size,
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="space-y-1 text-center flex flex-col items-center">
        <Skeleton className="h-8 w-12" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
};

