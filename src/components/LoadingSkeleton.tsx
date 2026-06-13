'use client';

import { memo } from 'react';

interface LoadingSkeletonProps {
  type: 'question-card' | 'question-list' | 'text' | 'stats';
  count?: number;
}

export const Skeleton = memo(function Skeleton({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={className}
      style={{
        background: 'linear-gradient(90deg, rgba(45,45,45,0.02) 0%, rgba(45,45,45,0.05) 50%, rgba(45,45,45,0.02) 100%)',
        backgroundSize: '200px 100%',
        animation: 'shimmer 1.5s ease-in-out infinite',
        borderRadius: '2px',
        ...style,
      }}
    />
  );
});

export const LoadingSkeleton = memo(function LoadingSkeleton({ type, count = 3 }: LoadingSkeletonProps) {
  if (type === 'question-list') {
    return (
      <div className="space-y-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="py-4">
            <Skeleton className="h-5 w-3/4 mb-3" style={{ animationDelay: `${i * 0.15}s` }} />
            <Skeleton className="h-4 w-1/2" style={{ animationDelay: `${i * 0.15 + 0.1}s` }} />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'question-card') {
    return (
      <div className="py-4">
        <div className="flex items-start gap-4">
          <Skeleton className="w-6 h-4" />
          <div className="flex-1">
            <Skeleton className="h-6 w-3/4 mb-4" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'stats') {
    return (
      <div className="flex items-center gap-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <Skeleton className="h-5 w-8" />
            <Skeleton className="h-3 w-6" />
          </div>
        ))}
      </div>
    );
  }

  return <Skeleton className="h-4 w-full" />;
});
