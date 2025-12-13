"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Search, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface SearchBarProps {
    className?: string
}

export function SearchBar({ className }: SearchBarProps) {
    const [query, setQuery] = useState("")
    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        if (query.trim()) {
            startTransition(() => {
                router.push(`/produits?search=${encodeURIComponent(query.trim())}`)
            })
        }
    }

    return (
        <form onSubmit={handleSearch} className={`relative w-full max-w-md ${className || ""}`}>
            <div className="relative group">
                <div className="absolute -inset-1 rounded-lg bg-gradient-to-r from-yellow-400 to-pink-600 opacity-25 blur transition duration-1000 group-hover:opacity-75"></div>
                <div className="relative flex items-center bg-background rounded-lg shadow-xl overflow-hidden">
                    <Search className="absolute left-4 h-5 w-5 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Que cherchez-vous aujourd'hui ?"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="h-14 w-full border-0 bg-transparent pl-12 text-foreground placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                    <Button
                        type="submit"
                        className="h-10 m-2 rounded-md px-6"
                        size="sm"
                        disabled={!query.trim() || isPending}
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Recherche...
                            </>
                        ) : (
                            "Rechercher"
                        )}
                    </Button>
                </div>
            </div>
        </form>
    )
}
