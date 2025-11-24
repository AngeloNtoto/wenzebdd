import { createClient } from "@/lib/supabase/client"
import { UserProfile } from "./users"
export type { UserProfile }
import { Product } from "./products"

export interface AdminStats {
    totalUsers: number
    totalProducts: number
    totalOrders: number // Mocked for now if no orders table
    activeListings: number
}

export async function getAdminStats(): Promise<AdminStats> {
    const supabase = createClient()

    const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })

    const { count: totalProducts } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })

    const { count: activeListings } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active') // Assuming status column exists or we check availability

    // Mock orders for now if table structure isn't fully known or populated
    let totalOrders = 0
    try {
        const { count } = await supabase
            .from('orders')
            .select('*', { count: 'exact', head: true })
            .maybeSingle()
        totalOrders = count || 0
    } catch (e) {
        totalOrders = 0
    }

    return {
        totalUsers: totalUsers || 0,
        totalProducts: totalProducts || 0,
        totalOrders: totalOrders || 0,
        activeListings: activeListings || 0
    }
}

export async function getAdminUsers(page = 1, limit = 20, search = "") {
    const supabase = createClient()
    const from = (page - 1) * limit
    const to = from + limit - 1

    let query = supabase
        .from('profiles')
        .select('*', { count: 'exact' })
        .range(from, to)
        .order('created_at', { ascending: false })

    if (search) {
        query = query.ilike('full_name', `%${search}%`)
    }

    const { data, error, count } = await query

    if (error) throw error

    return { data: data as UserProfile[], count: count || 0 }
}

export async function deleteUser(userId: string) {
    const supabase = createClient()

    // Delete from auth.users requires service role key usually, 
    // but deleting from profiles might trigger a cascade if set up, 
    // or we just delete the profile data visible to the app.
    // For a real admin delete, we'd need an Edge Function with service role.
    // Here we'll try deleting the profile.

    const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId)

    if (error) throw error
}

export async function getAdminProducts(page = 1, limit = 20, search = "") {
    const supabase = createClient()
    const from = (page - 1) * limit
    const to = from + limit - 1

    let query = supabase
        .from('products')
        .select('*, seller:profiles(full_name)', { count: 'exact' })
        .range(from, to)
        .order('created_at', { ascending: false })

    if (search) {
        query = query.ilike('title', `%${search}%`)
    }

    const { data, error, count } = await query

    if (error) throw error

    return { data: data as (Product & { seller: { full_name: string } })[], count: count || 0 }
}

export async function deleteProduct(productId: string) {
    const supabase = createClient()

    const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)

    if (error) throw error
}
