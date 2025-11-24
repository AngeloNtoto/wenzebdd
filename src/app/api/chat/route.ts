import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
    const supabase = await createClient()
    const { messages } = await req.json()

    // Check if user is authenticated (optional, but recommended for rate limiting)
    const { data: { user } } = await supabase.auth.getUser()

    // Basic mock response logic for now
    // In a real implementation, you would call OpenAI/Anthropic API here
    const lastMessage = messages[messages.length - 1]
    const userQuery = lastMessage.content.toLowerCase()

    let responseText = "Je ne suis pas sûr de comprendre. Pouvez-vous préciser ?"

    if (userQuery.includes('bonjour') || userQuery.includes('salut')) {
        responseText = "Bonjour ! Comment puis-je vous aider à trouver un produit aujourd'hui ?"
    } else if (userQuery.includes('prix') || userQuery.includes('coûte')) {
        responseText = "Les prix varient selon les vendeurs. Vous pouvez utiliser les filtres pour trier par prix."
    } else if (userQuery.includes('vêtement') || userQuery.includes('habit')) {
        responseText = "Nous avons une large sélection de vêtements. Jetez un œil à la catégorie 'Vêtements'."
    } else {
        responseText = "Je cherche ça pour vous... (Simulation d'IA: Je recommanderais de regarder dans la section 'Nouveautés')"
    }

    return NextResponse.json({
        role: 'assistant',
        content: responseText,
    })
}
