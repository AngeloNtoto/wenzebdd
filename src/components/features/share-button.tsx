"use client"

import { Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface ShareButtonProps {
    title: string
    text: string
    url?: string
    image?: string | null
}

export function ShareButton({ title, text, url, image }: ShareButtonProps) {
    const handleShare = async () => {
        const shareUrl = url || window.location.href

        try {
            if (navigator.share) {
                let shareData: ShareData = {
                    title,
                    text,
                    url: shareUrl,
                }

                if (image) {
                    try {
                        const response = await fetch(image)
                        const blob = await response.blob()
                        const file = new File([blob], "product-image.jpg", { type: blob.type })

                        if (navigator.canShare && navigator.canShare({ files: [file] })) {
                            shareData = {
                                ...shareData,
                                files: [file],
                            }
                        }
                    } catch (error) {
                        console.warn("Failed to load image for sharing:", error)
                        // Continue without image
                    }
                }

                await navigator.share(shareData)
                toast.success("Partagé avec succès !")
            } else {
                await navigator.clipboard.writeText(shareUrl)
                toast.success("Lien copié dans le presse-papier")
            }
        } catch (error) {
            if ((error as Error).name !== 'AbortError') {
                console.error("Error sharing:", error)
                toast.error("Erreur lors du partage")
            }
        }
    }

    return (
        <Button variant="outline" size="icon" onClick={handleShare}>
            <Share2 className="h-5 w-5" />
            <span className="sr-only">Partager</span>
        </Button>
    )
}
