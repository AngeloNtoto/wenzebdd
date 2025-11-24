import { Skeleton } from "@/components/ui/skeleton"

export function ProductCardSkeleton() {
    return (
        <div className="flex flex-col space-y-3">
            <Skeleton className="h-[200px] w-full rounded-xl" />
            <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
            </div>
        </div>
    )
}

export function CategoryCardSkeleton() {
    return (
        <div className="flex flex-col items-center space-y-2">
            <Skeleton className="h-16 w-16 rounded-full" />
            <Skeleton className="h-4 w-20" />
        </div>
    )
}

export function ProductDetailSkeleton() {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:gap-12">
            <div className="space-y-4">
                <Skeleton className="aspect-square w-full rounded-xl" />
                <div className="flex gap-4">
                    <Skeleton className="h-20 w-20 rounded-lg" />
                    <Skeleton className="h-20 w-20 rounded-lg" />
                    <Skeleton className="h-20 w-20 rounded-lg" />
                </div>
            </div>
            <div className="flex flex-col gap-6">
                <div className="space-y-2">
                    <Skeleton className="h-10 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-8 w-1/3" />
                </div>
                <div className="flex gap-3">
                    <Skeleton className="h-12 flex-1" />
                    <Skeleton className="h-12 w-12" />
                    <Skeleton className="h-12 w-12" />
                </div>
                <Skeleton className="h-32 w-full" />
            </div>
        </div>
    )
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
    return (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: count }).map((_, i) => (
                <ProductCardSkeleton key={i} />
            ))}
        </div>
    )
}
