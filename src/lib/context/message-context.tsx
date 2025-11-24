"use client"

import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
} from "react"
import { createClient } from "@/lib/supabase/client"

interface MessageContextType {
    unreadCount: number
    refreshUnreadCount: () => Promise<void>
}

// ✅ Client Supabase global, stable
const supabase = createClient()

const MessageContext = createContext<MessageContextType | undefined>(undefined)

export function MessageProvider({ children }: { children: React.ReactNode }) {
    const [unreadCount, setUnreadCount] = useState(0)

    const refreshUnreadCount = useCallback(async () => {
        const {
            data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
            setUnreadCount(0)
            return
        }

        const { count, error } = await supabase
            .from("messages")
            .select("*", { count: "exact", head: true })
            .neq("sender_id", user.id)
            .eq("receiver_id", user.id)
            .eq("is_read", false)


        if (!error && count !== null) {
            setUnreadCount(count)
        }
        // Optionnel : en cas d'erreur, tu peux log ou reset
        // else {
        //   console.error("Error fetching unread count", error)
        // }
    }, [])

    useEffect(() => {
        // 1) Charger le compteur au montage
        refreshUnreadCount()

        // 2) Recalculer dès que l'état d'auth change
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(() => {
            refreshUnreadCount()
        })

        // 3) S'abonner aux changements sur la table messages
        const channel = supabase
            .channel("global-messages")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "messages",
                },
                () => {
                    refreshUnreadCount()
                },
            )
            .subscribe()

        return () => {
            // Cleanup propre : on décroche les oreilles
            subscription.unsubscribe()
            supabase.removeChannel(channel)
        }
    }, [refreshUnreadCount])

    return (
        <MessageContext.Provider value={{ unreadCount, refreshUnreadCount }}>
            {children}
        </MessageContext.Provider>
    )
}

export function useMessages() {
    const context = useContext(MessageContext)
    if (context === undefined) {
        throw new Error("useMessages must be used within a MessageProvider")
    }
    return context
}
