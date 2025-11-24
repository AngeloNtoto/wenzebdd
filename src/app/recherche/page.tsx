import { Suspense } from "react"
import { getProductsServer } from "@/lib/api/products"
import { ProductCard } from "@/components/features/product-card"
import { SearchBar } from "@/components/features/search-bar"
import { Loader2 } from "lucide-react"

interface SearchPageProps {
    searchParams: Promise<{ q?: string }>
}

async function SearchResults({ query }: { query: string }) {
    const allProducts = await getProductsServer()

    // Filter products based on search query
    const filteredProducts = allProducts.filter(product =>
        product.title.toLowerCase().includes(query.toLowerCase()) ||
        product.description?.toLowerCase().includes(query.toLowerCase())
    )

    const mappedProducts = filteredProducts.map(p => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        price: p.price,
        currency: p.currency,
        image: p.image_url || "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        location: p.location || "Bandundu",
        isNew: p.is_new,
        seller: {
            name: p.seller?.full_name || "Vendeur",
            avatar: p.seller?.avatar_url || ""
        }
    }))

    if (mappedProducts.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="rounded-full bg-muted p-6 mb-4">
                    <svg
                        className="h-12 w-12 text-muted-foreground"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                </div>
                <h2 className="text-2xl font-semibold mb-2">Aucun résultat trouvé</h2>
                <p className="text-muted-foreground max-w-md">
                    Nous n'avons trouvé aucun produit correspondant à "{query}". Essayez avec d'autres mots-clés.
                </p>
            </div>
        )
    }

    return (
        <div>
            <div className="mb-6">
                <h2 className="text-2xl font-bold mb-2">
                    Résultats pour "{query}"
                </h2>
                <p className="text-muted-foreground">
                    {mappedProducts.length} produit{mappedProducts.length > 1 ? 's' : ''} trouvé{mappedProducts.length > 1 ? 's' : ''}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {mappedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </div>
    )
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
    const params = await searchParams
    const query = params.q || ""

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Search Bar */}
            <div className="mb-8 flex justify-center">
                <SearchBar />
            </div>

            {/* Results */}
            {query ? (
                <Suspense
                    fallback={
                        <div className="flex items-center justify-center py-16">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    }
                >
                    <SearchResults query={query} />
                </Suspense>
            ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <h2 className="text-2xl font-semibold mb-2">Commencez votre recherche</h2>
                    <p className="text-muted-foreground">
                        Utilisez la barre de recherche ci-dessus pour trouver des produits
                    </p>
                </div>
            )}
        </div>
    )
}
