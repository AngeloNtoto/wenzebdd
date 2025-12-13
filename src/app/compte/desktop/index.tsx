"use client"

import { useState } from "react"
import { NavigationSidebar } from "./NavigationSidebar"
import { ProfileHeader } from "./ProfileHeader"
import { PersonalInfoCard } from "./PersonalInfoCard"
import { OrdersHistory } from "./OrdersHistory"
import { SecuritySettings } from "./SecuritySettings"
import { NotificationsPanel } from "./NotificationsPanel"
import { User, Shield, ShoppingBag, Bell } from "lucide-react"

interface DesktopLayoutProps {
  user: any
  orders: any[]
  onSignOut: () => void
  onUpdateProfile: (data: any) => Promise<void>
}

export function DesktopLayout({ user, orders, onSignOut, onUpdateProfile }: DesktopLayoutProps) {
  const [activeSection, setActiveSection] = useState("profile")

  const navItems = [
    { id: "profile", label: "Profil", icon: User },
    { id: "security", label: "Sécurité", icon: Shield },
    { id: "orders", label: "Commandes", icon: ShoppingBag, badge: orders.length },
    { id: "notifications", label: "Notifications", icon: Bell },
  ]

  const stats = {
    orders: orders.length,
    favorites: 0, // TODO: fetch from API
    reviews: 0, // TODO: fetch from API
  }

  const renderContent = () => {
    switch (activeSection) {
      case "profile":
        return <PersonalInfoCard profile={user} onUpdate={onUpdateProfile} />
      case "security":
        return <SecuritySettings />
      case "orders":
        return <OrdersHistory orders={orders} />
      case "notifications":
        return <NotificationsPanel />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Import animations CSS */}
      <link rel="stylesheet" href="/compte/animations.css" />
      
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <ProfileHeader user={user} stats={stats} onSignOut={onSignOut} />

        {/* Main content */}
        <div className="grid grid-cols-12 gap-8">
          {/* Sidebar navigation */}
          <aside className="col-span-3">
            <div className="sticky top-8">
              <NavigationSidebar
                items={navItems}
                activeItem={activeSection}
                onItemClick={setActiveSection}
              />
            </div>
          </aside>

          {/* Content area */}
          <main className="col-span-9">
            <div className="animate-fade-in">
              {renderContent()}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
