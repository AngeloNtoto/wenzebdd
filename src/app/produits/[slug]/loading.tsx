import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

export default function ProductLoading() {
    return (
        <div className="container mx-auto px-4 py-6">
            <div className="grid gap-6 md:grid-cols-2 lg:gap-12">
                {/* Image Gallery Skeleton */}
                <div className="space-y-4">
                    <Skeleton className="aspect-square w-full rounded-xl" />
                    <div className="flex gap-4 overflow-x-auto pb-2">
                        {[...Array(4)].map((_, i) => (
                            <Skeleton key={i} className="h-20 w-20 flex-shrink-0 rounded-lg" />
                        ))}
                    </div>
                </div>

                {/* Product Info Skeleton */}
                <div className="flex flex-col gap-6">
                    <div>
                        <Skeleton className="h-8 w-3/4 md:h-10" />
                        <div className="mt-2 flex items-center gap-2">
                            <Skeleton className="h-4 w-4" />
                            <Skeleton className="h-4 w-32" />
                        </div>
                        <Skeleton className="mt-4 h-10 w-40" />
                    </div>

                    <div className="flex gap-4">
                        <Skeleton className="h-12 flex-1 rounded-full" />
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <Skeleton className="h-12 w-12 rounded-full" />
                    </div>

                    <Card>
                        <CardContent className="flex items-center gap-4 p-4">
                            <Skeleton className="h-12 w-12 rounded-full" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="h-3 w-24" />
                            </div>
                            <Skeleton className="h-8 w-20" />
                        </CardContent>
                    </Card>

                    <div className="space-y-4">
                        <Skeleton className="h-6 w-32" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-2/3" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
