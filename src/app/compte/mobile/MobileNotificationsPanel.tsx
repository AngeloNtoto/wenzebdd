"use client"

import { useState, useEffect } from "react"
import { Bell, Check, CheckCheck, Loader2, Package, MessageCircle, Star, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatDistanceToNow } from "date-fns"
import { fr } from "date-fns/locale"
import { createClient } from "@/lib/supabase/client"
import {
    getUserNotifications,
    getUnreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    Notification
} from "@/lib/api/notifications"
import { useRouter } from "next/navigation"

const getNotificationIcon = (type: string) => {
    switch (type) {
        case "order":
            return Package
        case "message":
            return MessageCircle
        case "review":
            return Star
        default:
            return Bell
    }
}

const getNotificationGradient = (type: string) => {
    switch (type) {
        case "order":
            return "from-orange-500 to-pink-500"
        case "message":
            return "from-blue-500 to-cyan-500"
        case "review":
            return "from-yellow-500 to-orange-500"
        default:
            return "from-purple-500 to-pink-500"
    }
}

export function MobileNotificationsPanel() {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [loading, setLoading] = useState(true)
    const [markingAll, setMarkingAll] = useState(false)
    const supabase = createClient()
    const router = useRouter()

    const loadNotifications = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            const [data, count] = await Promise.all([
                getUserNotifications(user.id),
                getUnreadNotificationCount(user.id)
            ])
            setNotifications(data)
            setUnreadCount(count)
        } catch (error) {
            console.error("Error loading notifications:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadNotifications()

        // Subscribe to realtime notifications
        const channel = supabase
            .channel('mobile-notifications')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'notifications'
                },
                () => loadNotifications()
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [])

    const handleMarkAsRead = async (id: string) => {
        await markNotificationAsRead(id)
        loadNotifications()
    }

    const handleMarkAllAsRead = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        setMarkingAll(true)
        try {
            await markAllNotificationsAsRead(user.id)
            loadNotifications()
        } finally {
            setMarkingAll(false)
        }
    }

    const handleNotificationClick = async (notification: Notification) => {
        if (!notification.is_read) {
            await markNotificationAsRead(notification.id)
            loadNotifications()
        }
        if (notification.link) {
            router.push(notification.link)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-pink-500 shadow-lg">
                        <Bell className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold">Notifications</h2>
                        {unreadCount > 0 && (
                            <p className="text-xs text-muted-foreground">
                                {unreadCount} non lue{unreadCount > 1 ? "s" : ""}
                            </p>
                        )}
                    </div>
                </div>

                {unreadCount > 0 && (
                    <button
                        onClick={handleMarkAllAsRead}
                        disabled={markingAll}
                        className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500/10 to-pink-500/10 px-3 py-2 text-sm font-medium text-orange-500 transition-all hover:from-orange-500/20 hover:to-pink-500/20 active:scale-95 disabled:opacity-50"
                    >
                        {markingAll ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <CheckCheck className="h-4 w-4" />
                        )}
                        <span className="hidden xs:inline">Tout lire</span>
                    </button>
                )}
            </div>

            {/* Notifications List */}
            {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl bg-muted/30 py-12 text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                        <Bell className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-base font-medium text-muted-foreground">
                        Aucune notification
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground/70">
                        Vous serez notifié ici des activités importantes
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {notifications.map((notification) => {
                        const Icon = getNotificationIcon(notification.type || "default")
                        const gradient = getNotificationGradient(notification.type || "default")

                        return (
                            <button
                                key={notification.id}
                                onClick={() => handleNotificationClick(notification)}
                                className={cn(
                                    "group relative w-full overflow-hidden rounded-xl border text-left transition-all duration-300",
                                    notification.is_read
                                        ? "border-border/50 bg-card/50"
                                        : "border-orange-500/30 bg-gradient-to-br from-orange-500/5 to-pink-500/5 shadow-sm"
                                )}
                            >
                                {/* Unread indicator */}
                                {!notification.is_read && (
                                    <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-orange-500 to-pink-500" />
                                )}

                                <div className="flex gap-3 p-4">
                                    {/* Icon */}
                                    <div
                                        className={cn(
                                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-active:scale-95",
                                            notification.is_read
                                                ? "bg-muted"
                                                : `bg-gradient-to-br ${gradient}`
                                        )}
                                    >
                                        <Icon
                                            className={cn(
                                                "h-5 w-5",
                                                notification.is_read ? "text-muted-foreground" : "text-white"
                                            )}
                                        />
                                    </div>

                                    {/* Content */}
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-start justify-between gap-2">
                                            <p
                                                className={cn(
                                                    "text-sm font-medium line-clamp-1",
                                                    !notification.is_read && "text-orange-500"
                                                )}
                                            >
                                                {notification.title}
                                            </p>
                                            {!notification.is_read && (
                                                <span className="h-2 w-2 shrink-0 rounded-full bg-orange-500 mt-1.5" />
                                            )}
                                        </div>
                                        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                                            {notification.message}
                                        </p>
                                        <p className="mt-2 text-[10px] text-muted-foreground/70">
                                            {formatDistanceToNow(new Date(notification.created_at), {
                                                addSuffix: true,
                                                locale: fr
                                            })}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
