import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="overflow-hidden border-border/60">
          <Skeleton className="aspect-square w-full rounded-none" />
          <CardContent className="space-y-2 p-2.5 sm:p-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-12" />
            </div>
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="hidden h-3 w-full sm:block" />
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="hidden h-4 w-14 sm:block" />
            </div>
            <Skeleton className="h-7 w-full sm:hidden" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
