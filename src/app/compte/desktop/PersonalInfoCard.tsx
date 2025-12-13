"use client"

import { GradientCard } from "../shared/GradientCard"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AnimatedButton } from "../shared/AnimatedButton"
import { UserAvatar } from "@/components/ui/user-avatar"
import { Upload, Camera } from "lucide-react"
import { useState } from "react"

interface PersonalInfoCardProps {
  profile: {
    id: string
    full_name: string
    avatar_url: string
    email: string
    phone: string
    location: string
  }
  onUpdate: (data: Partial<PersonalInfoCardProps["profile"]>) => Promise<void>
  className?: string
}

export function PersonalInfoCard({ profile, onUpdate, className }: PersonalInfoCardProps) {
  const [formData, setFormData] = useState(profile)
  const [isEditing, setIsEditing] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onUpdate(formData)
  }

  return (
    <GradientCard variant="glass" className={className}>
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight">Informations personnelles</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Mettez à jour votre photo et vos détails personnels
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar upload */}
        <div className="flex items-center gap-6 p-6 rounded-xl bg-gradient-to-br from-muted/50 to-muted/30 border border-border/50">
          <div className="relative group">
            <UserAvatar user={profile} size="xl" className="h-24 w-24 ring-4 ring-white dark:ring-gray-800" />
            <button
              type="button"
              className="absolute inset-0 flex items-center justify-center rounded-full bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <Camera className="h-8 w-8 text-white" />
            </button>
          </div>
          <div className="flex-1 space-y-2">
            <p className="font-medium">Photo de profil</p>
            <p className="text-sm text-muted-foreground">
              JPG, GIF ou PNG. Taille max: 1MB
            </p>
            <AnimatedButton type="button" variant="outline" size="sm" className="gap-2">
              <Upload className="h-4 w-4" />
              Télécharger une nouvelle photo
            </AnimatedButton>
          </div>
        </div>

        {/* Form fields */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2 group">
            <Label htmlFor="fullName" className="text-sm font-medium">
              Nom complet
            </Label>
            <Input
              id="fullName"
              value={formData.full_name || ""}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              onFocus={() => setIsEditing("fullName")}
              onBlur={() => setIsEditing(null)}
              className={cn(
                "transition-all duration-200",
                isEditing === "fullName" && "ring-2 ring-orange-500/20 border-orange-500"
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium">
              Email
            </Label>
            <Input
              id="email"
              value={formData.email || ""}
              readOnly
              className="bg-muted/50 cursor-not-allowed"
            />
            <p className="text-xs text-muted-foreground">
              L'email ne peut pas être modifié
            </p>
          </div>

          <div className="space-y-2 group">
            <Label htmlFor="phone" className="text-sm font-medium">
              Téléphone
            </Label>
            <Input
              id="phone"
              value={formData.phone || ""}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              onFocus={() => setIsEditing("phone")}
              onBlur={() => setIsEditing(null)}
              placeholder="+243..."
              className={cn(
                "transition-all duration-200",
                isEditing === "phone" && "ring-2 ring-orange-500/20 border-orange-500"
              )}
            />
          </div>

          <div className="space-y-2 group">
            <Label htmlFor="location" className="text-sm font-medium">
              Localisation
            </Label>
            <Input
              id="location"
              value={formData.location || ""}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              onFocus={() => setIsEditing("location")}
              onBlur={() => setIsEditing(null)}
              placeholder="Ville, Quartier"
              className={cn(
                "transition-all duration-200",
                isEditing === "location" && "ring-2 ring-orange-500/20 border-orange-500"
              )}
            />
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/50">
          <AnimatedButton
            type="button"
            variant="ghost"
            onClick={() => setFormData(profile)}
          >
            Annuler
          </AnimatedButton>
          <AnimatedButton type="submit" className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600">
            Enregistrer les modifications
          </AnimatedButton>
        </div>
      </form>
    </GradientCard>
  )
}

// Import cn helper
import { cn } from "@/lib/utils"
