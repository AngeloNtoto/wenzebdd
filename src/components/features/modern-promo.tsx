"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowRight, Clock, Flame, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Product } from "@/lib/api/products"

interface ModernPromoProps {
  products: Product[]
  className?: string
}

export function ModernPromo({ products, className }: ModernPromoProps) {
  const [timeLeft, setTimeLeft] = useState({ hours: 12, minutes: 45, seconds: 30 })
  const [currentIndex, setCurrentIndex] = useState(0)

  // Timer logic based on current product
  useEffect(() => {
    const calculateTimeLeft = () => {
      const currentProduct = products[currentIndex >= products.length ? 0 : currentIndex]
      if (!currentProduct?.promotion_ends_at) {
        return { hours: 0, minutes: 0, seconds: 0 }
      }

      const difference = new Date(currentProduct.promotion_ends_at).getTime() - new Date().getTime()
      
      if (difference > 0) {
        return {
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        }
      }
      return { hours: 0, minutes: 0, seconds: 0 }
    }

    // Initial calculation
    setTimeLeft(calculateTimeLeft())

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft())
    }, 1000)

    return () => clearInterval(timer)
  }, [currentIndex, products])

  // Auto-rotate on mobile only
  useEffect(() => {
    if (products.length <= 1) return
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % products.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [products.length])

  if (!products || products.length === 0) return null

  // Ensure currentIndex is valid
  const safeIndex = currentIndex >= products.length ? 0 : currentIndex
  const currentProduct = products[safeIndex]

  if (!currentProduct) return null

  // Calculate discount percentage if not provided
  const getDiscount = (p: Product) => {
    if (p.promotion_price && p.price) {
      return Math.round(((p.price - p.promotion_price) / p.price) * 100)
    }
    return 20 // Default fake discount for demo if not set
  }

  return (
    <div className={`w-full overflow-hidden rounded-xl bg-gradient-to-r from-red-600 via-orange-500 to-red-600 shadow-lg relative z-0 ${className}`}>
      <div className="flex flex-col md:flex-row">
        
        {/* Header / Timer Section */}
        <div className="flex flex-col justify-center p-3 md:w-1/3 md:p-6 text-white">
          <div className="flex items-center gap-2 mb-1 md:mb-2">
            <Flame className="h-5 w-5 md:h-6 md:w-6 fill-yellow-300 text-yellow-300 animate-pulse" />
            <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight italic">Flash Sale</h2>
          </div>
          <p className="text-white/90 mb-2 md:mb-4 text-xs md:text-sm font-medium">Offres limitées à ne pas manquer !</p>
          
          <div className="flex items-center gap-2 bg-black/20 backdrop-blur-sm rounded-lg p-1.5 md:p-2 w-fit">
            <Clock className="h-3 w-3 md:h-4 md:w-4" />
            <div className="flex gap-1 font-mono font-bold text-sm md:text-lg">
              <span className="bg-white/20 rounded px-1 md:px-1.5 min-w-[24px] md:min-w-[32px] text-center">
                {String(timeLeft.hours).padStart(2, '0')}
              </span>
              <span>:</span>
              <span className="bg-white/20 rounded px-1 md:px-1.5 min-w-[24px] md:min-w-[32px] text-center">
                {String(timeLeft.minutes).padStart(2, '0')}
              </span>
              <span>:</span>
              <span className="bg-white/20 rounded px-1 md:px-1.5 min-w-[24px] md:min-w-[32px] text-center">
                {String(timeLeft.seconds).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>

        {/* Products Carousel Section */}
        <div className="relative flex-1 bg-background/95 md:rounded-l-3xl p-3 md:p-6">
          <div className="relative h-[140px] sm:h-[180px] md:h-[200px] w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentProduct.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 flex gap-3 md:gap-4"
              >
                {/* Product Image */}
                <div className="relative w-1/3 h-full rounded-lg overflow-hidden border bg-white shrink-0">
                  {currentProduct.image ? (
                    <Image
                      src={currentProduct.image}
                      alt={currentProduct.title}
                      fill
                      className="object-contain p-1 md:p-2"
                      sizes="(max-width: 768px) 33vw, 200px"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-muted">
                      <span className="text-2xl md:text-4xl">📦</span>
                    </div>
                  )}
                  <Badge className="absolute top-1 left-1 md:top-2 md:left-2 bg-red-600 text-white font-bold border-2 border-white shadow-sm text-[10px] md:text-xs px-1 md:px-2">
                    -{getDiscount(currentProduct)}%
                  </Badge>
                </div>

                {/* Product Details */}
                <div className="flex-1 flex flex-col justify-between py-0.5 md:py-1 min-w-0">
                  <div>
                    <div className="flex items-start justify-between mb-1">
                      <Badge variant="outline" className="border-orange-500 text-orange-600 bg-orange-50 text-[10px] md:text-xs h-5 md:h-6">
                        Top Vente
                      </Badge>
                      <div className="flex gap-1">
                        {products.map((_, idx) => (
                          <div 
                            key={idx}
                            className={`h-1 w-1 md:h-1.5 md:w-1.5 rounded-full transition-colors ${
                              idx === currentIndex ? "bg-orange-500" : "bg-gray-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    
                    <h3 className="font-bold text-sm md:text-lg line-clamp-2 mb-1 md:mb-2 leading-tight" title={currentProduct.title}>
                      {currentProduct.title}
                    </h3>
                    
                    <div className="flex flex-wrap items-baseline gap-1.5 md:gap-2">
                      <span className="text-lg md:text-2xl font-black text-red-600">
                        {currentProduct.promotion_price 
                          ? currentProduct.promotion_price.toLocaleString() 
                          : Math.round(currentProduct.price * 0.8).toLocaleString()} 
                        {currentProduct.currency}
                      </span>
                      <span className="text-xs md:text-sm text-muted-foreground line-through">
                        {currentProduct.price.toLocaleString()} {currentProduct.currency}
                      </span>
                    </div>
                  </div>

                  <Button size="sm" className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700 text-white font-bold group h-8 md:h-10 text-xs md:text-sm" asChild>
                    <Link href={`/produits/${currentProduct.slug}`}>
                      J'en profite <ArrowRight className="ml-1 md:ml-2 h-3 w-3 md:h-4 md:w-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
