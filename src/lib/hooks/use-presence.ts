"use client"

import { usePresenceContext } from '@/lib/context/presence-context'

export function usePresence(userId: string) {
    const { isUserOnline } = usePresenceContext()

    return {
        isOnline: isUserOnline(userId),
        lastSeen: null
    }
}
