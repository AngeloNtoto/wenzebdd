import { createClient } from '@/lib/supabase/client'

export interface OrderItem {
    id: string
    product_id: string
    quantity: number
    price: number
    product?: {
        title: string
        image_url: string
    }
}

export interface Order {
    id: string
    user_id: string
    total_amount: number
    status: 'pending' | 'processing' | 'completed' | 'cancelled'
    created_at: string
    items?: OrderItem[]
}

export async function getUserOrders() {
    const supabase = createClient()

    const { data: orders, error } = await supabase
        .from('orders')
        .select(`
            *,
            items:order_items(
                *,
                product:products(title, image_url)
            )
        `)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching user orders:', error)
        return []
    }

    return orders as Order[]
}

export async function createOrder(items: { id: string; price: number; quantity: number }[], totalAmount: number) {
    const supabase = createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('User not authenticated')

    // 1. Create Order
    const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
            user_id: user.id,
            total_amount: totalAmount,
            status: 'pending'
        })
        .select()
        .single()

    if (orderError) throw orderError

    // 2. Create Order Items
    const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.id,
        quantity: item.quantity,
        price: item.price
    }))

    const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems)

    if (itemsError) throw itemsError // Note: In a real app, we'd want a transaction here

    return order
}
