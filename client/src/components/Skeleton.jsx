// Generic skeleton block
// Usage: <Skeleton className="h-6 w-48" />
export function Skeleton({ className = '' }) {
  return (
    <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
  );
}

// Pre-built skeleton for a job card
export function JobCardSkeleton() {
  return (
    <div className="border border-gray-200 rounded-xl p-5 space-y-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-1/3" />
      <div className="flex gap-2 pt-1">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    </div>
  );
}

// Pre-built skeleton for a stats card (admin dashboard)
export function StatCardSkeleton() {
  return (
    <div className="border border-gray-200 rounded-xl p-5 space-y-2">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-16" />
    </div>
  );
}