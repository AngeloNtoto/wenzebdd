"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { PlusCircle, Moon, Sun, MessageCircle, Menu, X, ShoppingCart } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useCart } from "@/lib/context/cart-context"
import { Sheet, SheetTrigger } from "@/components/ui/sheet"
import { CartSheetContent } from "@/components/features/cart-sheet"

interface FloatingControlsProps {
    onChatbotToggle?: () => void
}

export function FloatingControls({ onChatbotToggle }: FloatingControlsProps) {
    const pathname = usePathname()
    const { theme, setTheme } = useTheme()
    const [isOpen, setIsOpen] = useState(false)
    const { itemCount } = useCart()

    // Don't show on login/register pages
    if (pathname.startsWith("/login") || pathname.startsWith("/register")) {
        return null
    }

    const shouldShowAddProduct = pathname !== "/produits/nouveau"

    const actions = [
        {
            id: "theme",
            label: "Changer le thème",
            icon: theme === "dark" ? Sun : Moon,
            onClick: () => setTheme(theme === "dark" ? "light" : "dark"),
            variant: "outline" as const,
        },
        ...(shouldShowAddProduct
            ? [
                {
                    id: "add-product",
                    label: "Vendre un produit",
                    icon: PlusCircle,
                    href: "/produits/nouveau",
                    variant: "outline" as const,
                },
            ]
            : []),
        {
            id: "cart",
            label: "Panier",
            icon: ShoppingCart,
            variant: "outline" as const,
            isCart: true,
        },
        {
            id: "chatbot",
            label: "Ouvrir Mosungi",
            icon: () => (
                <span className="relative flex items-center justify-center text-[2rem]">
                    <span role="img" aria-label="robot" className="drop-shadow-md">🤖</span>
                </span>
            ),
            onClick: () => {
                onChatbotToggle?.()
                setIsOpen(false)
            },
            variant: "outline" as const,
        },
    ]

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {/* Backdrop overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-[2px] -z-10 animate-in fade-in duration-300"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <div className="flex flex-col items-end gap-3">
                {/* Action Buttons - appear when menu is open */}
                {isOpen && (
                    <div className="flex flex-col gap-3 items-end">
                        {actions.map((action, index) => (
                            <div
                                key={action.id}
                                className="flex items-center gap-3 animate-in slide-in-from-bottom-2 fade-in zoom-in-95"
                                style={{
                                    animationDelay: `${index * 50}ms`,
                                    animationFillMode: "backwards",
                                }}
                            >
                                {/* Label */}
                                <div className="bg-background/95 backdrop-blur-md px-3 py-1.5 rounded-full shadow-lg border text-sm font-medium whitespace-nowrap">
                                    {action.label}
                                </div>

                                {/* Button */}
                                {action.isCart ? (
                                    <Sheet>
                                        <SheetTrigger asChild>
                                            <Button
                                                variant={action.variant}
                                                size="icon"
                                                className="h-12 w-12 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 relative"
                                            >
                                                <action.icon className="h-5 w-5" />
                                                {itemCount > 0 && (
                                                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                                                        {itemCount}
                                                    </span>
                                                )}
                                                <span className="sr-only">{action.label}</span>
                                            </Button>
                                        </SheetTrigger>
                                        <CartSheetContent />
                                    </Sheet>
                                ) : action.href ? (
                                    <Button
                                        asChild
                                        variant={action.variant}
                                        size="icon"
                                        className="h-12 w-12 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
                                    >
                                        <Link href={action.href} onClick={() => setIsOpen(false)}>
                                            <action.icon className="h-5 w-5" />
                                            <span className="sr-only">{action.label}</span>
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button
                                        variant={action.variant}
                                        size="icon"
                                        className="h-12 w-12 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
                                        onClick={action.onClick}
                                    >
                                        <action.icon className="h-5 w-5" />
                                        <span className="sr-only">{action.label}</span>
                                    </Button>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Main Toggle Button */}
                <Button
                    size="icon"
                    className={cn(
                        "h-11 w-11 mb-[40px] mr-[-7] rounded-full shadow-xl hover:shadow-2xl transition-all duration-500",
                        "bg-gradient-to-br from-primary via-primary to-primary/80",
                        "hover:scale-110 active:scale-95",
                        isOpen && "rotate-90 scale-110"
                    )}
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <div className="relative w-6 h-6">
                        <Menu
                            className={cn(
                                "absolute inset-1 h-6 w-6 transition-all duration-300",
                                isOpen ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
                            )}
                        />
                        <X
                            className={cn(
                                "absolute inset-1 h-6 w-6 transition-all duration-300",
                                isOpen ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-0 opacity-0"
                            )}
                        />
                    </div>
                    <span className="sr-only">{isOpen ? "Fermer le menu" : "Ouvrir le menu"}</span>
                </Button>
            </div>
        </div>
    )
}
