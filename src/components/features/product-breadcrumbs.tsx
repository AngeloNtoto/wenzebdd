"use client"

import Link from "next/link"
import { ChevronRight, Home } from "lucide-react"
import { cn } from "@/lib/utils"
import { BreadcrumbList, WithContext } from "schema-dts"
import { JsonLd } from "@/components/seo/json-ld"

interface BreadcrumbItem {
  label: string
  href: string
}

interface ProductBreadcrumbsProps {
  items?: BreadcrumbItem[]
  className?: string
}

export function ProductBreadcrumbs({ items = [], className }: ProductBreadcrumbsProps) {
  const breadcrumbs: BreadcrumbItem[] = [
    { label: "Accueil", href: "/" },
    { label: "Produits", href: "/produits" },
    ...items,
  ]

  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://wenzebdd.vercel.app";

  const breadcrumbSchema: WithContext<BreadcrumbList> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: `${APP_URL}${item.href}`
    }))
  }

  return (
    <nav aria-label="Breadcrumb" className={cn("flex items-center gap-2 text-sm", className)}>
      <JsonLd data={breadcrumbSchema} />
      <Link 
        href="/" 
        className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
        title="Retour à l'accueil"
      >
        <Home className="h-4 w-4" />
      </Link>
      
      {breadcrumbs.slice(1).map((item, index) => {
        const isLast = index === breadcrumbs.length - 2
        
        return (
          <div key={item.href} className="flex items-center gap-2">
            <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
            {isLast ? (
              <span className="font-medium text-foreground" aria-current="page">
                {item.label}
              </span>
            ) : (
              <Link
                href={item.href}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {item.label}
              </Link>
            )}
          </div>
        )
      })}
    </nav>
  )
}
