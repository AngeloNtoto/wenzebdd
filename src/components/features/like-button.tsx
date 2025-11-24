"use client"

import { useState } from "react"
import { Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { toggleProductLike } from "@/lib/api/products"

interface LikeButtonProps {
    productId: string
    initialLikes?: number
    initialLiked?: boolean
    className?: string
    variant?: "default" | "icon" | "ghost"
}

export function LikeButton({
    productId,
    initialLikes = 0,
    initialLiked = false,
    className,
    variant = "icon"
}: LikeButtonProps) {
    const [liked, setLiked] = useState(initialLiked)
    const [likes, setLikes] = useState(initialLikes)
    const [loading, setLoading] = useState(false)

    const handleLike = async (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (loading) return

        // Optimistic update
        const newLiked = !liked
        setLiked(newLiked)
        setLikes(prev => newLiked ? prev + 1 : prev - 1)

        // API call
        setLoading(true)
        try {
            await toggleProductLike(productId)
            console.log("Product like toggled :",productId)
            console.log("New liked state :",newLiked)
            if (newLiked) {
                toast.success("Ajouté aux favoris")
            } else {
                toast.success("Retiré des favoris")
            }
        } catch (error: any) {
  console.error("LikeButton error:", error)
  setLiked(!newLiked)
  setLikes(prev => !newLiked ? prev + 1 : prev - 1)
  toast.error(error?.message ?? "Une erreur est survenue")
} finally {
            setLoading(false)
        }
    }

    if (variant === "default") {
        return (
            <Button
                variant="outline"
                size="icon"
                className={cn(
                    "transition-colors duration-300",
                    liked && "border-red-500 bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600 dark:bg-red-950/30",
                    className
                )}
                onClick={handleLike}
                disabled={loading}
            >
                <Heart className={cn("h-5 w-5", liked && "fill-current")} />
                <span className="sr-only">{liked ? "Retirer des favoris" : "Ajouter aux favoris"}</span>
            </Button>
        )
    }

    return (
        <Button
            size="icon"
            variant="secondary"
            className={cn(
                "h-8 w-8 rounded-full shadow-md transition-all duration-300 hover:scale-110",
                liked ? "opacity-100 bg-red-50 text-red-500 hover:bg-red-100" : "opacity-0 group-hover:opacity-100",
                className
            )}
            onClick={handleLike}
            disabled={loading}
        >
            <Heart className={cn("h-4 w-4", liked && "fill-current")} />
            <span className="sr-only">{liked ? "Retirer des favoris" : "Ajouter aux favoris"}</span>
        </Button>
    )
}
