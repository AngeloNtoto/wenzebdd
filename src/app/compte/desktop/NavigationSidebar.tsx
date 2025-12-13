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
    <nav className={cn("space-y-1", className)}>
      {items.map((item) => {
        const Icon = item.icon
        const isActive = activeItem === item.id

        return (
          <button
            key={item.id}
            onClick={() => onItemClick(item.id)}
            className={cn(
              "group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
              isActive
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
             
            <Icon className={cn("h-4 w-4", isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground")} />

            <span className="flex-1 text-left">
              {item.label}
            </span>

            {/* Badge */}
            {item.badge !== undefined && item.badge > 0 && (
              <div
                className={cn(
                  "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold",
                  isActive
                    ? "bg-primary-foreground text-primary"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {item.badge > 99 ? "99+" : item.badge}
              </div>
            )}
          </button>
        )
      })}
    </nav>
  )
}
