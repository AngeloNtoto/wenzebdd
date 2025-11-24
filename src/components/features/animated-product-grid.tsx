"use client"

import { motion } from "framer-motion"
import { ProductCard } from "@/components/features/product-card"

interface AnimatedProductGridProps {
    products: any[]
}

export function AnimatedProductGrid({ products }: AnimatedProductGridProps) {
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    }

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    }

    return (
        <motion.div
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
            variants={container}
            initial="hidden"
            animate="show"
        >
            {products.map((product) => (
                <motion.div key={product.id} variants={item}>
                    <ProductCard product={product} />
                </motion.div>
            ))}
        </motion.div>
    )
}
