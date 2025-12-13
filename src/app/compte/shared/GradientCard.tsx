"use client"

import { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface GradientCardProps {
  children: ReactNode
  variant?: "glass" | "solid" | "gradient"
  gradient?: string
  className?: string
  hover?: boolean
}

export function GradientCard({
  children,
  variant = "glass",
  gradient = "from-orange-500/10 via-pink-500/10 to-purple-500/10",
  className,
  hover = true,
}: GradientCardProps) {
  const variants = {
    glass: cn(
      "backdrop-blur-md bg-white/40 dark:bg-black/20",
      "border border-white/20 dark:border-white/10",
      "shadow-xl"
    ),
    solid: "bg-card border border-border",
    gradient: cn(
      "bg-gradient-to-br",
      gradient,
      "border border-white/20 dark:border-white/10"
    ),
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl p-6 transition-all duration-300",
        variants[variant],
        hover && "hover:shadow-2xl hover:-translate-y-1",
        className
      )}
    >
      {/* Animated gradient background */}
      {variant === "glass" && (
        <div
          className={cn(
            "absolute inset-0 -z-10 bg-gradient-to-br opacity-50",
            gradient,
            "animate-gradient bg-[length:200%_200%]"
          )}
        />
      )}

      {/* Border gradient effect */}
      <div
        className={cn(
          "absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br opacity-0 blur-xl transition-opacity duration-300",
          gradient,
          hover && "group-hover:opacity-20"
        )}
      />

      {children}
    </div>
  )
}
