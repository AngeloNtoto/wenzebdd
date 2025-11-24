"use client"

import { Search, Filter, X, Loader2 } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetFooter,
    SheetClose,
} from "@/components/ui/sheet"
import { categories } from "@/data/categories"
import { useDebounce } from "@/lib/hooks/use-debounce"

export function ProductFilters() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [isPending, startTransition] = useTransition()

    const [search, setSearch] = useState(searchParams.get("search") || "")
    const [category, setCategory] = useState(searchParams.get("category") || "all")
    const [sort, setSort] = useState(searchParams.get("sort") || "newest")

    const debouncedSearch = useDebounce(search, 500)

    useEffect(() => {
        const currentSearch = searchParams.get("search") || ""
        // Trigger update only if debounced value differs from URL param
        if (debouncedSearch !== currentSearch) {
            updateFilters({ search: debouncedSearch })
        }
    }, [debouncedSearch, searchParams]) // Include searchParams to get fresh value

    const updateFilters = (updates: { search?: string; category?: string; sort?: string }) => {
        const params = new URLSearchParams(searchParams.toString())

        if (updates.search !== undefined) {
            if (updates.search) params.set("search", updates.search)
            else params.delete("search")
        }

        if (updates.category !== undefined) {
            if (updates.category && updates.category !== "all") params.set("category", updates.category)
            else params.delete("category")
        }

        if (updates.sort !== undefined) {
            if (updates.sort && updates.sort !== "newest") params.set("sort", updates.sort)
            else params.delete("sort")
        }

        params.delete("page") // Reset to page 1 on filter change

        startTransition(() => {
            router.push(`/produits?${params.toString()}`)
        })
    }

    return (
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Loading indicator */}
            {isPending && (
                <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-primary/20">
                    <div className="h-full bg-primary animate-[loading_1s_ease-in-out_infinite]"
                        style={{
                            width: '40%',
                            animation: 'loading 1s ease-in-out infinite'
                        }}
                    />
                </div>
            )}

            <h1 className="text-2xl font-bold hidden md:block">Tous les produits</h1>

            <div className="flex flex-1 gap-2 md:max-w-2xl">
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    {isPending && (
                        <Loader2 className="absolute right-2.5 top-2.5 h-4 w-4 animate-spin text-primary" />
                    )}
                    <Input
                        type="search"
                        placeholder="Rechercher un produit..."
                        className="pl-8"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        disabled={isPending}
                    />
                </div>

                {/* Desktop Filters */}
                <div className="hidden md:flex gap-2">
                    <Select
                        value={category}
                        onValueChange={(val: string) => {
                            setCategory(val)
                            updateFilters({ category: val })
                        }}
                    >
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Catégorie" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Toutes les catégories</SelectItem>
                            {categories.map((c) => (
                                <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={sort}
                        onValueChange={(val: string) => {
                            setSort(val)
                            updateFilters({ sort: val })
                        }}
                    >
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Trier par" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">Plus récents</SelectItem>
                            <SelectItem value="popular">Populaires</SelectItem>
                            <SelectItem value="price_asc">Prix croissant</SelectItem>
                            <SelectItem value="price_desc">Prix décroissant</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Mobile Filters Sheet */}
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="outline" size="icon" className="md:hidden">
                            <Filter className="h-4 w-4" />
                            <span className="sr-only">Filtrer</span>
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="right">
                        <SheetHeader>
                            <SheetTitle>Filtres</SheetTitle>
                            <SheetDescription>
                                Affinez votre recherche pour trouver le produit idéal.
                            </SheetDescription>
                        </SheetHeader>
                        <div className="grid gap-4 py-4">
                            <div className="space-y-2">
                                <h3 className="text-sm font-medium">Catégorie</h3>
                                <Select
                                    value={category}
                                    onValueChange={(val: string) => {
                                        setCategory(val)
                                        updateFilters({ category: val })
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Choisir une catégorie" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Toutes les catégories</SelectItem>
                                        {categories.map((c) => (
                                            <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-sm font-medium">Trier par</h3>
                                <Select
                                    value={sort}
                                    onValueChange={(val: string) => {
                                        setSort(val)
                                        updateFilters({ sort: val })
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Ordre d'affichage" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="newest">Plus récents</SelectItem>
                                        <SelectItem value="popular">Populaires</SelectItem>
                                        <SelectItem value="price_asc">Prix croissant</SelectItem>
                                        <SelectItem value="price_desc">Prix décroissant</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <SheetFooter>
                            <SheetClose asChild>
                                <Button type="submit">Voir les résultats</Button>
                            </SheetClose>
                        </SheetFooter>
                    </SheetContent>
                </Sheet>
            </div>
        </div>
    )
}
