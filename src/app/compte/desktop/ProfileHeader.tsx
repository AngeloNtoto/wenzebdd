"use client"

import { UserAvatar } from "@/components/ui/user-avatar"
import { StatCard } from "../shared/StatCard"
import { AnimatedButton } from "../shared/AnimatedButton"
import { ShoppingBag, Heart, Star, LogOut, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

interface ProfileHeaderProps {
  user: {
    id: string
    full_name: string
    avatar_url: string
    email: string
    role: string
  }
  stats: {
    orders: number
    favorites: number
    reviews: number
  }
  onSignOut: () => void
  className?: string
}

export function ProfileHeader({ user, stats, onSignOut, className }: ProfileHeaderProps) {
  return (
    <div className={cn("relative overflow-hidden rounded-3xl", className)}>
      {/* Background gradient with animation */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500 via-pink-500 to-purple-600 animate-gradient bg-[length:200%_200%]" />
      
      {/* Glassmorphism overlay */}
      <div className="relative backdrop-blur-sm bg-white/10 p-8">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-6">
            {/* Avatar with animated border */}
            <div className="relative">
              <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-white to-pink-200 animate-pulse-glow" />
              <UserAvatar 
                user={user} 
                size="xl" 
                className="relative h-24 w-24 border-4 border-white shadow-2xl" 
              />
              {/* Online status indicator */}
              <div className="absolute bottom-2 right-2 h-5 w-5 rounded-full border-4 border-white bg-green-500" />
            </div>

            {/* User info */}
            <div className="text-white">
              <h1 className="text-3xl font-bold tracking-tight mb-1">
                {user.full_name || "Utilisateur"}
              </h1>
              <p className="text-white/80 text-sm mb-3">{user.email}</p>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-sm px-4 py-1.5 text-sm font-medium">
                <Star className="h-4 w-4" fill="currentColor" />
                <span className="capitalize">{user.role === "wenzien" ? "Membre" : user.role}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <AnimatedButton
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={() => {}}
            >
              <Settings className="h-5 w-5" />
            </AnimatedButton>
            <AnimatedButton
              variant="ghost"
              className="text-white hover:bg-white/20"
              onClick={onSignOut}
            >
              <LogOut className="h-5 w-5 mr-2" />
              <span className="hidden lg:inline">Déconnexion</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white/10 backdrop-blur-md p-4 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <ShoppingBag className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{stats.orders}</p>
                <p className="text-sm text-white/70">Commandes</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-md p-4 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{stats.favorites}</p>
                <p className="text-sm text-white/70">Favoris</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-md p-4 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <Star className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{stats.reviews}</p>
                <p className="text-sm text-white/70">Avis</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
