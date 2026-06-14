import React from 'react';

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800 ${className}`}
      {...props}
    />
  );
}

export function BookCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      {/* Image skeleton */}
      <Skeleton className="aspect-[3/4] w-full rounded-t-xl rounded-b-none" />

      {/* Info skeleton */}
      <div className="flex flex-1 flex-col p-4 sm:p-5 space-y-3">
        <Skeleton className="h-3.5 w-1/4" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="min-h-[20px]">
          <Skeleton className="h-3 w-1/3" />
        </div>
        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 mt-auto">
          <Skeleton className="h-6 w-1/4" />
        </div>
      </div>
    </div>
  );
}

export function CategoryPillSkeleton() {
  return (
    <div className="flex flex-wrap gap-2">
      {[...Array(5)].map((_, i) => (
        <Skeleton key={i} className="h-9 w-24 rounded-full" />
      ))}
    </div>
  );
}
