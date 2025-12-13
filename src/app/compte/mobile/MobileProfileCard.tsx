"use client"

import { GradientCard } from "../shared/GradientCard"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AnimatedButton } from "../shared/AnimatedButton"
import { UserAvatar } from "@/components/ui/user-avatar"
import { Camera, Mail, Phone, MapPin } from "lucide-react"
import { useState } from "react"

interface MobileProfileCardProps {
  profile: {
    id: string
    full_name: string
    avatar_url: string
    email: string
    phone: string
    location: string
  }
  onUpdate: (data: any) => Promise<void>
}

export function MobileProfileCard({ profile, onUpdate }: MobileProfileCardProps) {
  const [formData, setFormData] = useState(profile)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onUpdate(formData)
  }

  return (
    <div className="space-y-4 p-4">
      {/* Avatar section */}
      <GradientCard variant="glass" className="p-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="relative group">
            <UserAvatar user={profile} size="xl" className="h-24 w-24 ring-4 ring-white dark:ring-gray-800" />
            <button
              type="button"
              className="absolute inset-0 flex items-center justify-center rounded-full bg-black/60 opacity-0 group-active:opacity-100 transition-opacity duration-200"
            >
              <Camera className="h-8 w-8 text-white" />
            </button>
          </div>
          <div>
            <h2 className="text-xl font-bold">{profile.full_name || "Utilisateur"}</h2>
            <p className="text-sm text-muted-foreground">{profile.email}</p>
          </div>
        </div>
      </GradientCard>

      {/* Form */}
      <GradientCard variant="solid">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mobile-fullName" className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4" />
              Nom complet
            </Label>
            <Input
              id="mobile-fullName"
              value={formData.full_name || ""}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="h-12 text-base"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mobile-phone" className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4" />
              Téléphone
            </Label>
            <Input
              id="mobile-phone"
              value={formData.phone || ""}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+243..."
              className="h-12 text-base"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mobile-location" className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4" />
              Localisation
            </Label>
            <Input
              id="mobile-location"
              value={formData.location || ""}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Ville, Quartier"
              className="h-12 text-base"
            />
          </div>

          <AnimatedButton
            type="submit"
            className="w-full h-12 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600"
          >
            Enregistrer les modifications
          </AnimatedButton>
        </form>
      </GradientCard>
    </div>
  )
}
