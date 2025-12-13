"use client"

import { useState } from "react"
import { User, Shield, ShoppingBag, Bell, LogOut, ChevronRight, ArrowLeft, Flame, LayoutDashboard } from "lucide-react"
import { cn } from "@/lib/utils"
// Sub-components
import { MobileOrdersList } from "./MobileOrdersList"
import { MobileSecurityPanel } from "./MobileSecurityPanel"
import { MobileNotificationsPanel } from "./MobileNotificationsPanel"
import { MobileProfileCard } from "./MobileProfileCard"

// UI Components
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface MobileLayoutProps {
  user: any
  orders: any[]
  onSignOut: () => void
  onUpdateProfile: (data: any) => Promise<void>
}

export function MobileLayout({ user, orders, onSignOut, onUpdateProfile }: MobileLayoutProps) {
  // "menu" is the root view. Others are sub-pages.
  const [activeView, setActiveView] = useState<"menu" | "profile" | "orders" | "security" | "notifications">("menu")

  const isAdmin = user?.role === 'admin' || user?.is_admin === true // Check both potential flags

  const menuItems: {
    id: "profile" | "orders" | "notifications" | "security";
    label: string;
    icon: any;
    color: string;
    bg: string;
    badge?: number;
  }[] = [
    { id: "profile", label: "Mon Profil", icon: User, color: "text-blue-500", bg: "bg-blue-500/10" },
    { id: "orders", label: "Mes Commandes", icon: ShoppingBag, badge: orders.length, color: "text-orange-500", bg: "bg-orange-500/10" },
    { id: "notifications", label: "Notifications", icon: Bell, color: "text-purple-500", bg: "bg-purple-500/10" },
    { id: "security", label: "Sécurité & Connexion", icon: Shield, color: "text-green-500", bg: "bg-green-500/10" },
  ];

  const renderContent = () => {
    switch (activeView) {
      case "profile": return <MobileProfileCard profile={user} onUpdate={onUpdateProfile} />
      case "orders": return <MobileOrdersList orders={orders} />
      case "security": return <MobileSecurityPanel />
      case "notifications": return <MobileNotificationsPanel />
      default: return null
    }
  }

  // Sub-page Header
  if (activeView !== "menu") {
    return (
      <div className="min-h-screen bg-background pb-safe animate-in slide-in-from-right duration-300">
        <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b flex items-center p-4 gap-4">
          <Button variant="ghost" size="icon" onClick={() => setActiveView("menu")} className="-ml-2">
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <h1 className="text-lg font-bold capitalize">
             {menuItems.find(i => i.id === activeView)?.label || activeView}
          </h1>
        </header>
        <div className="p-4">
          {renderContent()}
        </div>
      </div>
    )
  }

  // Root Menu View
  return (
    <div className="min-h-screen bg-muted/10 pb-32">
       {/* 1. Large Profile Header */}
       <div className="bg-background border-b rounded-b-[2rem] shadow-sm pt-8 pb-10 px-6 mb-6">
          <div className="flex flex-col items-center text-center space-y-4">
             {/* Admin Fire Effect Wrapper */}
             <div className="relative group">
                {isAdmin && (
                   <div className="absolute -inset-4 rounded-full bg-gradient-to-t from-orange-500 via-red-500 to-yellow-400 opacity-70 blur-xl animate-pulse" />
                )}
                <Avatar className={cn(
                   "w-24 h-24 border-4",
                   isAdmin ? "border-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.6)]" : "border-background shadow-xl"
                )}>
                   <AvatarImage src={user.avatar_url} className="object-cover" />
                   <AvatarFallback>{user.full_name?.substring(0, 2).toUpperCase() || "CN"}</AvatarFallback>
                </Avatar>
                
                {isAdmin && (
                   <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-red-600 to-orange-600 text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-lg border border-orange-400/50 flex items-center gap-1 z-10">
                      <Flame className="w-3 h-3 fill-yellow-300 text-yellow-300" />
                      ADMIN
                   </div>
                )}
             </div>

             <div className="space-y-1 mt-2">
                <h2 className="text-2xl font-bold tracking-tight text-foreground">{user.full_name}</h2>
                <p className="text-muted-foreground font-medium">{user.email}</p>
                {/* Mini Stats Inline */}
                <div className="flex items-center justify-center gap-3 text-xs font-medium text-muted-foreground mt-2">
                   <span className="flex items-center gap-1"><ShoppingBag className="w-3 h-3" /> {orders.length} Commandes</span>
                   <span className="w-1 h-1 bg-border rounded-full" />
                   <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> Vérifié</span>
                </div>
             </div>
          </div>
       </div>

       {/* 2. Clean List Navigation */}
       <div className="px-4 space-y-3">
          {menuItems.map((item) => {
             const Icon = item.icon
             return (
               <button
                 key={item.id}
                 onClick={() => setActiveView(item.id as any)}
                 className="w-full flex items-center gap-4 p-4 bg-background rounded-2xl border border-transparent hover:border-border shadow-sm active:scale-98 transition-all duration-200"
               >
                 <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", item.bg, item.color)}>
                    <Icon className="w-5 h-5" />
                 </div>
                 <div className="flex-1 text-left">
                    <span className="text-sm font-bold text-foreground block">{item.label}</span>
                 </div>
                 <div className="flex items-center gap-2">
                    {item?.badge !== undefined && item?.badge > 0 && (
                       <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{item.badge}</span>
                    )}
                    <ChevronRight className="w-5 h-5 text-muted-foreground/30" />
                 </div>
               </button>
             )
          })}
       </div>

      {/* 3. Bottom Actions */}
       <div className="px-4 mt-6 space-y-3">
          {isAdmin && (
             <Link href="/admin">
               <Button variant="outline" className="w-full h-12 justify-start gap-3 rounded-xl border-dashed border-orange-300 bg-orange-50/50 text-orange-700 hover:bg-orange-100 hover:text-orange-800">
                  <LayoutDashboard className="w-5 h-5" />
                  Tableau de bord Admin
               </Button>
             </Link>
          )}

          <Button 
             variant="ghost" 
             className="w-full h-12 justify-start gap-3 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700"
             onClick={onSignOut}
          >
             <LogOut className="w-5 h-5" />
             Se déconnecter
          </Button>
       </div>
    </div>
  )
}
