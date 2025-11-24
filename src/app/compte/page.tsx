
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LogOut, Settings, User, Loader2, Shield, ShoppingBag } from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { UserAvatar } from "@/components/ui/user-avatar"
import { getUserOrders } from "@/lib/api/orders"
import { Badge } from "@/components/ui/badge"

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
    const [updating, setUpdating] = useState(false)
    const [orders, setOrders] = useState<any[]>([])
    const router = useRouter()
    const supabase = createClient()

    useEffect(() => {
        const getProfile = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser()

                if (!user) {
                    router.push('/login')
                    return
                }

                const { data, error } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single()

                if (error && error.code !== 'PGRST116') throw error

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
                        role: "wenzien", // Default role
                    })
                }

                // Fetch orders
                const userOrders = await getUserOrders()
                setOrders(userOrders)

            } catch (error) {
                console.error('Error loading user data:', error)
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
            router.push('/login')
        } catch (error) {
            toast.error("Erreur lors de la déconnexion")
        }
    }

    const updateProfile = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!profile) return

        try {
            setUpdating(true)
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('No user')

            const updates = {
                id: user.id,
                full_name: profile.full_name,
                phone: profile.phone,
                location: profile.location,
                updated_at: new Date().toISOString(),
            }

            const { error } = await supabase.from('profiles').upsert(updates)
            if (error) throw error
            toast.success("Profil mis à jour avec succès")
        } catch (error) {
            toast.error("Erreur lors de la mise à jour du profil")
        } finally {
            setUpdating(false)
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Mon Compte</h1>
                    <p className="text-muted-foreground">Gérez vos informations personnelles et vos préférences.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" asChild>
                        <a href="/dashboard">Accéder au Dashboard</a>
                    </Button>
                    <Button variant="destructive" size="sm" onClick={handleSignOut} className="gap-2">
                        <LogOut className="h-4 w-4" />
                        <span className="hidden sm:inline">Se déconnecter</span>
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="profile" className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
                <aside className="-mx-4 lg:w-1/5">
                    <TabsList className="flex w-full flex-row justify-start gap-2 overflow-x-auto bg-transparent p-0 lg:flex-col">
                        <TabsTrigger
                            value="profile"
                            className="justify-start gap-2 px-4 py-2 data-[state=active]:bg-muted data-[state=active]:text-primary"
                        >
                            <User className="h-4 w-4" />
                            <span className="hidden sm:inline lg:inline">Profil</span>
                        </TabsTrigger>
                        <TabsTrigger
                            value="security"
                            className="justify-start gap-2 px-4 py-2 data-[state=active]:bg-muted data-[state=active]:text-primary"
                        >
                            <Shield className="h-4 w-4" />
                            <span className="hidden sm:inline lg:inline">Sécurité</span>
                        </TabsTrigger>
                        <TabsTrigger
                            value="orders"
                            className="justify-start gap-2 px-4 py-2 data-[state=active]:bg-muted data-[state=active]:text-primary"
                        >
                            <ShoppingBag className="h-4 w-4" />
                            <span className="hidden sm:inline lg:inline">Commandes</span>
                        </TabsTrigger>
                        <TabsTrigger
                            value="settings"
                            className="justify-start gap-2 px-4 py-2 data-[state=active]:bg-muted data-[state=active]:text-primary"
                        >
                            <Settings className="h-4 w-4" />
                            <span className="hidden sm:inline lg:inline">Paramètres</span>
                        </TabsTrigger>
                    </TabsList>
                </aside>
                <div className="flex-1 lg:max-w-2xl">
                    <TabsContent value="profile" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Informations personnelles</CardTitle>
                                <CardDescription>
                                    Mettez à jour votre photo et vos détails personnels ici.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={updateProfile} className="space-y-6">
                                    <div className="flex items-center gap-6">
                                        <UserAvatar user={profile} size="xl" className="h-24 w-24" />
                                        <div className="space-y-2">
                                            <Button type="button" variant="outline" size="sm" disabled>
                                                Changer la photo
                                            </Button>
                                            <p className="text-xs text-muted-foreground">
                                                JPG, GIF ou PNG. 1MB max.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="fullName">Nom complet</Label>
                                            <Input
                                                id="fullName"
                                                value={profile?.full_name || ""}
                                                onChange={(e) => setProfile(prev => prev ? { ...prev, full_name: e.target.value } : null)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email</Label>
                                            <Input id="email" value={profile?.email || ""} readOnly className="bg-muted" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">Téléphone</Label>
                                            <Input
                                                id="phone"
                                                value={profile?.phone || ""}
                                                onChange={(e) => setProfile(prev => prev ? { ...prev, phone: e.target.value } : null)}
                                                placeholder="+243..."
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="location">Localisation</Label>
                                            <Input
                                                id="location"
                                                value={profile?.location || ""}
                                                onChange={(e) => setProfile(prev => prev ? { ...prev, location: e.target.value } : null)}
                                                placeholder="Ville, Quartier"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end">
                                        <Button type="submit" disabled={updating}>
                                            {updating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            Enregistrer les modifications
                                        </Button>
                                    </div>
                                </form >
                            </CardContent >
                        </Card >
                    </TabsContent >

                    <TabsContent value="security" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Mot de passe</CardTitle>
                                <CardDescription>
                                    Modifiez votre mot de passe pour sécuriser votre compte.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="current-password">Mot de passe actuel</Label>
                                    <Input id="current-password" type="password" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="new-password">Nouveau mot de passe</Label>
                                    <Input id="new-password" type="password" />
                                </div>
                                <Button disabled>Mettre à jour le mot de passe</Button>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="orders" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Historique des commandes</CardTitle>
                                <CardDescription>
                                    Consultez vos commandes récentes et leur statut.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {orders.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                                        <ShoppingBag className="mb-4 h-10 w-10 opacity-20" />
                                        <p>Vous n'avez pas encore passé de commande.</p>
                                        <Button variant="link" onClick={() => router.push('/produits')}>
                                            Commencer vos achats
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {orders.map((order) => (
                                            <div
                                                key={order.id}
                                                className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                                                        <ShoppingBag className="h-6 w-6 text-primary" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">Commande #{order.id.slice(0, 8)}</p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {new Date(order.created_at).toLocaleDateString('fr-FR')}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-semibold">{order.total_amount} USD</p>
                                                    <Badge variant="secondary" className="mt-1">
                                                        {order.status || 'En attente'}
                                                    </Badge>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="settings" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Notifications</CardTitle>
                                <CardDescription>
                                    Gérez vos préférences de notification par email et SMS.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between rounded-lg border p-4">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">Emails marketing</Label>
                                        <p className="text-sm text-muted-foreground">
                                            Recevoir des offres et des promotions.
                                        </p>
                                    </div>
                                    {/* Switch would go here */}
                                    <div className="h-6 w-10 rounded-full bg-muted"></div>
                                </div>
                                <div className="flex items-center justify-between rounded-lg border p-4">
                                    <div className="space-y-0.5">
                                        <Label className="text-base">Notifications de commande</Label>
                                        <p className="text-sm text-muted-foreground">
                                            Recevoir des mises à jour sur vos commandes.
                                        </p>
                                    </div>
                                    <div className="h-6 w-10 rounded-full bg-primary"></div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    )
}