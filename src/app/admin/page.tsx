"use client"

import { useEffect, useState } from "react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { AdminStats } from "@/components/admin/admin-stats"
import { getAdminStats, AdminStats as StatsType } from "@/lib/api/admin"
import { NotificationSender } from "@/components/admin/notification-sender"

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<StatsType | null>(null)

    useEffect(() => {
        async function loadStats() {
            const data = await getAdminStats()
            setStats(data)
        }
        loadStats()
    }, [])

    return (
        <AdminLayout>
            <div className="space-y-8">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                    <p className="text-muted-foreground">
                        Vue d'ensemble de l'activité de la plateforme.
                    </p>
                </div>

                {stats && <AdminStats stats={stats} />}

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <div className="col-span-4">
                        {/* Placeholder for charts or recent activity */}
                        <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
                            <h3 className="font-semibold leading-none tracking-tight mb-4">Activité Récente</h3>
                            <p className="text-sm text-muted-foreground">
                                Fonctionnalité à venir...
                            </p>
                        </div>
                    </div>
                    <div className="col-span-3">
                        <NotificationSender />
                    </div>
                </div>
            </div>
        </AdminLayout>
    )
}
