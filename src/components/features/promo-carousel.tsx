"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Product } from "@/lib/api/products";

interface PromoCarouselProps {
  products: Product[];
}

export function PromoCarousel({ products }: PromoCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (products.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % products.length);
    }, 5000); // Change every 5 seconds

    return () => clearInterval(interval);
  }, [products.length]);

  if (!products || products.length === 0) return null;

  const currentProduct = products[currentIndex];

  return (
    <div className="w-full bg-gradient-to-r from-orange-500/10 via-primary/10 to-blue-500/10 border-b border-border/50">
      <div className="container mx-auto px-4 py-3">
        <div className="relative overflow-hidden rounded-xl bg-card/50 backdrop-blur-sm border border-primary/20 shadow-sm">
          <div className="flex items-center justify-between p-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentProduct.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col sm:flex-row items-center gap-4 w-full p-2"
              >
                {/* Image */}
                <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-lg border bg-muted">
                  {currentProduct.image ? (
                    <Image
                      src={currentProduct.image}
                      alt={currentProduct.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <span className="text-2xl">📦</span>
                    </div>
                  )}
                  <div className="absolute top-0 left-0 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-br-lg">
                    PROMO
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <h3 className="font-bold text-sm sm:text-base truncate max-w-[200px] sm:max-w-md">
                      {currentProduct.title}
                    </h3>
                    <Badge variant="secondary" className="bg-red-100 text-red-600 hover:bg-red-100 text-xs">
                      <Sparkles className="h-3 w-3 mr-1 fill-current" />
                      Offre limitée
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-center sm:justify-start gap-3 text-sm">
                    {currentProduct.promotion_price ? (
                      <>
                        <span className="font-bold text-lg text-red-600">
                          {currentProduct.promotion_price.toLocaleString()} {currentProduct.currency}
                        </span>
                        <span className="text-muted-foreground line-through decoration-red-500/50">
                          {currentProduct.price.toLocaleString()} {currentProduct.currency}
                        </span>
                      </>
                    ) : (
                      <span className="font-bold text-lg text-primary">
                        {currentProduct.price.toLocaleString()} {currentProduct.currency}
                      </span>
                    )}
                  </div>
                </div>

                {/* CTA */}
                <div className="shrink-0">
                  <Button size="sm" className="rounded-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white border-0 shadow-md" asChild>
                    <Link href={`/produits/${currentProduct.slug}`}>
                      Voir l'offre <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Indicators */}
            {products.length > 1 && (
              <div className="absolute bottom-2 right-1/2 translate-x-1/2 sm:right-4 sm:translate-x-0 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 flex gap-1">
                {products.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-1.5 w-1.5 rounded-full transition-all ${
                      idx === currentIndex ? "bg-primary w-3" : "bg-primary/20"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
