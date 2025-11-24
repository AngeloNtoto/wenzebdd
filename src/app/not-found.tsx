import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Search, Home } from "lucide-react"
import siteContent from "@/data/site-content.json"

export const dynamic = 'force-static'

export default function NotFound() {
    const { errors } = siteContent

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
            <div className="relative mb-8">
                <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
                <h1 className="relative text-9xl font-black text-primary/50">404</h1>
            </div>

            <h2 className="text-3xl font-bold tracking-tight mb-4">
                {errors.notFound.title}
            </h2>

            <p className="text-muted-foreground text-lg max-w-md mb-8">
                {errors.notFound.description}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg" className="gap-2">
                    <Link href="/">
                        <Home className="h-4 w-4" />
                        {errors.notFound.actions.home}
                    </Link>
                </Button>

                <Button asChild variant="outline" size="lg" className="gap-2">
                    <Link href="/produits">
                        <Search className="h-4 w-4" />
                        {errors.notFound.actions.search}
                    </Link>
                </Button>
            </div>
        </div>
    )
}
