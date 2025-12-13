"use client"

import { useState } from "react"
import { MobileHeader } from "./MobileHeader"
import { MobileNavigation } from "./MobileNavigation"
import { MobileProfileCard } from "./MobileProfileCard"
import { MobileOrdersList } from "./MobileOrdersList"
import { MobileSecurityPanel } from "./MobileSecurityPanel"
import { MobileNotificationsPanel } from "./MobileNotificationsPanel"
import { User, Shield, ShoppingBag, Bell, Home, LogOut } from "lucide-react"
import { AnimatedButton } from "../shared/AnimatedButton"
import { ShoppingBag as ShoppingBagIcon, Heart, Star } from "lucide-react"

interface MobileLayoutProps {
  user: any
  orders: any[]
  onSignOut: () => void
  onUpdateProfile: (data: any) => Promise<void>
}

export function MobileLayout({ user, orders, onSignOut, onUpdateProfile }: MobileLayoutProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("profile")

  const navItems = [
    { id: "profile", label: "Profil", icon: User },
    { id: "orders", label: "Commandes", icon: ShoppingBag, badge: orders.length },
    { id: "security", label: "Sécurité", icon: Shield },
    { id: "notifications", label: "Notifications", icon: Bell },
  ]

  const stats = {
    orders: orders.length,
    favorites: 0,
    reviews: 0,
  }

  const renderContent = () => {
    switch (activeSection) {
      case "profile":
        return <MobileProfileCard profile={user} onUpdate={onUpdateProfile} />
      case "orders":
        return <MobileOrdersList orders={orders} />
      case "security":
        return <MobileSecurityPanel />
      case "notifications":
        return (
          <div className="px-4">
            <MobileNotificationsPanel />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-background pb-safe">
      {/* Import animations CSS */}
      <link rel="stylesheet" href="/compte/animations.css" />

      {/* Header */}
      <MobileHeader
        user={user}
        onMenuClick={() => setIsMenuOpen(!isMenuOpen)}
        isMenuOpen={isMenuOpen}
      />

      {/* Navigation */}
      <MobileNavigation
        items={navItems}
        activeItem={activeSection}
        onItemClick={setActiveSection}
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />

      {/* Stats cards */}
      <div className="p-4">
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 p-4 text-center text-white shadow-lg">
            <ShoppingBagIcon className="h-6 w-6 mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.orders}</p>
            <p className="text-xs opacity-90">Commandes</p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-pink-500 to-purple-500 p-4 text-center text-white shadow-lg">
            <Heart className="h-6 w-6 mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.favorites}</p>
            <p className="text-xs opacity-90">Favoris</p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 p-4 text-center text-white shadow-lg">
            <Star className="h-6 w-6 mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.reviews}</p>
            <p className="text-xs opacity-90">Avis</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="animate-fade-in pb-32">
        {renderContent()}
      </div>

      {/* Bottom actions - above bottom nav */}
      <div className="fixed bottom-16 left-0 right-0 p-4 bg-gradient-to-t from-background via-background to-transparent pb-safe z-40">
        <div className="grid grid-cols-2 gap-3">
          <AnimatedButton
            variant="outline"
            className="h-12"
            onClick={() => { window.location.href = "/dashboard" }}
          >
            <Home className="h-5 w-5 mr-2" />
            Dashboard
          </AnimatedButton>
          <AnimatedButton
            variant="destructive"
            className="h-12"
            onClick={onSignOut}
          >
            <LogOut className="h-5 w-5 mr-2" />
            Déconnexion
          </AnimatedButton>
        </div>
      </div>
    </div>
  )
}
