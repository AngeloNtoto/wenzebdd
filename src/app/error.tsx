'use client'

import { useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { AlertTriangle, Home, RefreshCcw } from "lucide-react"
import siteContent from "@/data/site-content.json"
import Link from "next/link"

export default function Error({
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
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
            <div className="mb-8 p-6 rounded-full bg-destructive/10 text-destructive">
                <AlertTriangle className="h-12 w-12" />
            </div>

            <h2 className="text-3xl font-bold tracking-tight mb-4">
                {errors.serverError.title}
            </h2>

            <p className="text-muted-foreground text-lg max-w-md mb-8">
                {errors.serverError.description}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
                <Button onClick={reset} size="lg" className="gap-2">
                    <RefreshCcw className="h-4 w-4" />
                    {errors.serverError.actions.retry}
                </Button>

                <Button asChild variant="outline" size="lg" className="gap-2">
                    <Link href="/">
                        <Home className="h-4 w-4" />
                        {errors.serverError.actions.home}
                    </Link>
                </Button>
            </div>
        </div>
    )
}
