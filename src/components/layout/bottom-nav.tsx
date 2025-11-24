"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, LayoutGrid, ShoppingBag, MessageCircle, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { useMessages } from "@/lib/context/message-context"

export function BottomNav() {
    const pathname = usePathname();
    const { unreadCount } = useMessages()

    const links = [
        { href: "/", label: "Accueil", icon: Home },
        { href: "/produits", label: "Produits", icon: ShoppingBag },
        { href: "/categories", label: "Catégories", icon: LayoutGrid },
        { href: "/messages", label: "Messages", icon: MessageCircle, isMessage: true },
        { href: "/compte", label: "Compte", icon: User },
    ]

    return (
        <div className="fixed bottom-0 left-0 z-50 w-full border-t bg-background/80 backdrop-blur-lg md:hidden">
            <div className="grid h-16 grid-cols-5 items-center justify-items-center">
                {links.map(({ href, label, icon: Icon, isMessage }) => {
                    const isActive = pathname === href || (href !== "/" && pathname.startsWith(href))
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cn(
                                "flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors relative",
                                isActive ? "text-primary" : "text-muted-foreground hover:text-primary"
                            )}
                        >
                            <div className="relative">
                                <Icon className={cn("h-5 w-5", isActive && "stroke-[2.5px]")} />
                                {isMessage && unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-white animate-in zoom-in border border-background">
                                        {unreadCount}
                                    </span>
                                )}
                            </div>
                            <span className={isActive ? "font-semibold" : ""}>{label}</span>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}
