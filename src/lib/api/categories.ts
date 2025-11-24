import { createClient } from "@/lib/supabase/client"

export interface Category {
    id: string
    name: string
    slug: string
    icon?: string
}

export async function getCategories() {
    const supabase = createClient()

    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name')

    if (error) {
        console.error('Error fetching categories:', error)
        return []
    }

    return data as Category[]
}
