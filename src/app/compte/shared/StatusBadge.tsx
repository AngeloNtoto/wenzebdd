"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type StatusType =
  | "success"
  | "warning"
  | "error"
  | "info"
  | "pending"
  | "active"
  | "inactive"

interface StatusBadgeProps {
  status: StatusType
  label?: string
  variant?: "solid" | "outline" | "soft"
  pulse?: boolean
  className?: string
}

const statusConfig: Record<
  StatusType,
  { label: string; className: string; pulseColor: string }
> = {
  success: {
    label: "Succès",
    className: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
    pulseColor: "bg-green-500",
  },
  warning: {
    label: "Attention",
    className: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20",
    pulseColor: "bg-yellow-500",
  },
  error: {
    label: "Erreur",
    className: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
    pulseColor: "bg-red-500",
  },
  info: {
    label: "Info",
    className: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
    pulseColor: "bg-blue-500",
  },
  pending: {
    label: "En attente",
    className: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20",
    pulseColor: "bg-orange-500",
  },
  active: {
    label: "Actif",
    className: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
    pulseColor: "bg-green-500",
  },
  inactive: {
    label: "Inactif",
    className: "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20",
    pulseColor: "bg-gray-500",
  },
}

export function StatusBadge({
  status,
  label,
  variant = "soft",
  pulse = false,
  className,
}: StatusBadgeProps) {
  const config = statusConfig[status]
  const displayLabel = label || config.label

  return (
    <div className="relative inline-flex items-center">
      {/* Pulse indicator */}
      {pulse && (
        <span className="absolute -left-1 flex h-3 w-3">
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
              config.pulseColor
            )}
          />
          <span
            className={cn(
              "relative inline-flex h-3 w-3 rounded-full",
              config.pulseColor
            )}
          />
        </span>
      )}

      <Badge
        variant="outline"
        className={cn(
          "border font-medium transition-all duration-200",
          config.className,
          pulse && "ml-4",
          variant === "solid" &&
            "border-transparent shadow-sm",
          variant === "outline" &&
            "bg-transparent",
          className
        )}
      >
        {displayLabel}
      </Badge>
    </div>
  )
}
