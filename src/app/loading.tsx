import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div role="status" className="space-y-8 py-6">
      <span className="sr-only">Loading page</span>
      <div aria-hidden="true" className="space-y-4 border-b border-border pb-8">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-14 w-2/3 max-w-lg" />
        <Skeleton className="h-4 w-4/5 max-w-md" />
      </div>
      <Skeleton aria-hidden="true" className="h-48 w-full md:h-64" />
    </div>
  );
}
