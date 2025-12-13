"use client"

import { UserAvatar } from "@/components/ui/user-avatar"
import { AnimatedButton } from "../shared/AnimatedButton"
import { ShoppingBag, Heart, Star, LogOut, Settings, Flame, Shield } from "lucide-react"
import { cn } from "@/lib/utils"

interface ProfileHeaderProps {
  user: {
    id: string
    full_name: string
    avatar_url: string
    email: string
    role: string
    is_admin?: boolean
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
  const isAdmin = user.role === 'admin' || user.is_admin === true

  return (
    <div className={cn("relative overflow-hidden rounded-3xl bg-background border", className)}>
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50/50 via-background to-purple-50/50 dark:from-orange-950/20 dark:to-purple-950/20" />
      
      {/* Content */}
      <div className="relative p-8">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-8">
            {/* Avatar with Extra Glow for Profile Page */}
            <div className="relative group">
               {/* Enhanced Pulse for Profile Header */}
               {isAdmin && (
                  <div className="absolute -inset-4 rounded-full bg-gradient-to-t from-orange-500 via-red-500 to-yellow-400 opacity-40 blur-2xl animate-pulse" />
               )}
              <div className="relative">
                 <UserAvatar 
                   user={user} 
                   size="xl" 
                   className="h-28 w-28 shadow-2xl transition-transform duration-300 group-hover:scale-105"
                 />
                 {/* Online status indicator */}
                 {!isAdmin && (
                    <div className="absolute bottom-2 right-2 h-5 w-5 rounded-full border-4 border-background bg-green-500" />
                 )}
              </div>
            </div>

            {/* User info */}
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground">
                {user.full_name || "Utilisateur"}
              </h1>
              <p className="text-muted-foreground text-sm mb-4 font-medium">{user.email}</p>
              
              <div className="flex gap-2">
                 <div className="inline-flex items-center gap-2 rounded-full bg-secondary/50 px-4 py-1.5 text-sm font-medium border border-border">
                   <Star className="h-4 w-4 text-orange-500" fill="currentColor" />
                   <span className="capitalize text-foreground">{user.role === "wenzien" ? "Membre" : user.role}</span>
                 </div>
                 {isAdmin && (
                    <div className="inline-flex items-center gap-2 rounded-full bg-red-100 dark:bg-red-900/30 px-4 py-1.5 text-sm font-bold border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400">
                       <Shield className="h-4 w-4" />
                       <span className="capitalize">Super Admin</span>
                    </div>
                 )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <AnimatedButton
              variant="outline"
              size="icon"
              className="rounded-xl border-border/60 hover:bg-secondary/80"
              onClick={() => {}}
              title="Paramètres"
            >
              <Settings className="h-5 w-5 text-muted-foreground" />
            </AnimatedButton>
            <AnimatedButton
              variant="default"
              className="rounded-xl bg-foreground text-background hover:bg-foreground/90 font-semibold shadow-lg shadow-foreground/20"
              onClick={onSignOut}
            >
              <LogOut className="h-5 w-5 mr-2" />
              <span className="hidden lg:inline">Déconnexion</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mt-10 grid grid-cols-3 gap-6">
          <StatCard 
             icon={ShoppingBag} 
             value={stats.orders} 
             label="Commandes" 
             color="orange"
          />
          <StatCard 
             icon={Heart} 
             value={stats.favorites} 
             label="Favoris" 
             color="pink"
          />
          <StatCard 
             icon={Star} 
             value={stats.reviews} 
             label="Avis" 
             color="purple"
          />
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, value, label, color }: { icon: any, value: number, label: string, color: "orange" | "pink" | "purple" }) {
   const colorStyles = {
      orange: "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400",
      pink: "bg-pink-50 text-pink-600 dark:bg-pink-900/20 dark:text-pink-400",
      purple: "bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400",
   }

   return (
      <div className="flex items-center gap-4 p-4 rounded-2xl border border-border/50 bg-card/50 hover:bg-card hover:shadow-md transition-all duration-300">
         <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl", colorStyles[color])}>
            <Icon className="h-6 w-6" />
         </div>
         <div>
            <p className="text-2xl font-bold text-foreground tracking-tight">{value}</p>
            <p className="text-sm text-muted-foreground font-medium">{label}</p>
         </div>
      </div>
   )
}
