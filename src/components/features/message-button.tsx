"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { MessageCircle, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface MessageButtonProps {
    sellerId: string
    productTitle?: string
}

export function MessageButton({ sellerId, productTitle }: MessageButtonProps) {
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    const getOrCreateConversation = async (userId: string, otherUserId: string) => {
        // Check if conversation exists
        const { data: existing } = await supabase
            .from('conversations')
            .select('id')
            .or(`and(user1_id.eq.${userId},user2_id.eq.${otherUserId}),and(user1_id.eq.${otherUserId},user2_id.eq.${userId})`)
            .single()

        if (existing) return existing.id

        // Create new conversation
        const { data, error } = await supabase
            .from('conversations')
            .insert({ user1_id: userId, user2_id: otherUserId })
            .select('id')
            .single()

        if (error) throw error
        return data.id
    }

    const handleContactSeller = async () => {
        setLoading(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
                toast.error("Connectez-vous pour contacter le vendeur")
                router.push("/login")
                return
            }

            if (user.id === sellerId) {
                toast.error("Vous ne pouvez pas vous envoyer de message")
                return
            }

            const conversationId = await getOrCreateConversation(user.id, sellerId)
            router.push(`/messages?conversation=${conversationId}`)

        } catch (error) {
            console.error(error)
            toast.error("Erreur lors de l'ouverture de la conversation")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Button
            onClick={handleContactSeller}
            disabled={loading}
            className="w-full"
        >
            {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <MessageCircle className="mr-2 h-4 w-4" />
            )}
            Contacter le vendeur
        </Button>
    )
}
