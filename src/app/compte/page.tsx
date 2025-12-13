"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { getUserOrders } from "@/lib/api/orders"
import { DesktopLayout } from "./desktop"
import { MobileLayout } from "./mobile"
import "./animations.css"

interface Profile {
  id: string
  full_name: string
  avatar_url: string
  email: string
  phone: string
  location: string
  role: string
}

export default function AccountPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<any[]>([])
  const [isMobile, setIsMobile] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  // Detect mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024) // lg breakpoint
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  useEffect(() => {
    const getProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
          router.push("/login")
          return
        }

        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single()

        if (error && error.code !== "PGRST116") throw error

        if (data) {
          setProfile({
            ...data,
            email: user.email || "",
          })
        } else {
          setProfile({
            id: user.id,
            full_name: user.user_metadata.full_name || "",
            avatar_url: user.user_metadata.avatar_url || "",
            email: user.email || "",
            phone: "",
            location: "",
            role: "wenzien",
          })
        }

        // Fetch orders
        const userOrders = await getUserOrders()
        setOrders(userOrders)
      } catch (error) {
        console.error("Error loading user data:", error)
        toast.error("Erreur lors du chargement du profil")
      } finally {
        setLoading(false)
      }
    }

    getProfile()
  }, [router, supabase])

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut()
      toast.success("Déconnexion réussie")
      router.push("/login")
    } catch (error) {
      toast.error("Erreur lors de la déconnexion")
    }
  }

  const updateProfile = async (data: Partial<Profile>) => {
    if (!profile) return

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("No user")

      const updates = {
        id: user.id,
        full_name: data.full_name || profile.full_name,
        phone: data.phone || profile.phone,
        location: data.location || profile.location,
        updated_at: new Date().toISOString(),
      }

      const { error } = await supabase.from("profiles").upsert(updates)
      if (error) throw error

      setProfile({ ...profile, ...data })
      toast.success("Profil mis à jour avec succès")
    } catch (error) {
      toast.error("Erreur lors de la mise à jour du profil")
      throw error
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Chargement de votre profil...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Erreur lors du chargement du profil</p>
        </div>
      </div>
    )
  }

  // Render appropriate layout based on screen size
  return isMobile ? (
    <MobileLayout
      user={profile}
      orders={orders}
      onSignOut={handleSignOut}
      onUpdateProfile={updateProfile}
    />
  ) : (
    <DesktopLayout
      user={profile}
      orders={orders}
      onSignOut={handleSignOut}
      onUpdateProfile={updateProfile}
    />
  )
}