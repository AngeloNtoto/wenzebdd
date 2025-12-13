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
            <div className="container mx-auto flex h-20 items-center justify-between px-6">
                {/* Logo & Brand */}
                <div className="flex items-center gap-8">
                    <Link href="/accueil" className="flex items-center gap-2 group">
                        <div className="relative h-12 w-32 transition-transform duration-300 group-hover:scale-105">
                            <Image
                                src="/logo/logo_paner_orange.png"
                                alt="Wenzebdd Logo"
                                className="object-contain"
                                fill
                                sizes="150px"
                                priority
                            />
                        </div>
                    </Link>

                    {/* Navigation Links - Clean & Professional */}
                    <nav className="hidden lg:flex items-center gap-8">
                        <Link href="/produits" className={cn(
                            "text-sm font-medium transition-colors hover:text-primary relative py-2",
                            pathname.startsWith("/produits") 
                                ? "text-primary after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-primary" 
                                : "text-muted-foreground hover:text-foreground"
                        )}>
                            Produits
                        </Link>
                        <Link href="/categories" className={cn(
                            "text-sm font-medium transition-colors hover:text-primary relative py-2",
                            pathname.startsWith("/categories") 
                                ? "text-primary after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-primary" 
                                : "text-muted-foreground hover:text-foreground"
                        )}>
                            Catégories
                        </Link>
                        {isAdmin && (
                            <Link href="/admin" className="flex items-center gap-1.5 text-sm font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-100 animate-pulse">
                                <span>🔥</span> Admin
                            </Link>
                        )}
                    </nav>
                </div>

                {/* Search Bar - Centered & Refined */}
                <div className="flex-1 max-w-md mx-8">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <Input
                            type="search"
                            placeholder="Rechercher à Bandundu..."
                            className="w-full bg-muted/50 border-transparent pl-10 h-10 rounded-full focus:bg-background focus:border-primary/20 transition-all focus:ring-2 focus:ring-primary/10 hover:bg-muted"
                        />
                    </div>
                </div>

                {/* Actions - Prioritized & Grouped */}
                <div className="flex items-center gap-3">
                    {/* Primary Actions Group */}
                    <div className="flex items-center gap-1 border-r pr-3 mr-1 border-border/50">
                        <Button variant="ghost" size="icon" asChild className="relative hover:bg-primary/10 hover:text-primary transition-colors h-10 w-10">
                            <Link href="/messages" title="Messages">
                                <MessageCircle className="h-5 w-5" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-background animate-in zoom-in">
                                        {unreadCount}
                                    </span>
                                )}
                            </Link>
                        </Button>
                        
                        <div className="relative">
                           <NotificationsDropdown />
                           {/* Badge logic is handled inside dropdown, assuming it has one. If not, we might need to wrappers it. 
                               But looking at previous file, it seems self-contained. */}
                        </div>
                    </div>

                    {/* Secondary Actions */}
                    <div className="flex items-center gap-2">
                        <Link href="/compte">
                             <Button variant="ghost" className="hidden lg:flex items-center gap-2 font-medium">
                                <User className="h-4 w-4" />
                                <span>Compte</span>
                             </Button>
                             <Button variant="ghost" size="icon" className="lg:hidden">
                                <User className="h-5 w-5" />
                             </Button>
                        </Link>

                        <CartSheet />

                        <Button asChild className="ml-2 font-bold shadow-sm bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 border-none">
                            <Link href="/produits/nouveau">
                                Vendre
                            </Link>
                        </Button>
                        
                        <div className="ml-2">
                            <ModeToggle />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    )
}
