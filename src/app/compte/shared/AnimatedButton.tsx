"use client"

import { useState, useRef, MouseEvent } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, Check, X } from "lucide-react"
import { cn } from "@/lib/utils"

type ButtonState = "idle" | "loading" | "success" | "error"

interface AnimatedButtonProps {
  children: React.ReactNode
  onClick?: () => Promise<void> | void
  variant?: "default" | "outline" | "ghost" | "destructive" | "secondary"
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
  disabled?: boolean
  state?: ButtonState
  showStateIcon?: boolean
}

export function AnimatedButton({
  children,
  onClick,
  variant = "default",
  size = "default",
  className,
  disabled,
  state: externalState,
  showStateIcon = true,
}: AnimatedButtonProps) {
  const [internalState, setInternalState] = useState<ButtonState>("idle")
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([])
  const buttonRef = useRef<HTMLButtonElement>(null)

  const state = externalState || internalState

  const handleClick = async (e: MouseEvent<HTMLButtonElement>) => {
    if (!onClick || state === "loading") return

    // Create ripple effect
    const button = buttonRef.current
    if (button) {
      const rect = button.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const id = Date.now()

      setRipples((prev) => [...prev, { x, y, id }])

      // Remove ripple after animation
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id))
      }, 600)
    }

    // Handle async onClick
    if (onClick.constructor.name === "AsyncFunction") {
      try {
        setInternalState("loading")
        await onClick()
        setInternalState("success")
        setTimeout(() => setInternalState("idle"), 2000)
      } catch (error) {
        setInternalState("error")
        setTimeout(() => setInternalState("idle"), 2000)
      }
    } else {
      onClick()
    }
  }

  const getIcon = () => {
    if (!showStateIcon) return null

    switch (state) {
      case "loading":
        return <Loader2 className="h-4 w-4 animate-spin" />
      case "success":
        return <Check className="h-4 w-4" />
      case "error":
        return <X className="h-4 w-4" />
      default:
        return null
    }
  }

  const getStateVariant = () => {
    switch (state) {
      case "success":
        return "default"
      case "error":
        return "destructive"
      default:
        return variant
    }
  }

  return (
    <Button
      ref={buttonRef}
      variant={getStateVariant()}
      size={size}
      className={cn(
        "relative overflow-hidden transition-all duration-200",
        state === "success" && "bg-green-600 hover:bg-green-700",
        className
      )}
      onClick={handleClick}
      disabled={disabled || state === "loading"}
    >
      {/* Ripple effects */}
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="absolute h-5 w-5 animate-[ripple_0.6s_ease-out] rounded-full bg-white/30"
          style={{
            left: ripple.x - 10,
            top: ripple.y - 10,
          }}
        />
      ))}

      {/* Button content */}
      <span className="flex items-center gap-2">
        {getIcon()}
        {children}
      </span>
    </Button>
  )
}
