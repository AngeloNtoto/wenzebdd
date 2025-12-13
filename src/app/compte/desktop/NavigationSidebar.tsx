"use client"

import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface NavItem {
  id: string
  label: string
  icon: LucideIcon
  badge?: number
  active?: boolean
}

interface NavigationSidebarProps {
  items: NavItem[]
  activeItem: string
  onItemClick: (id: string) => void
  className?: string
}

export function NavigationSidebar({
  items,
  activeItem,
  onItemClick,
  className,
}: NavigationSidebarProps) {
  return (
    <nav className={cn("space-y-2", className)}>
      {items.map((item) => {
        const Icon = item.icon
        const isActive = activeItem === item.id

        return (
          <button
            key={item.id}
            onClick={() => onItemClick(item.id)}
            className={cn(
              "group relative w-full flex items-center gap-4 rounded-xl px-4 py-3.5 text-left transition-all duration-300",
              "hover:bg-gradient-to-r hover:from-orange-500/10 hover:to-pink-500/10",
              isActive
                ? "bg-gradient-to-r from-orange-500/10 to-pink-500/10 text-orange-600 dark:text-orange-400 shadow-lg"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {/* Active indicator */}
            {isActive && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 rounded-r-full bg-gradient-to-b from-orange-500 to-pink-500" />
            )}

            {/* Icon with background */}
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-lg transition-all duration-300",
                isActive
                  ? "bg-gradient-to-br from-orange-500 to-pink-500 text-white shadow-lg scale-110"
                  : "bg-muted group-hover:bg-gradient-to-br group-hover:from-orange-500/20 group-hover:to-pink-500/20"
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "animate-float")} />
            </div>

            {/* Label */}
            <span
              className={cn(
                "flex-1 font-medium transition-all duration-300",
                isActive && "font-semibold"
              )}
            >
              {item.label}
            </span>

            {/* Badge */}
            {item.badge && item.badge > 0 && (
              <div
                className={cn(
                  "flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-bold",
                  isActive
                    ? "bg-gradient-to-r from-orange-500 to-pink-500 text-white"
                    : "bg-muted-foreground/20 text-muted-foreground group-hover:bg-orange-500/20 group-hover:text-orange-600"
                )}
              >
                {item.badge > 99 ? "99+" : item.badge}
              </div>
            )}

            {/* Hover effect line */}
            <div
              className={cn(
                "absolute bottom-0 left-4 right-4 h-px bg-gradient-to-r from-orange-500 to-pink-500 opacity-0 transition-opacity duration-300",
                "group-hover:opacity-100",
                isActive && "opacity-100"
              )}
            />
          </button>
        )
      })}
    </nav>
  )
}
