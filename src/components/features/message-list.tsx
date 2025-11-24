"use client"

import { useEffect, useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { UserAvatar } from "@/components/ui/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Search, Plus } from "lucide-react"
import { getUserConversations, Conversation } from "@/lib/api/conversations"
import { createClient } from "@/lib/supabase/client"
import { formatDistanceToNow } from "date-fns"
import { fr } from "date-fns/locale"
import { NewChatModal } from "./new-chat-modal"
import { Badge } from "@/components/ui/badge"
import { usePresence } from "@/lib/hooks/use-presence" // ⚠️ adapte le chemin

interface MessageListProps {
    userId: string
    selectedConversationId?: string
    onSelectConversation?: (conversationId: string) => void
}

type ConversationWithUnread = Conversation & {
    unread_count: number
}

export function MessageList({
    userId,
    selectedConversationId,
    onSelectConversation,
}: MessageListProps) {
    const [conversations, setConversations] = useState<ConversationWithUnread[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [isNewChatOpen, setIsNewChatOpen] = useState(false)

    useEffect(() => {
        async function loadConversations() {
            const data = await getUserConversations(userId)
            setConversations(data)
            setLoading(false)
        }
        loadConversations()
    }, [userId])

    useEffect(() => {
        const supabase = createClient()

        const conversationChannel = supabase
            .channel("conversations")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "conversations",
                    filter: `participant1_id=eq.${userId}`,
                },
                () => {
                    getUserConversations(userId).then(setConversations)
                },
            )
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "conversations",
                    filter: `participant2_id=eq.${userId}`,
                },
                () => {
                    getUserConversations(userId).then(setConversations)
                },
            )
            .subscribe()

        const messagesChannel = supabase
            .channel("conversations-unread")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "messages",
                    filter: `receiver_id=eq.${userId}`,
                },
                () => {
                    getUserConversations(userId).then(setConversations)
                },
            )
            .subscribe()

        return () => {
            supabase.removeChannel(conversationChannel)
            supabase.removeChannel(messagesChannel)
        }
    }, [userId])

    const getOtherParticipant = (conv: ConversationWithUnread) => {
        return conv.participant1_id === userId ? conv.participant2 : conv.participant1
    }

    const getOtherParticipantId = (conv: ConversationWithUnread) => {
        return conv.participant1_id === userId
            ? conv.participant2?.id
            : conv.participant1?.id
    }

    const filteredConversations = conversations.filter((conv) => {
        const otherUser = getOtherParticipant(conv)
        return otherUser?.full_name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase())
    })

    if (loading) {
        return (
            <div className="space-y-4 p-4">
                <div className="relative mb-4">
                    <Skeleton className="h-10 w-full rounded-full" />
                </div>
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-3 p-2">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-24" />
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full bg-background/50 backdrop-blur-sm">
            {/* Header */}
            <div className="p-3 md:p-4 border-b bg-background/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center justify-between mb-3 md:mb-4 px-1">
                    <h2 className="text-lg md:text-xl font-bold">Discussions</h2>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-full hover:bg-primary/10 hover:text-primary"
                        onClick={() => setIsNewChatOpen(true)}
                    >
                        <Plus className="h-5 w-5" />
                    </Button>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Rechercher..."
                        className="pl-9 h-9 md:h-10 rounded-full bg-muted/50 border-muted-foreground/20 focus-visible:ring-primary/20 text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Liste des conversations */}
            <div className="flex-1 overflow-y-auto">
                <div className="p-2 space-y-1">
                    {filteredConversations.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground mt-10">
                            <p className="text-sm">Aucune conversation trouvée</p>
                            <Button
                                variant="link"
                                className="mt-2 text-primary"
                                onClick={() => setIsNewChatOpen(true)}
                            >
                                Démarrer une conversation
                            </Button>
                        </div>
                    ) : (
                        filteredConversations.map((conv) => {
                            const otherUser = getOtherParticipant(conv)
                            const otherUserId = getOtherParticipantId(conv)
                            const isSelected = selectedConversationId === conv.id

                            return (
                                <ConversationRow
                                    key={conv.id}
                                    conv={conv}
                                    isSelected={isSelected}
                                    otherUser={otherUser}
                                    otherUserId={otherUserId || ""}
                                    onClick={() => onSelectConversation?.(conv.id)}
                                />
                            )
                        })
                    )}
                </div>
            </div>

            <NewChatModal
                isOpen={isNewChatOpen}
                onClose={() => setIsNewChatOpen(false)}
                currentUserId={userId}
                onConversationCreated={(id) => {
                    onSelectConversation?.(id)
                    setIsNewChatOpen(false)
                }}
            />
        </div>
    )
}

interface ConversationRowProps {
    conv: ConversationWithUnread
    isSelected: boolean
    otherUser?: { id?: string; full_name: string; avatar_url?: string }
    otherUserId: string
    onClick: () => void
}

function ConversationRow({
    conv,
    isSelected,
    otherUser,
    otherUserId,
    onClick,
}: ConversationRowProps) {
    const { isOnline } = usePresence(otherUserId)

    const lastMessagePreview =
        conv.last_message_content && conv.last_message_content.trim().length > 0
            ? conv.last_message_content
            : "Cliquez pour voir les messages..."

    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group relative overflow-hidden active:scale-[0.98]
        ${isSelected
                    ? "bg-primary/10 text-primary shadow-sm"
                    : "hover:bg-muted/80 text-foreground"
                }`}
        >
            {isSelected && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full" />
            )}

            <div className="relative">
                <UserAvatar
                    user={{
                        full_name: otherUser?.full_name || "Utilisateur",
                        avatar_url: otherUser?.avatar_url || "",
                        role: (otherUser as any)?.role // Cast because ConversationWithUnread might not fully reflect the updated type yet or TS issue
                    }}
                    size="md"
                    className="h-10 w-10 md:h-12 md:w-12"
                    showBadge={true}
                />

                {/* Pastille présence */}
                {isOnline ? (<span
                    className={"absolute bottom-0 right-0 h-2.5 w-2.5 md:h-3 md:w-3 rounded-full border-2 border-background bg-green-500 animate-pulse"
                    }
                />) : <span></span>}

            </div>

            <div className="flex-1 text-left overflow-hidden">
                <div className="flex items-center justify-between mb-0.5">
                    <p
                        className={`font-semibold text-sm truncate ${isSelected ? "text-primary" : ""
                            }`}
                    >
                        {otherUser?.full_name}
                    </p>
                    {conv.last_message_at && (
                        <span className="text-[10px] text-muted-foreground font-medium">
                            {formatDistanceToNow(new Date(conv.last_message_at), {
                                addSuffix: false,
                                locale: fr,
                            }).replace("environ ", "")}
                        </span>
                    )}
                </div>

                <div className="flex items-center justify-between gap-2">
                    <p
                        className={`text-xs truncate pr-4 ${isSelected
                            ? "text-primary/70 font-medium"
                            : "text-muted-foreground"
                            }`}
                    >
                        {lastMessagePreview}
                    </p>

                    {conv.unread_count > 0 && (
                        <Badge
                            variant="default"
                            className="ml-2 h-5 min-w-[1.5rem] px-1.5 rounded-full text-[10px] flex items-center justify-center bg-primary text-primary-foreground"
                        >
                            {conv.unread_count > 9 ? "9+" : conv.unread_count}
                        </Badge>
                    )}
                </div>
            </div>
        </button>
    )
}
