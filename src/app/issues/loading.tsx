import { Skeleton } from '@/components/ui/skeleton';

export default function IssuesLoading() {
  return (
    <div className="public-index" role="status">
      <span className="sr-only">Loading community reports</span>
      <div className="index-head" aria-hidden="true">
        <div className="w-full max-w-lg space-y-5">
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-14 w-3/4 md:h-20" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <Skeleton className="h-12 w-40 shrink-0" />
      </div>
      <div aria-hidden="true" className="flex flex-wrap items-center gap-3">
        {[16, 24, 20, 28].map(width => (
          <Skeleton key={width} className="h-9 rounded-full" style={{ width: width * 4 }} />
        ))}
        <Skeleton className="h-10 w-full md:ml-auto md:w-64" />
      </div>
      <div aria-hidden="true" className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map(index => (
          <div key={index} className="space-y-4 rounded-lg border border-border bg-card p-3">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
