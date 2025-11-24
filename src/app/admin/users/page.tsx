"use client"

import { useEffect, useState } from "react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { UsersTable } from "@/components/admin/users-table"
import { getAdminUsers, UserProfile } from "@/lib/api/admin"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

export default function AdminUsersPage() {
    const [users, setUsers] = useState<UserProfile[]>([])
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(true)

    const loadUsers = async () => {
        setLoading(true)
        try {
            const { data } = await getAdminUsers(1, 50, search)
            setUsers(data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            loadUsers()
        }, 500)
        return () => clearTimeout(timer)
    }, [search])

    return (
        <AdminLayout>
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Utilisateurs</h2>
                        <p className="text-muted-foreground">
                            Gérer les comptes utilisateurs de la plateforme.
                        </p>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Rechercher un utilisateur..."
                            className="pl-8"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-10">Chargement...</div>
                ) : (
                    <UsersTable users={users} onDelete={loadUsers} />
                )}
            </div>
        </AdminLayout>
    )
}
