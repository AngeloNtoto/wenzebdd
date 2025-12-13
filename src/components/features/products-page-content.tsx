"use client"

import { Suspense } from "react"
import { ProductList } from "@/components/features/product-list"
import { ProductFilters } from "@/components/features/product-filters"
import { ProductCardSkeleton } from "@/components/features/product-card"
import { ProductBreadcrumbs } from "@/components/features/product-breadcrumbs"
import { ProductViewToggle } from "@/components/features/product-view-toggle"
import { useViewMode } from "@/lib/hooks/use-view-mode"
import { ModernPromo } from "@/components/features/modern-promo"
import { Product } from "@/lib/api/products"

interface ProductsPageContentProps {
    promotedProducts?: Product[]
}

export function ProductsPageContent({ promotedProducts = [] }: ProductsPageContentProps) {
    const [viewMode, setViewMode] = useViewMode()

    return (
        <div className="container mx-auto px-4 py-6">
            {/* Breadcrumbs */}
            <div className="mb-6">
                <ProductBreadcrumbs />
            </div>

            {/* Promoted Section */}
            {promotedProducts.length > 0 && (
                <div className="mb-8">
                    <ModernPromo products={promotedProducts} />
                </div>
            )}

            {/* Filters Bar */}
            <div className="mb-6">
                <ProductFilters />
            </div>

            {/* View Toggle */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                    Résultats
                </h2>
                <ProductViewToggle view={viewMode} onViewChange={setViewMode} />
            </div>

            {/* Products List */}
            <Suspense fallback={
                <div className={
                    viewMode === "grid"
                        ? "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
                        : "flex flex-col gap-4"
                }>
                    {Array.from({ length: 10 }).map((_, i) => (
                        <ProductCardSkeleton key={i} />
                    ))}
                </div>
            }>
                <ProductList viewMode={viewMode} />
            </Suspense>
        </div>
    )
}
