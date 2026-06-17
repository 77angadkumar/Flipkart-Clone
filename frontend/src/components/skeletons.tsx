export function ProductSkeletonGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="skeleton aspect-square animate-shimmer" />
          <div className="space-y-3 p-4">
            <div className="skeleton h-4 w-1/2 animate-shimmer rounded" />
            <div className="skeleton h-5 w-full animate-shimmer rounded" />
            <div className="skeleton h-5 w-2/3 animate-shimmer rounded" />
            <div className="skeleton h-10 w-full animate-shimmer rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}
