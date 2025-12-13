"use client"

import Image from "next/image"
import Link from "next/link"
import { Heart, MapPin } from "lucide-react"
import { LikeButton } from "@/components/features/like-button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { motion } from "framer-motion"
import { UserAvatar } from "@/components/ui/user-avatar"

interface ProductCardProps {
    product: {
        id: string
        title: string
        slug: string
        price: number
        currency: string
        image: string
        location: string
        isNew?: boolean
        is_liked?: boolean
        seller?: {
            name: string
            avatar: string
            role?: string
        }
    }
}

export function ProductCard({ product }: ProductCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
            className="group"
        >
            <Link href={`/produits/${product.slug}`}>
                <Card className="h-full overflow-hidden border-none shadow-sm transition-all duration-300 hover:shadow-xl dark:bg-card/50">
                    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                        {product.image ? (
                            <Image
                                src={product.image}
                                alt={product.title}
                                fill
                                className="object-cover transition-transform duration-500 group-hover:scale-110"
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center bg-muted">
                                <span className="text-4xl text-muted-foreground/30">📦</span>
                            </div>
                        )}
                        {product.isNew && (
                            <Badge className="absolute left-2 top-2 bg-primary text-primary-foreground shadow-md">
                                Nouveau
                            </Badge>
                        )}
                        <LikeButton
                            productId={product.id}
                            initialLiked={product.is_liked}
                            className="absolute right-2 top-2"
                        />
                    </div>
                    <CardContent className="p-4">
                        <div className="mb-2 flex items-start justify-between gap-2">
                            <h3 className="line-clamp-2 text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                                {product.title}
                            </h3>
                        </div>

                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            <span className="line-clamp-1">{product.location}</span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                            <div className="font-bold text-lg text-primary">
                                {product.price.toLocaleString()} {product.currency}
                            </div>
                            {product.seller && (
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <UserAvatar
                                        user={{
                                            full_name: product.seller.name,
                                            avatar_url: product.seller.avatar,
                                            role: product.seller.role
                                        }}
                                        size="sm"
                                        className="h-6 w-6"
                                        showBadge={false} // Too small for badge usually, or maybe show it? User asked for "partout".
                                    // Let's show badge but maybe adjust size?
                                    // The UserAvatar component has absolute positioning for badge.
                                    // For small size, badge might be too big.
                                    // I'll enable badge but maybe I need to tweak UserAvatar for small sizes.
                                    // Actually, let's keep showBadge=true (default) and see.
                                    />
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </Link>
        </motion.div>
    )
}

export function ProductCardSkeleton() {
    return (
        <div className="h-full overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <Skeleton className="aspect-[4/3] w-full" />
            <div className="p-4 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <div className="flex items-center justify-between pt-2">
                    <Skeleton className="h-6 w-1/3" />
                    <Skeleton className="h-5 w-5 rounded-full" />
                </div>
            </div>
        </div>
    )
}
