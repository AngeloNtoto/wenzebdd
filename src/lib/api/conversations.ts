import { createClient } from "@/lib/supabase/client"

export interface Conversation {
    id: string
    participant1_id: string
    participant2_id: string
    last_message_at: string
    last_message_content?: string | null
    last_message_sender_id?: string | null   // 👈 nouveau
    created_at: string
    participant1?: {
        id: string
        full_name: string
        avatar_url?: string
        role?: string
    }
    participant2?: {
        id: string
        full_name: string
        avatar_url?: string
        role?: string
    }
}

export interface Message {
    id: string
    conversation_id: string
    sender_id: string
    receiver_id: string
    content: string
    is_read: boolean
    created_at: string
}

type ConversationWithUnread = Conversation & { unread_count: number }

export async function getUserConversations(userId: string) {
    const supabase = createClient()

    // 1️⃣ Récupérer les conversations brutes (sans embed)
    const { data, error } = await supabase
        .from("conversations")
        .select("id, participant1_id, participant2_id, last_message_at, last_message_content, created_at")
        .or(`participant1_id.eq.${userId},participant2_id.eq.${userId}`)
        .order("last_message_at", { ascending: false })

    if (error) {
        console.error("Error fetching conversations:", error)
        return []
    }

    const conversations = (data || []) as Conversation[]

    if (conversations.length === 0) {
        return [] as ConversationWithUnread[]
    }

    // 2️⃣ Récupérer tous les profils nécessaires en une seule requête
    const participantIds = Array.from(
        new Set(
            conversations
                .flatMap((c) => [c.participant1_id, c.participant2_id])
                .filter(Boolean),
        ),
    ) as string[]

    const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url, role")
        .in("id", participantIds)

    if (profilesError) {
        console.error("Error fetching profiles:", profilesError)
        // On continue quand même, mais sans infos de profil
    }

    const profileMap = new Map(
        (profiles || []).map((p) => [p.id, p]),
    )

    // 3️⃣ Injecter participant1 / participant2 + compter les non lus
    const conversationsWithUnread: ConversationWithUnread[] = await Promise.all(
        conversations.map(async (conv) => {
            const participant1 = profileMap.get(conv.participant1_id)
            const participant2 = profileMap.get(conv.participant2_id)

            // Compter les messages non lus pour CE user dans CETTE conversation
            const { count, error: countError } = await supabase
                .from("messages")
                .select("*", { count: "exact", head: true })
                .eq("conversation_id", conv.id)
                .eq("is_read", false)
                .eq("receiver_id", userId)

            if (countError) {
                console.error("Error counting unread messages:", countError)
            }

            return {
                ...conv,
                participant1: participant1
                    ? {
                        id: participant1.id,
                        full_name: participant1.full_name,
                        avatar_url: participant1.avatar_url,
                        role: participant1.role,
                    }
                    : undefined,
                participant2: participant2
                    ? {
                        id: participant2.id,
                        full_name: participant2.full_name,
                        avatar_url: participant2.avatar_url,
                        role: participant2.role,
                    }
                    : undefined,
                unread_count: count || 0,
            }
        }),
    )

    return conversationsWithUnread
}

export async function createConversation(user1Id: string, user2Id: string) {
    const supabase = createClient()

    const { data: existing, error: existingError } = await supabase
        .from("conversations")
        .select("*")
        .or(
            `and(participant1_id.eq.${user1Id},participant2_id.eq.${user2Id}),and(participant1_id.eq.${user2Id},participant2_id.eq.${user1Id})`,
        )
        .maybeSingle() // 👉 mieux que single() si 0 ou 1 ligne

    if (existingError) {
        console.log("EXISTING_CONV_ERROR", existingError)
    }

    if (existing) {
        return existing
    }

    const { data: newConv, error } = await supabase
        .from("conversations")
        .insert({
            participant1_id: user1Id,
            participant2_id: user2Id,
        })
        .select()
        .single()

    if (error) {
        console.error("CREATE_CONVERSATION_ERROR", error)
        throw error
    }

    return newConv
}


export async function getConversationMessages(conversationId: string) {
    const supabase = createClient()

    const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true })

    if (error) {
        console.error("Error fetching messages:", error)
        return []
    }

    return data as Message[]
}

export async function sendMessage(
    conversationId: string,
    senderId: string,
    content: string,
) {
    const supabase = createClient()

    // 1️⃣ Récupérer la conversation pour déduire le receiver_id
    const { data: conversation, error: convError } = await supabase
        .from("conversations")
        .select("id, participant1_id, participant2_id")
        .eq("id", conversationId)
        .single()

    if (convError || !conversation) {
        console.error("Error fetching conversation", convError)
        throw new Error("Impossible de récupérer la conversation")
    }

    const receiverId =
        conversation.participant1_id === senderId
            ? conversation.participant2_id
            : conversation.participant1_id

    if (!receiverId) {
        throw new Error("Impossible de déterminer le destinataire du message")
    }

    // 2️⃣ Insérer le message (on récupère created_at)
    // 3️⃣ Insérer le message avec sender + receiver
    const { data: message, error: messageError } = await supabase
        .from("messages")
        .insert({
            conversation_id: conversationId,
            sender_id: senderId,
            receiver_id: receiverId,
            content,
            is_read: false,
        })
        .select()
        .single()

    if (messageError || !message) {
        console.error("Error sending message", messageError)
        throw messageError
    }

    // 4️⃣ Mettre à jour last_message_* de la conversation
    const { error: updateError } = await supabase
        .from("conversations")
        .update({
            last_message_at: message.created_at,
            last_message_content: content,
            last_message_sender_id: senderId,   // 🔥 c'est ça qui nous intéresse
        })
        .eq("id", conversationId)

    if (updateError) {
        console.error("Error updating conversation last_message fields:", updateError)
    }

    return message as Message

}


export async function markMessagesAsRead(
    conversationId: string,
    userId: string,
) {
    const supabase = createClient()

    const { error } = await supabase
        .from("messages")
        .update({ is_read: true })
        .eq("conversation_id", conversationId)
        .eq("receiver_id", userId)
        .eq("is_read", false)

    if (error) {
        console.error("Error marking messages as read:", error)
    }
}

export async function getUnreadCount(userId: string) {
    const supabase = createClient()

    // Récupérer les conversations où l'utilisateur est participant
    const { data: conversations, error: convError } = await supabase
        .from("conversations")
        .select("id")
        .or(`participant1_id.eq.${userId},participant2_id.eq.${userId}`)

    if (convError) {
        console.error("Error fetching conversations for unread count", convError)
        return 0
    }

    if (!conversations || conversations.length === 0) return 0

    const conversationIds = conversations.map((c) => c.id)

    const { count, error } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .in("conversation_id", conversationIds)
        .eq("is_read", false)
        .eq("receiver_id", userId)

    if (error) {
        console.error("Error counting unread messages:", error)
        return 0
    }

    return count || 0
}
