"use client"

import Link from "next/link"
import { PlusCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { usePathname } from "next/navigation"

export function FloatingActionButton() {
    const pathname = usePathname()

    // Don't show on the "New Product" page itself or login/register
    if (pathname === "/produits/nouveau" || pathname.startsWith("/login") || pathname.startsWith("/register")) {
        return null
    }

    return (
        <div className="fixed bottom-6 right-6 z-50">
            <Button
                asChild
                size="icon"
                className="h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-shadow duration-300"
            >
                <Link href="/produits/nouveau">
                    {/* Icône assistant virtuel Mosungi à côté du + */}
                    <span className="relative flex items-center justify-center">
                        <PlusCircle className="h-8 w-8 mr-1" />
                        <svg className="h-6 w-6 text-primary absolute right-0 bottom-0" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="16" cy="16" r="15" fill="#F3F4F6" stroke="#E5E7EB" strokeWidth="2" />
                            <rect x="8" y="10" width="16" height="10" rx="5" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
                            <circle cx="12" cy="15" r="1.5" fill="#3B82F6" />
                            <circle cx="20" cy="15" r="1.5" fill="#3B82F6" />
                            <rect x="13" y="19" width="6" height="1.5" rx="0.75" fill="#A7F3D0" />
                            <rect x="11" y="7" width="10" height="3" rx="1.5" fill="#3B82F6" />
                        </svg>
                    </span>
                    <span className="sr-only">Vendre un produit</span>
                </Link>
            </Button>
        </div>
    )
}
