"use client"

import { useState } from "react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Trash2, Loader2, Eye } from "lucide-react"
import { deleteProduct } from "@/lib/api/admin"
import { toast } from "sonner"
import Link from "next/link"
import Image from "next/image"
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

interface Product {
    id: string
    title: string
    price: number
    currency: string
    image_url?: string
    status?: string
    seller: {
        full_name: string
    }
    created_at: string
}

interface ProductsTableProps {
    products: Product[]
    onDelete: () => void
}

export function ProductsTable({ products, onDelete }: ProductsTableProps) {
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const handleDelete = async (productId: string) => {
        setDeletingId(productId)
        try {
            await deleteProduct(productId)
            toast.success("Produit supprimé avec succès")
            onDelete()
        } catch (error) {
            console.error(error)
            toast.error("Erreur lors de la suppression du produit")
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Produit</TableHead>
                        <TableHead>Prix</TableHead>
                        <TableHead>Vendeur</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {products.map((product) => (
                        <TableRow key={product.id}>
                            <TableCell className="flex items-center gap-3">
                                <div className="relative h-10 w-10 overflow-hidden rounded bg-gray-100">
                                    {product.image_url && (
                                        <Image
                                            src={product.image_url}
                                            alt={product.title}
                                            fill
                                            className="object-cover"
                                        />
                                    )}
                                </div>
                                <span className="font-medium line-clamp-1 max-w-[200px]">{product.title}</span>
                            </TableCell>
                            <TableCell>
                                {product.price.toLocaleString()} {product.currency}
                            </TableCell>
                            <TableCell>
                                {product.seller?.full_name || 'Inconnu'}
                            </TableCell>
                            <TableCell>
                                <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-green-100 text-green-800">
                                    {product.status || 'Actif'}
                                </span>
                            </TableCell>
                            <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                    <Button variant="ghost" size="icon" asChild>
                                        <Link href={`/produits/${product.id}`} target="_blank">
                                            <Eye className="h-4 w-4" />
                                        </Link>
                                    </Button>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50">
                                                {deletingId === product.id ? (
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <Trash2 className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    Cette action est irréversible. Cela supprimera définitivement l'annonce "{product.title}".
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                                <AlertDialogAction
                                                    onClick={() => handleDelete(product.id)}
                                                    className="bg-red-500 hover:bg-red-600"
                                                >
                                                    Supprimer
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
