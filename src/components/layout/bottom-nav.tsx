"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, ShoppingBag, Plus, Bell, User, MessageCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useMessages } from "@/lib/context/message-context"
import { createClient } from "@/lib/supabase/client"
import { getUnreadNotificationCount } from "@/lib/api/notifications"

interface NavItem {
    id: string
    label: string
    href: string
    icon: React.ElementType
    badge?: number
    isCenter?: boolean
}

export function BottomNav() {
    const pathname = usePathname()
    const { unreadCount: messageCount } = useMessages()
    const [notificationCount, setNotificationCount] = useState(0)
    const supabase = createClient()

    // Load notification count
    useEffect(() => {
        async function loadNotificationCount() {
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (user) {
                    const count = await getUnreadNotificationCount(user.id)
                    setNotificationCount(count)
                }
            } catch (error) {
                console.error("Error loading notification count:", error)
            }
        }

        loadNotificationCount()

        // Subscribe to realtime notifications
        const channel = supabase
            .channel('bottom-nav-notifications')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'notifications'
                },
                () => loadNotificationCount()
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [supabase])

    // Don't show on login/register/admin pages
    if (
        pathname.startsWith("/login") ||
        pathname.startsWith("/register") ||
        pathname.startsWith("/admin") ||
        pathname.startsWith("/forgot-password") ||
        pathname.startsWith("/reset-password")
    ) {
        return null
    }

    const navItems: NavItem[] = [
        {
            id: "home",
            label: "Accueil",
            href: "/",
            icon: Home,
        },
        {
            id: "products",
            label: "Produits",
            href: "/produits",
            icon: ShoppingBag,
        },
        {
            id: "sell",
            label: "Vendre",
            href: "/produits/nouveau",
            icon: Plus,
            isCenter: true,
        },
        {
            id: "notifications",
            label: "Notifs",
            href: "/compte",
            icon: Bell,
            badge: notificationCount,
        },
        {
            id: "account",
            label: "Compte",
            href: "/compte",
            icon: User,
        },
    ]

    const isActive = (href: string, id: string) => {
        if (id === "home") return pathname === "/"
        if (id === "products") return pathname.startsWith("/produits") && pathname !== "/produits/nouveau"
        if (id === "sell") return pathname === "/produits/nouveau"
        return pathname.startsWith(href)
    }

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
            {/* Glass background */}
            <div className="absolute inset-0 bg-background/80 backdrop-blur-xl border-t border-border/50" />
            
            {/* Safe area padding for iOS */}
            <div className="relative flex items-end justify-around px-2 pb-safe">
                {navItems.map((item) => {
                    const Icon = item.icon
                    const active = isActive(item.href, item.id)

                    if (item.isCenter) {
                        return (
                            <Link
                                key={item.id}
                                href={item.href}
                                className="relative flex flex-col items-center -mt-5"
                            >
                                {/* Center button with gradient */}
                                <div
                                    className={cn(
                                        "flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all duration-300",
                                        "bg-gradient-to-br from-orange-500 via-orange-500 to-pink-500",
                                        "hover:shadow-xl hover:scale-105 active:scale-95",
                                        active && "ring-4 ring-orange-500/30"
                                    )}
                                >
                                    <Icon className="h-6 w-6 text-white" strokeWidth={2.5} />
                                </div>
                                <span className={cn(
                                    "mt-1 text-[10px] font-medium",
                                    active ? "text-orange-500" : "text-muted-foreground"
                                )}>
                                    {item.label}
                                </span>
                            </Link>
                        )
                    }

                    return (
                        <Link
                            key={item.id}
                            href={item.href}
                            className="relative flex flex-col items-center py-2 px-3 min-w-[60px]"
                        >
                            <div className="relative">
                                <div
                                    className={cn(
                                        "flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300",
                                        active
                                            ? "bg-gradient-to-br from-orange-500/20 to-pink-500/20"
                                            : "hover:bg-muted/50"
                                    )}
                                >
                                    <Icon
                                        className={cn(
                                            "h-5 w-5 transition-colors duration-300",
                                            active ? "text-orange-500" : "text-muted-foreground"
                                        )}
                                        strokeWidth={active ? 2.5 : 2}
                                    />
                                </div>

                                {/* Badge */}
                                {item.badge && item.badge > 0 && (
                                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm animate-in zoom-in duration-200">
                                        {item.badge > 9 ? "9+" : item.badge}
                                    </span>
                                )}
                            </div>

                            <span
                                className={cn(
                                    "mt-0.5 text-[10px] font-medium transition-colors duration-300",
                                    active ? "text-orange-500" : "text-muted-foreground"
                                )}
                            >
                                {item.label}
                            </span>

                            {/* Active indicator */}
                            {active && (
                                <div className="absolute -bottom-0 left-1/2 -translate-x-1/2 h-1 w-8 rounded-full bg-gradient-to-r from-orange-500 to-pink-500" />
                            )}
                        </Link>
                    )
                })}
            </div>
        </nav>
    )
}
