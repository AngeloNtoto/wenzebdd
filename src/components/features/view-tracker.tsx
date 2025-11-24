"use client"

import { useEffect } from "react"
import { incrementProductView } from "@/lib/api/products"

export function ViewTracker({ productId }: { productId: string }) {
    useEffect(() => {
        incrementProductView(productId)
    }, [productId])

    return null
}
