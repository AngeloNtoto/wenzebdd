"use client"

import { GradientCard } from "../shared/GradientCard"
import { Label } from "@/components/ui/label"
import { Bell, Mail, MessageSquare, ShoppingBag } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"

interface NotificationSettings {
  email_marketing: boolean
  email_orders: boolean
  sms_orders: boolean
  push_notifications: boolean
}

interface NotificationsPanelProps {
  initialSettings?: NotificationSettings
  onSave?: (settings: NotificationSettings) => Promise<void>
  className?: string
}

export function NotificationsPanel({
  initialSettings = {
    email_marketing: false,
    email_orders: true,
    sms_orders: false,
    push_notifications: true,
  },
  onSave,
  className,
}: NotificationsPanelProps) {
  const [settings, setSettings] = useState<NotificationSettings>(initialSettings)
  const [saving, setSaving] = useState(false)

  const handleToggle = async (key: keyof NotificationSettings) => {
    const newSettings = { ...settings, [key]: !settings[key] }
    setSettings(newSettings)
    
    if (onSave) {
      setSaving(true)
      try {
        await onSave(newSettings)
      } finally {
        setSaving(false)
      }
    }
  }

  const Switch = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button
      type="button"
      onClick={onChange}
      className={cn(
        "relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200",
        checked ? "bg-gradient-to-r from-orange-500 to-pink-500" : "bg-muted"
      )}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform duration-200",
          checked ? "translate-x-6" : "translate-x-1"
        )}
      />
    </button>
  )

  return (
    <GradientCard variant="glass" className={className}>
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-pink-500">
            <Bell className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">Notifications</h2>
            <p className="text-sm text-muted-foreground">
              Gérez vos préférences de notification
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {/* Email Marketing */}
        <div className="flex items-center justify-between rounded-xl border border-border/50 bg-card/50 p-4 transition-all duration-200 hover:border-orange-500/50 hover:shadow-md">
          <div className="flex items-start gap-4 flex-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 shrink-0">
              <Mail className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <Label className="text-base font-medium cursor-pointer">
                Emails marketing
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Recevez des offres exclusives et des promotions par email
              </p>
            </div>
          </div>
          <Switch
            checked={settings.email_marketing}
            onChange={() => handleToggle("email_marketing")}
          />
        </div>

        {/* Order Emails */}
        <div className="flex items-center justify-between rounded-xl border border-border/50 bg-card/50 p-4 transition-all duration-200 hover:border-orange-500/50 hover:shadow-md">
          <div className="flex items-start gap-4 flex-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-pink-500 shrink-0">
              <ShoppingBag className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <Label className="text-base font-medium cursor-pointer">
                Notifications de commande (Email)
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Recevez des mises à jour sur vos commandes par email
              </p>
            </div>
          </div>
          <Switch
            checked={settings.email_orders}
            onChange={() => handleToggle("email_orders")}
          />
        </div>

        {/* SMS Orders */}
        <div className="flex items-center justify-between rounded-xl border border-border/50 bg-card/50 p-4 transition-all duration-200 hover:border-orange-500/50 hover:shadow-md">
          <div className="flex items-start gap-4 flex-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 shrink-0">
              <MessageSquare className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <Label className="text-base font-medium cursor-pointer">
                Notifications SMS
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Recevez des alertes importantes par SMS
              </p>
            </div>
          </div>
          <Switch
            checked={settings.sms_orders}
            onChange={() => handleToggle("sms_orders")}
          />
        </div>

        {/* Push Notifications */}
        <div className="flex items-center justify-between rounded-xl border border-border/50 bg-card/50 p-4 transition-all duration-200 hover:border-orange-500/50 hover:shadow-md">
          <div className="flex items-start gap-4 flex-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 shrink-0">
              <Bell className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <Label className="text-base font-medium cursor-pointer">
                Notifications push
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Recevez des notifications sur votre navigateur
              </p>
            </div>
          </div>
          <Switch
            checked={settings.push_notifications}
            onChange={() => handleToggle("push_notifications")}
          />
        </div>
      </div>

      {saving && (
        <div className="mt-4 text-center text-sm text-muted-foreground">
          Enregistrement en cours...
        </div>
      )}
    </GradientCard>
  )
}
