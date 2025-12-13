"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { DollarSign, Package, ShoppingBag, Users, ArrowUpRight, Edit, Trash2, Plus } from "lucide-react"
import { DashboardCharts } from "@/components/features/dashboard-charts"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { UserAvatar } from "@/components/ui/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getDashboardStats, getRecentSales, getTopProducts, getSalesChartData, DashboardStats } from "@/lib/api/dashboard"
import { getUserProducts, deleteProduct, Product } from "@/lib/api/products"
import { createClient } from "@/lib/supabase/client"
import { Loader2 } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { PromotionModal } from "@/components/features/promotion-modal"

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [recentSales, setRecentSales] = useState<any[]>([])
    const [topProducts, setTopProducts] = useState<any[]>([])
    const [chartData, setChartData] = useState<any[]>([])
    const [userProducts, setUserProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        async function loadData() {
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) return

                const [statsData, salesData, productsData, chartData, userProductsData] = await Promise.all([
                    getDashboardStats(),
                    getRecentSales(),
                    getTopProducts(),
                    getSalesChartData(),
                    getUserProducts(user.id)
                ])
                setStats(statsData)
                setRecentSales(salesData)
                setTopProducts(productsData)
                setChartData(chartData)
                setUserProducts(userProductsData)
            } catch (error) {
                console.error("Failed to load dashboard data", error)
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [])

    const handleDeleteProduct = async (id: string) => {
        try {
            await deleteProduct(id)
            setUserProducts(prev => prev.filter(p => p.id !== id))
            toast.success("Produit supprimé avec succès")
        } catch (error) {
            toast.error("Erreur lors de la suppression du produit")
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (!stats) return null

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Tableau de bord</h2>
                <div className="flex items-center space-x-2">
                    <Button asChild>
                        <Link href="/produits/nouveau">
                            <Plus className="mr-2 h-4 w-4" />
                            Nouveau Produit
                        </Link>
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Ventes Totales</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${stats.totalSales.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground flex items-center mt-1">
                            <span className="text-green-500 flex items-center mr-1">
                                <ArrowUpRight className="h-3 w-3 mr-0.5" />
                                +{stats.salesGrowth}%
                            </span>
                            par rapport au mois dernier
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Commandes</CardTitle>
                        <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{stats.orderCount}</div>
                        <p className="text-xs text-muted-foreground flex items-center mt-1">
                            <span className="text-green-500 flex items-center mr-1">
                                <ArrowUpRight className="h-3 w-3 mr-0.5" />
                                +{stats.ordersGrowth}%
                            </span>
                            par rapport au mois dernier
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Produits Actifs</CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{stats.activeProducts}</div>
                        <p className="text-xs text-muted-foreground flex items-center mt-1">
                            <span className="text-muted-foreground flex items-center mr-1">
                                Total des produits
                            </span>
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Vues Totales</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{stats.totalViews}</div>
                        <p className="text-xs text-muted-foreground flex items-center mt-1">
                            <span className="text-muted-foreground flex items-center mr-1">
                                Sur tous les produits
                            </span>
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <DashboardCharts data={chartData} />

                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Ventes Récentes</CardTitle>
                        <CardDescription>
                            Vos {recentSales.length} dernières ventes.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-8">
                            {recentSales.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-4">Aucune vente récente</p>
                            ) : (
                                recentSales.map((sale, i) => (
                                    <div key={i} className="flex items-center">
                                        <UserAvatar
                                            user={{
                                                full_name: sale.name,
                                                avatar_url: sale.avatar,
                                                role: sale.role
                                            }}
                                            size="sm"
                                            className="h-9 w-9"
                                        />
                                        <div className="ml-4 space-y-1">
                                            <p className="text-sm font-medium leading-none">{sale.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {sale.email}
                                            </p>
                                        </div>
                                        <div className="ml-auto font-medium">{sale.amount}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-1">
                <Card>
                    <CardHeader>
                        <CardTitle>Mes Produits</CardTitle>
                        <CardDescription>
                            Gérez vos produits en ligne.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {userProducts.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-muted-foreground mb-4">Vous n'avez aucun produit en ligne.</p>
                                    <Button asChild>
                                        <Link href="/produits/nouveau">Mettre en vente</Link>
                                    </Button>
                                </div>
                            ) : (
                                userProducts.map((product) => (
                                    <div key={product.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                        <div className="flex items-center gap-4">
                                            <div className="h-16 w-16 rounded-lg bg-muted overflow-hidden">
                                                <img src={product.image_url} alt={product.title} className="h-full w-full object-cover" />
                                            </div>
                                            <div>
                                                <p className="font-medium">{product.title}</p>
                                                <p className="text-sm text-muted-foreground">{product.price} {product.currency}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" asChild>
                                                <Link href={`/produits/edition/${product.id}`}>
                                                    <Edit className="h-4 w-4" />
                                                </Link>
                                            </Button>

                                            <PromotionModal 
                                                product={product} 
                                                onSuccess={() => {
                                                    // Refresh list locally to reflect changes immediately
                                                    setUserProducts(prev => prev.map(p => 
                                                        p.id === product.id ? { ...p, is_promoted: !p.is_promoted } : p // Simplified update, ideally re-fetch
                                                    ))
                                                    // Actually better to reload data to get full fields
                                                    window.location.reload()
                                                }} 
                                            />

                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/90">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            Cette action est irréversible. Cela supprimera définitivement votre produit.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteProduct(product.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                                            Supprimer
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
