"use client"

import { GradientCard } from "../shared/GradientCard"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AnimatedButton } from "../shared/AnimatedButton"
import { Shield, Lock, Eye, EyeOff } from "lucide-react"
import { useState } from "react"

interface MobileSecurityPanelProps {
  onPasswordChange?: (data: { current: string; new: string }) => Promise<void>
}

export function MobileSecurityPanel({ onPasswordChange }: MobileSecurityPanelProps) {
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
    <div className="p-4 space-y-4">
      <GradientCard variant="glass">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-pink-500">
            <Lock className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Modifier le mot de passe</h2>
            <p className="text-xs text-muted-foreground">
              Assurez-vous d'utiliser un mot de passe fort
            </p>
          </div>
        </div>

        <form className="space-y-4">
          {/* Current password */}
          <div className="space-y-2">
            <Label htmlFor="mobile-current-password" className="text-sm">
              Mot de passe actuel
            </Label>
            <div className="relative">
              <Input
                id="mobile-current-password"
                type={showPassword.current ? "text" : "password"}
                value={passwordData.current}
                onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                className="h-12 pr-12 text-base"
              />
              <button
                type="button"
                onClick={() => setShowPassword({ ...showPassword, current: !showPassword.current })}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center text-muted-foreground active:scale-95"
              >
                {showPassword.current ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* New password */}
          <div className="space-y-2">
            <Label htmlFor="mobile-new-password" className="text-sm">
              Nouveau mot de passe
            </Label>
            <div className="relative">
              <Input
                id="mobile-new-password"
                type={showPassword.new ? "text" : "password"}
                value={passwordData.new}
                onChange={(e) => handleNewPasswordChange(e.target.value)}
                className="h-12 pr-12 text-base"
              />
              <button
                type="button"
                onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center text-muted-foreground active:scale-95"
              >
                {showPassword.new ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            {/* Password strength indicator */}
            {passwordData.new && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Force:</span>
                  <span className={`font-medium ${
                    passwordStrength < 30 ? "text-red-600" : 
                    passwordStrength < 60 ? "text-yellow-600" : 
                    "text-green-600"
                  }`}>
                    {getStrengthLabel()}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full transition-all duration-500 bg-gradient-to-r ${getStrengthColor()}`}
                    style={{ width: `${passwordStrength}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Confirm password */}
          <div className="space-y-2">
            <Label htmlFor="mobile-confirm-password" className="text-sm">
              Confirmer le mot de passe
            </Label>
            <div className="relative">
              <Input
                id="mobile-confirm-password"
                type={showPassword.confirm ? "text" : "password"}
                value={passwordData.confirm}
                onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                className="h-12 pr-12 text-base"
              />
              <button
                type="button"
                onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center text-muted-foreground active:scale-95"
              >
                {showPassword.confirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <AnimatedButton
            type="submit"
            className="w-full h-12 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600"
            disabled={!passwordData.current || !passwordData.new || passwordData.new !== passwordData.confirm}
          >
            Mettre à jour
          </AnimatedButton>
        </form>
      </GradientCard>

      {/* Security Tips */}
      <GradientCard variant="solid" className="bg-gradient-to-br from-orange-50 to-pink-50 dark:from-orange-950/20 dark:to-pink-950/20">
        <div className="flex gap-3">
          <Shield className="h-5 w-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-semibold text-sm text-orange-900 dark:text-orange-100">
              Conseils de sécurité
            </h3>
            <ul className="space-y-1 text-xs text-orange-700 dark:text-orange-300">
              <li>• Utilisez au moins 8 caractères</li>
              <li>• Mélangez majuscules et minuscules</li>
              <li>• Incluez chiffres et caractères spéciaux</li>
            </ul>
          </div>
        </div>
      </GradientCard>
    </div>
  )
}
