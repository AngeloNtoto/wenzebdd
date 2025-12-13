"use client"

import Image from "next/image"
import Link from "next/link"
import { MapPin, Heart } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LikeButton } from "@/components/features/like-button"
import { UserAvatar } from "@/components/ui/user-avatar"

interface ProductListCardProps {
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
        description?: string
        seller?: {
            name: string
            avatar: string
            role?: string
        }
    }
}

export function ProductListCard({ product }: ProductListCardProps) {
    return (
        <Link href={`/produits/${product.slug}`}>
            <Card className="flex flex-col sm:flex-row gap-4 p-4 hover:shadow-lg transition-shadow border-border">
                {/* Image */}
                <div className="relative w-full sm:w-48 h-48 sm:h-32 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {product.image ? (
                        <Image
                            src={product.image}
                            alt={product.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, 192px"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-muted">
                            <span className="text-4xl text-muted-foreground/30">📦</span>
                        </div>
                    )}
                    {product.isNew && (
                        <Badge className="absolute left-2 top-2 bg-primary text-primary-foreground shadow-md text-xs">
                            Nouveau
                        </Badge>
                    )}
                    {/* Like Button */}
                    <div className="absolute right-2 top-2">
                        <LikeButton
                            productId={product.id}
                            initialLiked={product.is_liked}
                        />
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col justify-between gap-2 min-w-0">
                    <div className="space-y-2">
                        <h3 className="font-semibold text-lg text-foreground line-clamp-2 hover:text-primary transition-colors">
                            {product.title}
                        </h3>
                        
                        {product.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2">
                                {product.description.replace(/<[^>]*>/g, '')}
                            </p>
                        )}

                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span className="line-clamp-1">{product.location}</span>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-2 border-t">
                        <div>
                            <div className="font-bold text-xl text-primary">
                                {product.price.toLocaleString()} {product.currency}
                            </div>
                        </div>
                        
                        {product.seller && (
                            <div className="flex items-center gap-2">
                                <UserAvatar
                                    user={{
                                        full_name: product.seller.name,
                                        avatar_url: product.seller.avatar,
                                        role: product.seller.role
                                    }}
                                    size="sm"
                                    className="h-8 w-8"
                                />
                                <span className="text-sm text-muted-foreground hidden sm:block">
                                    {product.seller.name}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </Card>
        </Link>
    )
}
