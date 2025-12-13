"use client"

import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface NavItem {
  id: string
  label: string
  icon: LucideIcon
  badge?: number
}

interface MobileNavigationProps {
  items: NavItem[]
  activeItem: string
  onItemClick: (id: string) => void
  isOpen: boolean
  onClose: () => void
}

export function MobileNavigation({
  items,
  activeItem,
  onItemClick,
  isOpen,
  onClose,
}: MobileNavigationProps) {
  const handleItemClick = (id: string) => {
    onItemClick(id)
    onClose()
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={cn(
          "fixed inset-y-0 right-0 z-50 w-64 bg-background border-l border-border shadow-2xl transition-transform duration-300 ease-out",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="p-6 space-y-2">
          {items.map((item, index) => {
            const Icon = item.icon
            const isActive = activeItem === item.id

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 rounded-xl px-4 py-3.5 text-left transition-all duration-200",
                  "animate-slide-in-left",
                  isActive
                    ? "bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg"
                    : "text-foreground hover:bg-muted active:scale-95"
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-lg shrink-0",
                    isActive ? "bg-white/20" : "bg-muted"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <span className="flex-1 font-medium">{item.label}</span>

                {item.badge && item.badge > 0 && (
                  <div
                    className={cn(
                      "flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-bold",
                      isActive ? "bg-white/20 text-white" : "bg-orange-500 text-white"
                    )}
                  >
                    {item.badge > 99 ? "99+" : item.badge}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </>
  )
}
