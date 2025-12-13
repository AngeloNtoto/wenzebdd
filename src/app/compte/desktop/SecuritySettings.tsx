"use client"

import { GradientCard } from "../shared/GradientCard"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AnimatedButton } from "../shared/AnimatedButton"
import { Shield, Lock, Eye, EyeOff, Smartphone, AlertTriangle } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"

interface SecuritySettingsProps {
  onPasswordChange?: (data: { current: string; new: string }) => Promise<void>
  className?: string
}

export function SecuritySettings({ onPasswordChange, className }: SecuritySettingsProps) {
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  })
  
  const [passwordData, setPasswordData] = useState({
    current: "",
    new: "",
    confirm: "",
  })

  const [passwordStrength, setPasswordStrength] = useState(0)

  const calculatePasswordStrength = (password: string) => {
    let strength = 0
    if (password.length >= 8) strength += 25
    if (password.match(/[a-z]+/)) strength += 25
    if (password.match(/[A-Z]+/)) strength += 25
    if (password.match(/[0-9]+/)) strength += 15
    if (password.match(/[$@#&!]+/)) strength += 10
    return Math.min(strength, 100)
  }

  const handleNewPasswordChange = (value: string) => {
    setPasswordData({ ...passwordData, new: value })
    setPasswordStrength(calculatePasswordStrength(value))
  }

  const getStrengthColor = () => {
    if (passwordStrength < 30) return "from-red-500 to-red-600"
    if (passwordStrength < 60) return "from-yellow-500 to-orange-500"
    return "from-green-500 to-emerald-500"
  }

  const getStrengthLabel = () => {
    if (passwordStrength < 30) return "Faible"
    if (passwordStrength < 60) return "Moyen"
    return "Fort"
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Password Change Card */}
      <GradientCard variant="glass">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-pink-500">
              <Lock className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Modifier le mot de passe</h2>
              <p className="text-sm text-muted-foreground">
                Assurez-vous d'utiliser un mot de passe fort
              </p>
            </div>
          </div>
        </div>

        <form className="space-y-6">
          {/* Current password */}
          <div className="space-y-2">
            <Label htmlFor="current-password">Mot de passe actuel</Label>
            <div className="relative">
              <Input
                id="current-password"
                type={showPassword.current ? "text" : "password"}
                value={passwordData.current}
                onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword({ ...showPassword, current: !showPassword.current })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* New password */}
          <div className="space-y-2">
            <Label htmlFor="new-password">Nouveau mot de passe</Label>
            <div className="relative">
              <Input
                id="new-password"
                type={showPassword.new ? "text" : "password"}
                value={passwordData.new}
                onChange={(e) => handleNewPasswordChange(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {/* Password strength indicator */}
            {passwordData.new && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Force du mot de passe:</span>
                  <span className={cn("font-medium", 
                    passwordStrength < 30 ? "text-red-600" : 
                    passwordStrength < 60 ? "text-yellow-600" : 
                    "text-green-600"
                  )}>
                    {getStrengthLabel()}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full transition-all duration-500 bg-gradient-to-r",
                      getStrengthColor()
                    )}
                    style={{ width: `${passwordStrength}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Confirm password */}
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
            <div className="relative">
              <Input
                id="confirm-password"
                type={showPassword.confirm ? "text" : "password"}
                value={passwordData.confirm}
                onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {passwordData.confirm && passwordData.new !== passwordData.confirm && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                Les mots de passe ne correspondent pas
              </p>
            )}
          </div>

          <AnimatedButton
            type="submit"
            className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600"
            disabled={!passwordData.current || !passwordData.new || passwordData.new !== passwordData.confirm}
          >
            Mettre à jour le mot de passe
          </AnimatedButton>
        </form>
      </GradientCard>

      {/* 2FA Card */}
      <GradientCard variant="glass">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500">
              <Smartphone className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold">Authentification à deux facteurs</h3>
              <p className="text-sm text-muted-foreground">
                Protégez votre compte avec une couche de sécurité supplémentaire
              </p>
            </div>
          </div>
          <AnimatedButton variant="outline" size="sm" disabled>
            Activer
          </AnimatedButton>
        </div>
      </GradientCard>

      {/* Security Tips */}
      <GradientCard variant="solid" className="bg-gradient-to-br from-orange-50 to-pink-50 dark:from-orange-950/20 dark:to-pink-950/20">
        <div className="flex gap-3">
          <Shield className="h-5 w-5 text-orange-600 dark:text-orange-400 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-semibold text-orange-900 dark:text-orange-100">
              Conseils de sécurité
            </h3>
            <ul className="space-y-1 text-sm text-orange-700 dark:text-orange-300">
              <li>• Utilisez au moins 8 caractères</li>
              <li>• Mélangez lettres majuscules et minuscules</li>
              <li>• Incluez des chiffres et des caractères spéciaux</li>
              <li>• N'utilisez pas d'informations personnelles</li>
            </ul>
          </div>
        </div>
      </GradientCard>
    </div>
  )
}
