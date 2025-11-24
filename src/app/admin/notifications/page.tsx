"use client"

import { AdminLayout } from "@/components/admin/admin-layout"
import { NotificationSender } from "@/components/admin/notification-sender"

export default function AdminNotificationsPage() {
    return (
        <AdminLayout>
            <div className="space-y-8">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Notifications</h2>
                    <p className="text-muted-foreground">
                        Envoyer des messages aux utilisateurs.
                    </p>
                </div>

                <div className="max-w-2xl">
                    <NotificationSender />
                </div>
            </div>
        </AdminLayout>
    )
}
