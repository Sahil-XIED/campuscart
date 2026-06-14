// campuscart-frontend/src/components/common/Skeleton.jsx

import { cn } from '../../utils/cn';

export const Skeleton = ({ className }) => (
  <div className={cn('skeleton', className)} />
);

export const ProductCardSkeleton = () => (
  <div className="card overflow-hidden">
    <Skeleton className="aspect-[4/3] rounded-none" />
    <div className="p-3.5 space-y-2.5">
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-5 w-1/3" />
      <div className="flex justify-between pt-2 border-t border-gray-50">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-8" />
      </div>
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="max-w-5xl mx-auto px-4 py-8">
    <div className="flex items-center gap-3 mb-8">
      <Skeleton className="w-12 h-12 rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
    <div className="grid grid-cols-3 gap-4 mb-8">
      {[1,2,3].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {[1,2,3,4,5,6].map(i => <ProductCardSkeleton key={i} />)}
    </div>
  </div>
);