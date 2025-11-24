"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { broadcastNotification, sendNotification } from "@/lib/api/notifications"
import { toast } from "sonner"
import { Loader2, Send } from "lucide-react"

export function NotificationSender() {
    const [loading, setLoading] = useState(false)
    const [title, setTitle] = useState("")
    const [message, setMessage] = useState("")
    const [type, setType] = useState<"info" | "warning" | "success" | "admin_alert">("info")
    const [targetUserId, setTargetUserId] = useState("") // Optional: specific user ID

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title || !message) return

        setLoading(true)
        try {
            if (targetUserId) {
                await sendNotification(targetUserId, title, message, type)
                toast.success("Notification envoyée à l'utilisateur")
            } else {
                await broadcastNotification(title, message, type)
                toast.success("Notification envoyée à tous les utilisateurs")
            }

            // Reset form
            setTitle("")
            setMessage("")
            setTargetUserId("")
            setType("info")
        } catch (error) {
            console.error(error)
            toast.error("Erreur lors de l'envoi de la notification")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Envoyer une notification</CardTitle>
                <CardDescription>
                    Envoyez un message à un utilisateur spécifique ou à toute la plateforme.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSend} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Titre</Label>
                        <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ex: Maintenance prévue"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="message">Message</Label>
                        <Textarea
                            id="message"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Votre message ici..."
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="type">Type</Label>
                            <Select value={type} onValueChange={(v: any) => setType(v)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="info">Information</SelectItem>
                                    <SelectItem value="success">Succès</SelectItem>
                                    <SelectItem value="warning">Attention</SelectItem>
                                    <SelectItem value="admin_alert">Alerte Admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="target">Cible (Optionnel)</Label>
                            <Input
                                id="target"
                                value={targetUserId}
                                onChange={(e) => setTargetUserId(e.target.value)}
                                placeholder="ID utilisateur (laisser vide pour tous)"
                            />
                        </div>
                    </div>

                    <Button type="submit" disabled={loading} className="w-full">
                        {loading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Send className="mr-2 h-4 w-4" />
                        )}
                        Envoyer la notification
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}
