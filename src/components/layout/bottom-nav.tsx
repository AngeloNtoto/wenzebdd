"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, ShoppingBag, Plus, Bell, User, MessageCircle, LayoutGrid } from "lucide-react"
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
    const [isMenuOpen, setIsMenuOpen] = useState(false)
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

    // Secondary items for the Menu Sheet/Drawer
    const menuItems: NavItem[] = [
         {
            id: "categories",
            label: "Catégories",
            href: "/categories",
            icon: LayoutGrid,
        },
        {
            id: "notifications",
            label: "Notifs",
            href: "/compte?tab=notifications", // Assuming query param or just link to account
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

    // Main bar items (Max 5 slots)
    const mainItems: NavItem[] = [
        {
            id: "home",
            label: "Accueil",
            href: "/accueil",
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
            id: "messages",
            label: "Messages",
            href: "/messages",
            icon: MessageCircle,
            badge: messageCount,
        },
    ]

    const isActive = (href: string, id: string) => {
        if (id === "home") return pathname === "/accueil"
        if (id === "products") return pathname.startsWith("/produits") && pathname !== "/produits/nouveau"
        if (id === "sell") return pathname === "/produits/nouveau"
        if (id === "messages") return pathname.startsWith("/messages")
        // Check menu items
        if (id === "categories") return pathname.startsWith("/categories")
        if (id === "account") return pathname.startsWith("/compte")
        return pathname.startsWith(href)
    }

    // Check if any menu item is active to highlight the Menu button
    const isMenuActive = menuItems.some(item => isActive(item.href, item.id))
    // Calculate total badges for menu
    const menuBadgeCount = (notificationCount || 0)

    return (
        <>
            <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/90 backdrop-blur-lg border-t border-border/50 pb-safe shadow-[0_-5px_10px_rgba(0,0,0,0.02)]">
                <div className="flex items-end justify-around px-2 h-14">
                    {mainItems.map((item) => {
                        const Icon = item.icon
                        const active = isActive(item.href, item.id)

                        if (item.isCenter) {
                            return (
                                <Link
                                    key={item.id}
                                    href={item.href}
                                    className="relative flex flex-col items-center -mt-6 group z-20"
                                >
                                    <div
                                        className={cn(
                                            "flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-transform duration-200",
                                            "bg-primary text-primary-foreground",
                                            "group-active:scale-95"
                                        )}
                                    >
                                        <Icon className="h-6 w-6" />
                                    </div>
                                    <span className="mt-1 text-[10px] font-medium text-muted-foreground group-active:text-primary">
                                        Vendre
                                    </span>
                                </Link>
                            )
                        }

                        return (
                            <Link
                                key={item.id}
                                href={item.href}
                                className={cn(
                                    "relative flex flex-col items-center justify-center py-1 px-1 min-w-[50px] h-full transition-colors z-10",
                                    active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <div className="relative">
                                    <Icon className={cn("h-5 w-5 mb-0.5", active && "stroke-[2.5px]")} />
                                    
                                    {/* Tiny Badge */}
                                    {item.badge !== undefined && item.badge > 0 && (
                                        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-600 text-[9px] font-bold text-white ring-2 ring-background">
                                            {item.badge > 9 ? "9+" : item.badge}
                                        </span>
                                    )}
                                </div>
                                <span className="text-[10px] font-medium line-clamp-1">
                                    {item.label}
                                </span>
                            </Link>
                        )
                    })}

                    {/* Menu Button (Drawer Trigger) */}
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className={cn(
                            "relative flex flex-col items-center justify-center py-1 px-1 min-w-[50px] h-full transition-colors z-10 focus:outline-none",
                            (isMenuActive || isMenuOpen) ? "text-primary" : "text-muted-foreground hover:text-foreground"
                        )}
                        aria-label="Menu"
                    >
                        <div className="relative">
                            <LayoutGrid className={cn("h-5 w-5 mb-0.5", (isMenuActive || isMenuOpen) && "stroke-[2.5px]")} />
                             
                             {/* Menu Badge */}
                             {menuBadgeCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-600 text-[9px] font-bold text-white ring-2 ring-background">
                                    {menuBadgeCount > 9 ? "+" : menuBadgeCount}
                                </span>
                            )}
                        </div>
                        <span className="text-[10px] font-medium">
                            Menu
                        </span>
                    </button>
                </div>
            </nav>

            {/* Menu Drawer / Overlay */}
            {isMenuOpen && (
                <>
                    <div 
                        className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[1px] md:hidden"
                        onClick={() => setIsMenuOpen(false)}
                    />
                    <div className="fixed bottom-20 right-4 z-[70] w-52 rounded-2xl border bg-popover/95 backdrop-blur-xl p-2 shadow-2xl md:hidden animate-in slide-in-from-bottom-10 zoom-in-95 duration-200 ring-1 ring-border/50">
                        <div className="grid gap-1">
                            {menuItems.map((item) => {
                                const Icon = item.icon
                                const active = isActive(item.href, item.id)
                                return (
                                    <Link
                                        key={item.id}
                                        href={item.href}
                                        onClick={() => setIsMenuOpen(false)}
                                        className={cn(
                                            "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                                            active ? "bg-primary/10 text-primary" : "hover:bg-muted text-foreground"
                                        )}
                                    >
                                        <div className="relative">
                                            <Icon className="h-4 w-4" />
                                            {item.badge !== undefined && item.badge > 0 && (
                                                <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-popover" />
                                            )}
                                        </div>
                                        {item.label}
                                        {item.badge !== undefined && item.badge > 0 && (
                                            <span className="ml-auto text-xs font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                )
                            })}
                        </div>
                    </div>
                </>
            )}
        </>
    )
}
