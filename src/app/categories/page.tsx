import { Metadata } from "next"
import Link from "next/link"
import { categories } from "@/data/categories"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
    title: "Catégories | Wenzebdd",
    description: "Explorez toutes les catégories de produits sur Wenzebdd: Tech, Mode, Maison, Véhicules, Immobilier et Services à Bandundu-ville.",
    alternates: {
        canonical: "/categories",
    },
    keywords: [
        "catégories produits",
        "achat en ligne",
        "tecno",
        "infinix",
        "iphone",
        "samsung",
        "mode femme",
        "mode homme",
        "véhicules occasion",
        "immobilier bandundu",
        "services à domicile",
        "wenzebdd catégories"
    ]
}

export default function CategoriesPage() {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold mb-2">Toutes les catégories</h1>
                <p className="text-muted-foreground">Explorez nos différentes catégories pour trouver ce que vous cherchez</p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {categories.map((category) => (
                    <Link key={category.id} href={`/categories/${category.slug}`} className="group">
                        <Card className="h-full transition-all hover:bg-primary/5 hover:border-primary/50 hover:shadow-md">
                            <CardContent className="flex flex-col items-center justify-center p-6 gap-4">
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110">
                                    <category.icon className="h-8 w-8" />
                                </div>
                                <span className="font-medium text-center group-hover:text-primary transition-colors">{category.name}</span>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    )
}
