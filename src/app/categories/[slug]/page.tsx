import { Metadata } from "next"
import { notFound } from "next/navigation"
import { Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/features/product-card"
import { AnimatedProductGrid } from "@/components/features/animated-product-grid"
import { getProductsByCategory } from "@/lib/api/products"
import { categories } from "@/data/categories"

interface CategoryPageProps {
    params: Promise<{
        slug: string
    }>
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
    const { slug } = await params
    const category = categories.find(c => c.slug === slug)

    if (!category) {
        return {
            title: "Catégorie non trouvée | Wenzebdd"
        }
    }

    // Mots-clés populaires par catégorie (simulé pour l'exemple, à affiner)
    const categoryKeywords = {
        "electronique": ["iphone", "samsung", "tecno", "infinix", "ordinateur hp", "tv écran plat"],
        "mode": ["bazin", "pagne", "perruque", "chaussures nike", "sac à main"],
        "vehicules": ["toyota", "bajaj", "moto", "voiture occasion"],
        "immobilier": ["maison à louer", "terrain à vendre", "parcelle"],
        "services": ["emploi", "plombier", "electricien"]
    }

    const specificKeywords = categoryKeywords[slug as keyof typeof categoryKeywords] || []

    return {
        title: `${category.name} | Wenzebdd`,
        description: `Découvrez les meilleurs produits de la catégorie ${category.name} sur Wenzebdd : ${specificKeywords.join(', ')} et bien plus à Bandundu-ville.`,
        keywords: [
            category.name,
            `acheter ${category.name}`,
            `${category.name} bandundu`,
            `prix ${category.name}`,
            `${category.name} pas cher`,
            "vente en ligne",
            "bandundu",
            ...specificKeywords
        ]
    }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
    const { slug } = await params
    const category = categories.find(c => c.slug === slug)

    if (!category) {
        notFound()
    }

    // Fetch products for this category
    const products = await getProductsByCategory(slug)

    const mappedProducts = products.map(p => ({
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

    return (
        <div className="container mx-auto px-4 py-6">
            <div className="mb-8 rounded-xl bg-primary/5 p-6 md:p-10">
                <div className="flex flex-col items-center text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <category.icon className="h-8 w-8" />
                    </div>
                    <h1 className="text-3xl font-bold">{category.name}</h1>
                    <p className="mt-2 text-muted-foreground max-w-[600px]">
                        Découvrez nos meilleurs articles dans la catégorie {category.name}
                    </p>
                </div>
            </div>

            <div className="mb-6 flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                    {mappedProducts.length} résultats
                </div>
                <Button variant="outline" size="sm" className="gap-2">
                    <Filter className="h-4 w-4" />
                    Filtrer
                </Button>
            </div>

            {mappedProducts.length > 0 ? (
                <AnimatedProductGrid products={mappedProducts} />
            ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <p className="text-muted-foreground">Aucun produit dans cette catégorie pour le moment.</p>
                </div>
            )}
        </div>
    )
}
