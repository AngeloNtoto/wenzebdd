'use client'

import { useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { AlertTriangle, RefreshCcw } from "lucide-react"
import siteContent from "@/data/site-content.json"
import "./globals.css"
import { Inter } from "next/font/google"

const inter = Inter({ subsets: ["latin"] })

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    const { errors } = siteContent

    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <html lang="fr">
            <body className={inter.className}>
                <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center bg-background text-foreground">
                    <div className="mb-8 p-6 rounded-full bg-destructive/10 text-destructive">
                        <AlertTriangle className="h-12 w-12" />
                    </div>

                    <h2 className="text-3xl font-bold tracking-tight mb-4">
                        {errors.serverError.title}
                    </h2>

                    <p className="text-muted-foreground text-lg max-w-md mb-8">
                        {errors.serverError.description}
                    </p>

                    <Button onClick={reset} size="lg" className="gap-2">
                        <RefreshCcw className="h-4 w-4" />
                        {errors.serverError.actions.retry}
                    </Button>
                </div>
            </body>
        </html>
    )
}
