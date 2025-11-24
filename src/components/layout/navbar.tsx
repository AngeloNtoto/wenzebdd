"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Search, ShoppingCart, User, MessageCircle, ShieldAlert } from "lucide-react"
import { ModeToggle } from "@/components/mode-toggle"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CartSheet } from "@/components/features/cart-sheet"
import { usePathname } from "next/navigation"
import { useMessages } from "@/lib/context/message-context"
import { NotificationsDropdown } from "@/components/features/notifications-dropdown"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import Image from "next/image"


export function Navbar() {
    const pathname = usePathname()
    const { unreadCount } = useMessages()
    const [isAdmin, setIsAdmin] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        async function checkAdmin() {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('is_admin')
                    .eq('id', user.id)
                    .single()

                if (profile?.is_admin) {
                    setIsAdmin(true)
                }
            }
        }
        checkAdmin()
    }, [])

    return (
        <header className="sticky top-0 z-50 hidden w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:block">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2">
                    <div className="relative h-20 w-30 aspect-[3/1]">
                        <Image
                            src="/logo/logo_paner_orange.png"
                            alt="Wenzebdd Logo"
                            className="object-contain"
                            fill
                            sizes="(max-width: 768px) 120px, 150px"
                            priority
                        />
                    </div>
                </Link>

                {/* Navigation Links */}
                <nav className="flex items-center gap-6 ml-6">
                    <Link href="/produits" className={cn(
                        "text-sm font-medium transition-colors hover:text-primary",
                        pathname.startsWith("/produits") ? "text-foreground" : "text-muted-foreground"
                    )}>
                        Produits
                    </Link>
                    <Link href="/categories" className={cn(
                        "text-sm font-medium transition-colors hover:text-primary",
                        pathname.startsWith("/categories") ? "text-foreground" : "text-muted-foreground"
                    )}>
                        Catégories
                    </Link>
                    {isAdmin && (
                        <Link href="/admin" className="flex items-center gap-1 text-sm font-bold text-orange-600 animate-pulse">
                            <span className="text-lg">🔥</span> Admin
                        </Link>
                    )}
                </nav>

                {/* Search Bar */}
                <div className="mx-4 flex-1 max-w-md">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Rechercher un produit..."
                            className="w-full bg-background pl-8 md:w-[300px] lg:w-[400px]"
                        />
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-4">
                    <ModeToggle />

                    <NotificationsDropdown />

                    <CartSheet />

                    <Button variant="ghost" size="icon" asChild className="relative">
                        <Link href="/messages">
                            <MessageCircle className="h-5 w-5" />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white animate-in zoom-in">
                                    {unreadCount}
                                </span>
                            )}
                            <span className="sr-only">Messages</span>
                        </Link>
                    </Button>

                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/compte">
                            <User className="h-5 w-5" />
                            <span className="sr-only">Compte</span>
                        </Link>
                    </Button>

                    <Button asChild>
                        <Link href="/produits/nouveau">
                            Vendre
                        </Link>
                    </Button>
                </div>
            </div>
        </header>
    )
}
