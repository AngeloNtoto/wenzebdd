import { createClient } from '@/lib/supabase/client'

// Scoring weights
const WEIGHTS = {
    VIEW: 1,
    LIKE: 5,
    SHARE: 10,
    CLICK: 2,
    RECENCY_DECAY: 0.95, // Decay factor per day
}

export async function trackInteraction(
    productId: string,
    type: 'view' | 'click' | 'share' | 'like' | 'contact'
) {
    const supabase = createClient()

    // Get current user if any
    const { data: { user } } = await supabase.auth.getUser()

    await supabase.from('interaction_logs').insert({
        user_id: user?.id,
        product_id: productId,
        interaction_type: type,
    })
}

export async function trackSearch(query: string, filters?: any) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    await supabase.from('search_logs').insert({
        user_id: user?.id,
        query,
        filters,
    })
}

// This function would typically run in a cron job or Edge Function
export function calculateProductScore(
    views: number,
    likes: number,
    shares: number,
    clicks: number,
    createdAt: string
) {
    const now = new Date()
    const created = new Date(createdAt)
    const daysSinceCreation = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))

    const recencyFactor = Math.pow(WEIGHTS.RECENCY_DECAY, daysSinceCreation)

    const rawScore =
        (views * WEIGHTS.VIEW) +
        (likes * WEIGHTS.LIKE) +
        (shares * WEIGHTS.SHARE) +
        (clicks * WEIGHTS.CLICK)

    return rawScore * recencyFactor
}
