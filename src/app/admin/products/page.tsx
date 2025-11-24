"use client"

import { useEffect, useState } from "react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { ProductsTable } from "@/components/admin/products-table"
import { getAdminProducts } from "@/lib/api/admin"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

export default function AdminProductsPage() {
    const [products, setProducts] = useState<any[]>([])
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(true)

    const loadProducts = async () => {
        setLoading(true)
        try {
            const { data } = await getAdminProducts(1, 50, search)
            setProducts(data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            loadProducts()
        }, 500)
        return () => clearTimeout(timer)
    }, [search])

    return (
        <AdminLayout>
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Produits</h2>
                        <p className="text-muted-foreground">
                            Gérer les annonces publiées sur la plateforme.
                        </p>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Rechercher un produit..."
                            className="pl-8"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-10">Chargement...</div>
                ) : (
                    <ProductsTable products={products} onDelete={loadProducts} />
                )}
            </div>
        </AdminLayout>
    )
}
