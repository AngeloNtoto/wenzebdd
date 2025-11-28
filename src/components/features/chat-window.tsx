"use client"

import { useEffect, useState, useRef } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { UserAvatar } from "@/components/ui/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
    Send,
    ArrowLeft,
    Phone,
    Video,
    MoreVertical,
    Paperclip,
    Smile,
    ShoppingBag,
} from "lucide-react"
import {
    getConversationMessages,
    sendMessage,
    markMessagesAsRead,
    Message,
} from "@/lib/api/conversations"
import { createClient } from "@/lib/supabase/client"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { toast } from "sonner"
import { useMessages } from "@/lib/context/message-context"
import { usePresence } from "@/lib/hooks/use-presence"

interface ChatWindowProps {
    conversationId: string
    currentUserId: string
    otherUser: {
        id?: string
        full_name: string
        avatar_url?: string
    }
    onBack?: () => void
}

export function ChatWindow({
    conversationId,
    currentUserId,
    otherUser,
    onBack,
}: ChatWindowProps) {
    const [messages, setMessages] = useState<Message[]>([])
    const [loading, setLoading] = useState(true)
    const [inputValue, setInputValue] = useState("")
    const [sending, setSending] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const { isOnline } = usePresence(otherUser?.id || "")
    const { refreshUnreadCount } = useMessages() // ✅ on récupère le refresh global

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    // Petit helper pour marquer lus en DB + en local + maj compteur
    const markAllAsReadLocally = async (msgs: Message[]) => {
        const hasUnreadFromOther = msgs.some(
            (m) => m.sender_id !== currentUserId && !m.is_read,
        )
        if (!hasUnreadFromOther) return

        // 1) DB
        await markMessagesAsRead(conversationId, currentUserId)

        // 2) UI local
        setMessages((prev) =>
            prev.map((m) =>
                m.sender_id !== currentUserId ? { ...m, is_read: true } : m,
            ),
        )

        // 3) compteur global
        await refreshUnreadCount()
    }

    // Chargement initial
    useEffect(() => {
        async function loadMessages() {
            const data = await getConversationMessages(conversationId)
            setMessages(data)
            setLoading(false)

            // dès qu’on ouvre la convo : on marque lus l'incoming
            await markAllAsReadLocally(data)
        }
        loadMessages()
    }, [conversationId, currentUserId])

    // Realtime : on écoute surtout les INSERT (nouveaux messages)
    useEffect(() => {
        const supabase = createClient()

        const channel = supabase
            .channel(`messages:${conversationId}`)
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "messages",
                    filter: `conversation_id=eq.${conversationId}`,
                },
                async (payload) => {
                    const newMessage = payload.new as Message

                    setMessages((prev) => {
                        if (prev.find((m) => m.id === newMessage.id)) {
                            return prev
                        }
                        return [...prev, newMessage]
                    })

                    // Si c'est un message reçu : on le marque lu direct
                    if (newMessage.sender_id !== currentUserId) {
                        await markAllAsReadLocally([
                            ...messages,
                            newMessage,
                        ])
                    }
                },
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [conversationId, currentUserId, messages]) // ⚠️ dépendances : messages pour build le tableau passé

    // Scroll en bas à chaque changement de messages
    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!inputValue.trim() || sending) return

        setSending(true)
        try {
            await sendMessage(conversationId, currentUserId, inputValue.trim())
            setInputValue("")
            // pas besoin de toucher au read ici : c'est un message sortant
        } catch (error) {
            console.error(error)
            toast.error("Erreur lors de l'envoi du message")
        } finally {
            setSending(false)
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col h-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="border-b p-4 flex items-center gap-3 h-[70px]">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-20" />
                    </div>
                </div>
                <div className="flex-1 p-4 space-y-4">
                    <Skeleton className="h-16 w-3/4 rounded-2xl rounded-tl-none" />
                    <Skeleton className="h-16 w-2/3 ml-auto rounded-2xl rounded-tr-none" />
                    <Skeleton className="h-16 w-3/4 rounded-2xl rounded-tl-none" />
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            {/* Header */}
            <div className="border-b p-3 md:p-4 flex items-center justify-between h-[60px] md:h-[70px] bg-background/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-2 md:gap-3">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="md:hidden -ml-2 text-muted-foreground hover:text-foreground"
                        onClick={onBack}
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div className="relative">
                        <UserAvatar
                            user={{
                                full_name: otherUser.full_name,
                                avatar_url: otherUser.avatar_url || "",
                                role: (otherUser as any)?.role
                            }}
                            size="md"
                            className="h-8 w-8 md:h-10 md:w-10"
                        />
                        {isOnline?(<span className="absolute bottom-0 right-0 h-2.5 w-2.5 md:h-3 md:w-3 rounded-full bg-green-500 border-2 border-background animate-pulse" />):null}
                    </div>
                    <div>
                        <p className="font-semibold text-sm leading-none">
                            {otherUser.full_name}
                        </p>
                        <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5 md:mt-1 font-medium">
                            {isOnline ? "En ligne" : "Hors ligne"}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-0.5 md:gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 md:h-10 md:w-10 text-muted-foreground hover:text-primary"
                    >
                        <Phone className="h-4 w-4 md:h-5 md:w-5" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 md:h-10 md:w-10 text-muted-foreground hover:text-primary"
                    >
                        <Video className="h-4 w-4 md:h-5 md:w-5" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 md:h-10 md:w-10 text-muted-foreground hover:text-primary"
                    >
                        <MoreVertical className="h-4 w-4 md:h-5 md:w-5" />
                    </Button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 md:p-4" ref={scrollRef}>
                <div className="space-y-4 md:space-y-6 pb-4">
                    {messages.map((message, index) => {
                        const isOwn = message.sender_id === currentUserId
                        const isLastInGroup =
                            index === messages.length - 1 ||
                            messages[index + 1].sender_id !== message.sender_id

                        return (
                            <div
                                key={message.id}
                                className={`flex gap-2 ${isOwn ? "justify-end" : "justify-start"}`}
                            >
                                {/* Avatar côté receveur */}
                                {!isOwn && (
                                    <div className="w-6 md:w-8 flex-shrink-0 flex flex-col justify-end">
                                        {/* tu peux ajouter l'avatar de l'autre ici si tu veux le regrouper */}
                                    </div>
                                )}

                                <div
                                    className={`flex flex-col ${isOwn ? "items-end" : "items-start"
                                        } max-w-[85%] md:max-w-[75%]`}
                                >
                                    <div
                                        className={`px-3 py-2 md:px-4 md:py-2.5 shadow-sm text-sm relative group transition-all duration-200
                      ${isOwn
                                                ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm"
                                                : "bg-muted/80 backdrop-blur-sm text-foreground rounded-2xl rounded-tl-sm border border-border/50"
                                            }
                      ${!isLastInGroup && isOwn ? "rounded-br-md" : ""}
                      ${!isLastInGroup && !isOwn ? "rounded-bl-md" : ""}
                    `}
                                    >
                                        <p className="leading-relaxed text-[13px] md:text-sm">
                                            {message.content}
                                        </p>

                                        {/* Heure + sac lu / non lu */}
                                        <div
                                            className={`flex items-center gap-1 text-[10px] mt-1 opacity-70 ${isOwn
                                                ? "justify-end text-primary-foreground/90"
                                                : "text-muted-foreground"
                                                }`}
                                        >
                                            <span>
                                                {format(new Date(message.created_at), "HH:mm", {
                                                    locale: fr,
                                                })}
                                            </span>
                                            {isOwn && (
                                                <span className="ml-0.5 flex items-center">
                                                    <ShoppingBag
                                                        className={`h-3 w-3 transition-transform duration-150 ${message.is_read
                                                            ? "scale-110 text-emerald-400" // sac "ouvert" = lu
                                                            : "opacity-60 text-primary-foreground" // sac "fermé" = non lu
                                                            }`}
                                                        aria-label={
                                                            message.is_read ? "Message lu" : "Message envoyé"
                                                        }
                                                    />
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input */}
            <div className="p-2 md:p-4 bg-background/80 backdrop-blur-md border-t pb-safe">
                <form
                    onSubmit={handleSend}
                    className="flex items-end gap-2 max-w-4xl mx-auto relative"
                >
                    <div className="flex gap-1 absolute left-1 md:left-2 bottom-1.5 md:bottom-2.5 z-10">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 md:h-8 md:w-8 text-muted-foreground hover:text-primary rounded-full"
                        >
                            <Paperclip className="h-4 w-4" />
                        </Button>
                    </div>

                    <Input
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Message..."
                        disabled={sending}
                        className="flex-1 pl-10 pr-10 md:pl-12 md:pr-12 py-5 md:py-6 rounded-full border-muted-foreground/20 bg-muted/30 focus-visible:ring-primary/20 focus-visible:border-primary/50 transition-all shadow-sm text-sm md:text-base"
                    />

                    <div className="flex gap-1 absolute right-12 md:right-16 bottom-1.5 md:bottom-2.5 z-10">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 md:h-8 md:w-8 text-muted-foreground hover:text-primary rounded-full"
                        >
                            <Smile className="h-4 w-4" />
                        </Button>
                    </div>

                    <Button
                        type="submit"
                        size="icon"
                        disabled={!inputValue.trim() || sending}
                        className="h-10 w-10 md:h-12 md:w-12 rounded-full shadow-md shrink-0 bg-primary hover:bg-primary/90 transition-all hover:scale-105 active:scale-95"
                    >
                        <Send className="h-4 w-4 md:h-5 md:w-5 ml-0.5" />
                    </Button>
                </form>
            </div>
        </div>
    )
}
