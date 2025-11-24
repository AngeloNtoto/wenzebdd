import { Skeleton } from "@/components/ui/skeleton"
import { ProductCardSkeleton } from "@/components/features/product-card"

export default function CategoryLoading() {
    return (
        <div className="container mx-auto px-4 py-6">
            <div className="mb-8 rounded-xl bg-muted/50 p-6 md:p-10">
                <div className="flex flex-col items-center text-center space-y-4">
                    <Skeleton className="h-16 w-16 rounded-full" />
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-full max-w-[600px]" />
                </div>
            </div>

            <div className="mb-6 flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-9 w-24" />
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {[...Array(10)].map((_, i) => (
                    <ProductCardSkeleton key={i} />
                ))}
            </div>
        </div>
    )
}
