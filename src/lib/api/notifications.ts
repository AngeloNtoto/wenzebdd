import { createClient } from "@/lib/supabase/client"

export interface Notification {
    id: string
    user_id: string
    title: string
    message: string
    type: 'info' | 'warning' | 'success' | 'admin_alert'
    is_read: boolean
    link?: string
    created_at: string
}

export async function getUserNotifications(userId: string) {
    const supabase = createClient()

    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50)

    if (error) throw error
    return data as Notification[]
}

export async function getUnreadNotificationCount(userId: string) {
    const supabase = createClient()

    const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_read', false)

    if (error) throw error
    return count || 0
}

export async function markNotificationAsRead(notificationId: string) {
    const supabase = createClient()

    const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId)

    if (error) throw error
}

export async function markAllNotificationsAsRead(userId: string) {
    const supabase = createClient()

    const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false)

    if (error) throw error
}

export async function sendNotification(
    userId: string,
    title: string,
    message: string,
    type: Notification['type'] = 'info',
    link?: string
) {
    const supabase = createClient()

    const { error } = await supabase
        .from('notifications')
        .insert({
            user_id: userId,
            title,
            message,
            type,
            link
        })

    if (error) throw error
}

export async function broadcastNotification(
    title: string,
    message: string,
    type: Notification['type'] = 'admin_alert'
) {
    const supabase = createClient()

    // 1. Get all user IDs
    // Note: In a large app, this should be done via a database function or batch processing
    const { data: users } = await supabase
        .from('profiles')
        .select('id')

    if (!users?.length) return

    // 2. Prepare batch insert
    const notifications = users.map(user => ({
        user_id: user.id,
        title,
        message,
        type
    }))

    const { error } = await supabase
        .from('notifications')
        .insert(notifications)

    if (error) throw error
}
