import { createClient } from '@/lib/supabase/client'

export interface DashboardStats {
    totalSales: number
    orderCount: number
    activeProducts: number
    totalViews: number
    salesGrowth: number // Percentage
    ordersGrowth: number // Percentage
}

export async function getDashboardStats(): Promise<DashboardStats> {
    const supabase = createClient()

    // 1. Get Total Sales & Order Count
    // Note: Aggregations are better done via RPC or Edge Functions in production
    // For MVP, we'll fetch and calculate client-side (limit to recent for perf if needed)
    const { data: orders } = await supabase
        .from('orders')
        .select('total_amount, created_at')

    const totalSales = orders?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0
    const orderCount = orders?.length || 0

    // 2. Get Active Products
    const { count: activeProducts } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })

    // 3. Get Total Views (from products table)
    const { data: products } = await supabase
        .from('products')
        .select('views')

    const totalViews = products?.reduce((sum, p) => sum + (p.views || 0), 0) || 0

    // Mocking growth for now as we don't have historical snapshots easily accessible without more complex queries
    return {
        totalSales,
        orderCount,
        activeProducts: activeProducts || 0,
        totalViews,
        salesGrowth: 20.1, // Mocked for MVP
        ordersGrowth: 15.5 // Mocked for MVP
    }
}

export async function getRecentSales(limit = 5) {
    const supabase = createClient()

    const { data, error } = await supabase
        .from('orders')
        .select(`
            id,
            total_amount,
            created_at,
            user:profiles(full_name, email, avatar_url, role)
        `)
        .order('created_at', { ascending: false })
        .limit(limit)

    if (error) {
        console.error('Error fetching recent sales:', error)
        return []
    }

    return data.map((order: any) => ({
        name: order.user?.full_name || 'Utilisateur inconnu',
        email: order.user?.email || 'Email masqué',
        amount: `+$${Number(order.total_amount).toFixed(2)}`,
        avatar: order.user?.avatar_url,
        role: order.user?.role,
        fallback: order.user?.full_name?.charAt(0) || 'U'
    }))
}

export async function getTopProducts(limit = 5) {
    const supabase = createClient()

    // Complex query to join order_items and group by product
    // For MVP, we will use the 'views' and 'likes' from products table as a proxy for popularity
    // Or fetch products with highest sales if we had a counter.

    const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('views', { ascending: false })
        .limit(limit)

    if (error) return []

    return data.map(p => ({
        name: p.title,
        category: 'Général', // We'd need to fetch category name
        sales: p.views, // Using views as proxy for "sales/interest" for now
        revenue: `$${p.price}`,
        status: 'En stock'
    }))
}

export async function getSalesChartData() {
    // This would typically require a Postgres function to group by month
    // For MVP, returning static structure but we could populate it if we had enough data
    return [
        { name: "Jan", total: 0 },
        { name: "Fév", total: 0 },
        { name: "Mar", total: 0 },
        { name: "Avr", total: 0 },
        { name: "Mai", total: 0 },
        { name: "Juin", total: 0 },
        { name: "Juil", total: 0 },
    ]
}
