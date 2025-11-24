"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
// Si tu veux le typer proprement :
// import type { RealtimeChannel } from "@supabase/supabase-js"

interface PresenceContextType {
    onlineUsers: Set<string>
    isUserOnline: (userId: string) => boolean
}

// ⚠️ Client Supabase *stable* au niveau module
const supabase = createClient()

const PresenceContext = createContext<PresenceContextType | undefined>(undefined)

export function PresenceProvider({ children }: { children: React.ReactNode }) {
    const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set())

    useEffect(() => {
        let channel: any /* ou RealtimeChannel */ | null = null

        const setupPresence = async () => {
            const {
                data: { user },
            } = await supabase.auth.getUser()

            if (!user) return

            channel = supabase.channel("online-users", {
                config: {
                    presence: {
                        key: user.id,
                    },
                },
            })

            channel
                .on("presence", { event: "sync" }, () => {
                    const presenceState = channel!.presenceState()
                    const users = new Set<string>()

                    Object.values(presenceState).forEach((presences: any) => {
                        presences.forEach((presence: any) => {
                            if (presence.user_id) {
                                users.add(presence.user_id)
                            }
                        })
                    })

                    setOnlineUsers(users)
                })
                .subscribe(async (status: string) => {
                    if (status === "SUBSCRIBED") {
                        await channel!.track({
                            user_id: user.id,
                            online_at: new Date().toISOString(),
                        })
                    }
                })
        }

        setupPresence()

        return () => {
            if (channel) {
                supabase.removeChannel(channel)
            }
        }
        // 👇 Très important : tableau de dépendances VIDE
    }, [])

    const isUserOnline = (userId: string) => onlineUsers.has(userId)

    return (
        <PresenceContext.Provider value={{ onlineUsers, isUserOnline }}>
            {children}
        </PresenceContext.Provider>
    )
}

export function usePresenceContext() {
    const context = useContext(PresenceContext)
    if (context === undefined) {
        throw new Error("usePresenceContext must be used within a PresenceProvider")
    }
    return context
}
