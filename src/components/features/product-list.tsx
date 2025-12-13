"use client"

import useSWRInfinite from "swr/infinite"
import { useSearchParams } from "next/navigation"
import { useEffect, useRef } from "react"
import { useInView } from "framer-motion"
import { Loader2 } from "lucide-react"
import { ProductCard, ProductCardSkeleton } from "@/components/features/product-card"
import { ProductListCard } from "@/components/features/product-list-card"
import { Button } from "@/components/ui/button"
import type { ViewMode } from "@/lib/hooks/use-view-mode"

const fetcher = async (url: string) => {
    const res = await fetch(url)

    let json: any = null
    try {
        json = await res.json()
    } catch {
        // pas de JSON valide, on laisse json = null
    }

    if (!res.ok) {
        const message = json?.error || json?.message || `Erreur API (${res.status})`
        throw new Error(message)
    }

    return json
}

interface ProductListProps {
    viewMode?: ViewMode
}

export function ProductList({ viewMode = "grid" }: ProductListProps) {
    const searchParams = useSearchParams()
    const loadMoreRef = useRef<HTMLDivElement | null>(null)
    const isInView = useInView(loadMoreRef)

    const getKey = (pageIndex: number, previousPageData: any) => {
        if (previousPageData && !previousPageData.data?.length) return null

        const params = new URLSearchParams(searchParams.toString())
        params.set("page", (pageIndex + 1).toString())
        params.set("limit", "12")

        return `/api/products?${params.toString()}`
    }

    const { data, error, size, setSize, isValidating } = useSWRInfinite(getKey, fetcher, {
        revalidateFirstPage: true,
        revalidateAll: false,
    })

    const products =
        Array.isArray(data)
            ? data
                .filter((page: any) => Array.isArray(page?.data))
                .flatMap((page: any) => page.data)
                .filter((p: any) => p && typeof p === "object" && p.id)
            : []

    const isLoadingInitialData = !data && !error
    const isEmpty = !isLoadingInitialData && (!data || !data[0]?.data?.length)
    const isReachingEnd =
        isEmpty ||
        (Array.isArray(data) &&
            data.length > 0 &&
            (!data[data.length - 1]?.data || data[data.length - 1].data.length < 12))

    // Reset to first page on filter change
    const keyString = searchParams.toString()
    useEffect(() => {
        setSize(1)
    }, [keyString, setSize])

    useEffect(() => {
        if (isInView && !isReachingEnd && !isValidating) {
            setSize((prev) => prev + 1)
        }
    }, [isInView, isReachingEnd, isValidating, setSize])

    if (error) {
        return (
            <div className="py-10 text-center text-red-500">
                Une erreur est survenue lors du chargement des produits.
            </div>
        )
    }

    return (
        <div className="space-y-8">
            {isLoadingInitialData ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {Array.from({ length: 10 }).map((_, i) => (
                        <ProductCardSkeleton key={i} />
                    ))}
                </div>
            ) : isEmpty ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-muted-foreground text-lg">
                        Aucun produit ne correspond à votre recherche.
                    </p>
                    <Button
                        variant="link"
                        onClick={() => (window.location.href = "/produits")}
                        className="mt-2"
                    >
                        Réinitialiser les filtres
                    </Button>
                </div>
            ) : (
                <div className={
                    viewMode === "grid"
                        ? "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
                        : "flex flex-col gap-4"
                }>
                    {products.map((product: any) => {
                        if (!product) return null
                        
                        const productData = {
                            ...product,
                            image:
                                product.image_url ||
                                "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
                            seller: {
                                name: product.seller?.full_name || "Vendeur",
                                avatar: product.seller?.avatar_url || "",
                            },
                        }
                        
                        return viewMode === "grid" ? (
                            <ProductCard
                                key={product.id}
                                product={productData}
                            />
                        ) : (
                            <ProductListCard
                                key={product.id}
                                product={productData}
                            />
                        )
                    })}
                </div>
            )}

            <div ref={loadMoreRef} className="flex justify-center py-4">
                {isValidating && !isLoadingInitialData && (
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                )}
            </div>
        </div>
    )
}
