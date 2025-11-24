import { Metadata } from "next"
import { Suspense } from "react"
import { ProductList } from "@/components/features/product-list"
import { ProductFilters } from "@/components/features/product-filters"
import { ProductCardSkeleton } from "@/components/features/product-card"

export const metadata: Metadata = {
    title: "Tous les produits | Wenzebdd",
    description: "Parcourez tous les produits disponibles sur Wenzebdd. Filtrez par catégorie, prix et localisation.",
}

export const dynamic = 'force-dynamic'

export default function ProductsPage() {
    return (
        <div className="container mx-auto px-4 py-6">
            <div className="mb-6">
                <ProductFilters />
            </div>

            <Suspense fallback={
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {Array.from({ length: 10 }).map((_, i) => (
                        <ProductCardSkeleton key={i} />
                    ))}
                </div>
            }>
                <ProductList />
            </Suspense>
        </div>
    )
}
