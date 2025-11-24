"use client"

import { useState } from "react"
import { Heart, MessageCircle, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner" // Assuming sonner is installed or use standard toast
import { trackInteraction } from "@/lib/recommendations" // We'll need to make this client-safe or use a server action wrapper

interface ProductActionsProps {
    productId: string
    sellerPhone?: string
    productTitle: string
    productUrl: string
}

export function ProductActions({ productId, sellerPhone, productTitle, productUrl }: ProductActionsProps) {
    const [isLiked, setIsLiked] = useState(false)

    const handleLike = () => {
        setIsLiked(!isLiked)
        // Optimistic update, then sync with server
        // trackInteraction(productId, 'like') 
    }

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: productTitle,
                    text: `Regarde ce produit sur Wenzebdd : ${productTitle}`,
                    url: productUrl,
                })
                // trackInteraction(productId, 'share')
            } catch (error) {
                console.log('Error sharing', error)
            }
        } else {
            navigator.clipboard.writeText(productUrl)
            // toast("Lien copié !")
            alert("Lien copié dans le presse-papier !")
        }
    }

    const handleContact = () => {
        // trackInteraction(productId, 'contact')
        // Open WhatsApp or internal chat
        console.log("Contacting seller...")
    }

    return (
        <div className="flex gap-3">
            <Button className="flex-1 gap-2" size="lg" onClick={handleContact}>
                <MessageCircle className="h-5 w-5" />
                Contacter
            </Button>

            <motion.div whileTap={{ scale: 0.8 }}>
                <Button
                    variant="outline"
                    size="icon"
                    className={`h-12 w-12 ${isLiked ? 'text-red-500 border-red-200 bg-red-50' : ''}`}
                    onClick={handleLike}
                >
                    <AnimatePresence mode="wait">
                        {isLiked ? (
                            <motion.div
                                key="liked"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                            >
                                <Heart className="h-5 w-5 fill-current" />
                            </motion.div>
                        ) : (
                            <motion.div
                                key="unliked"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                            >
                                <Heart className="h-5 w-5" />
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <span className="sr-only">Ajouter aux favoris</span>
                </Button>
            </motion.div>

            <motion.div whileTap={{ scale: 0.9 }}>
                <Button variant="outline" size="icon" className="h-12 w-12" onClick={handleShare}>
                    <Share2 className="h-5 w-5" />
                    <span className="sr-only">Partager</span>
                </Button>
            </motion.div>
        </div>
    )
}
