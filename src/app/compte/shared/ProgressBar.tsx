"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

interface ProgressBarProps {
  value: number // 0-100
  max?: number
  variant?: "linear" | "circular"
  size?: "sm" | "md" | "lg"
  gradient?: string
  showLabel?: boolean
  label?: string
  className?: string
}

export function ProgressBar({
  value,
  max = 100,
  variant = "linear",
  size = "md",
  gradient = "from-orange-500 to-pink-500",
  showLabel = true,
  label,
  className,
}: ProgressBarProps) {
  const [displayValue, setDisplayValue] = useState(0)
  const percentage = Math.min((value / max) * 100, 100)

  // Animate progress
  useEffect(() => {
    const timer = setTimeout(() => {
      setDisplayValue(percentage)
    }, 100)
    return () => clearTimeout(timer)
  }, [percentage])

  if (variant === "circular") {
    const sizeClasses = {
      sm: "h-16 w-16",
      md: "h-24 w-24",
      lg: "h-32 w-32",
    }

    const strokeWidth = size === "sm" ? 4 : size === "md" ? 6 : 8
    const radius = size === "sm" ? 28 : size === "md" ? 42 : 56
    const circumference = 2 * Math.PI * radius
    const offset = circumference - (displayValue / 100) * circumference

    return (
      <div className={cn("relative inline-flex items-center justify-center", sizeClasses[size], className)}>
        <svg className="h-full w-full -rotate-90 transform">
          {/* Background circle */}
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="none"
            className="text-muted"
          />
          {/* Progress circle */}
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            stroke="url(#gradient)"
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" className="text-orange-500" stopColor="currentColor" />
              <stop offset="100%" className="text-pink-500" stopColor="currentColor" />
            </linearGradient>
          </defs>
        </svg>
        {showLabel && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold">{Math.round(displayValue)}%</span>
            {label && <span className="text-xs text-muted-foreground">{label}</span>}
          </div>
        )}
      </div>
    )
  }

  // Linear variant
  const heightClasses = {
    sm: "h-2",
    md: "h-3",
    lg: "h-4",
  }

  return (
    <div className={cn("w-full space-y-2", className)}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between text-sm">
          {label && <span className="font-medium">{label}</span>}
          {showLabel && <span className="text-muted-foreground">{Math.round(displayValue)}%</span>}
        </div>
      )}
      <div className={cn("relative w-full overflow-hidden rounded-full bg-muted", heightClasses[size])}>
        <div
          className={cn(
            "h-full rounded-full bg-gradient-to-r transition-all duration-1000 ease-out",
            gradient
          )}
          style={{ width: `${displayValue}%` }}
        >
          {/* Shimmer effect */}
          <div className="h-full w-full animate-shimmer" />
        </div>
      </div>
    </div>
  )
}
