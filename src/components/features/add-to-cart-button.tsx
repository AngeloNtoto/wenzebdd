"use client"

import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"
import { useCart } from "@/lib/context/cart-context"
import { toast } from "sonner"
import { Product } from "@/lib/api/products"

interface AddToCartButtonProps {
    product: Product
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
    const { addItem } = useCart()

    const handleAddToCart = () => {
        addItem({
            id: product.id,
            title: product.title,
            price: product.price,
            currency: product.currency,
            image: product.image_url || "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
            sellerName: product.seller?.full_name || "Vendeur",
        })
        toast.success("Produit ajouté au panier")
    }

    return (
        <Button
            className="w-full md:w-auto md:min-w-[200px] flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
            size="lg"
            onClick={handleAddToCart}
        >
            <span className="relative flex items-center justify-center">
                <ShoppingCart className="mr-2 h-5 w-5" />
            </span>
            Ajouter au panier
        </Button>
    )
}
