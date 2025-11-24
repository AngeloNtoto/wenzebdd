import { createClient } from "@/lib/supabase/client"

export interface UserProfile {
    id: string
    full_name: string
    avatar_url?: string
}

export async function searchUsers(query: string): Promise<UserProfile[]> {
    const supabase = createClient()

    if (!query.trim()) return []

    const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .ilike('full_name', `%${query}%`)
        .limit(10)

    if (error) {
        console.error('Error searching users:', error)
        return []
    }

    return data || []
}
