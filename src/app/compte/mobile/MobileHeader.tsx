"use client"

import { useState } from "react"
import { UserAvatar } from "@/components/ui/user-avatar"
import { Menu, X, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface MobileHeaderProps {
  user: {
    id: string
    full_name: string
    avatar_url: string
    email: string
  }
  onMenuClick: () => void
  isMenuOpen: boolean
  className?: string
}

export function MobileHeader({ user, onMenuClick, isMenuOpen, className }: MobileHeaderProps) {
  return (
    <header className={cn("sticky top-0 z-50 backdrop-blur-lg bg-background/80 border-b border-border", className)}>
      <div className="flex items-center justify-between p-4">
        {/* User info */}
        <div className="flex items-center gap-3">
          <UserAvatar user={user} size="sm" className="h-10 w-10 ring-2 ring-orange-500/20" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate">{user.full_name || "Utilisateur"}</p>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>
        </div>

        {/* Menu button */}
        <button
          onClick={onMenuClick}
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-pink-500 text-white shadow-lg transition-transform duration-200 active:scale-95"
        >
          {isMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>
    </header>
  )
}
