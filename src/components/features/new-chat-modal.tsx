"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, Loader2, MessageCirclePlus } from "lucide-react"
import { searchUsers, UserProfile } from "@/lib/api/users"
import { createConversation } from "@/lib/api/conversations"
import { useRouter } from "next/navigation"

interface NewChatModalProps {
    isOpen: boolean
    onClose: () => void
    currentUserId: string
    onConversationCreated: (conversationId: string) => void
}

export function NewChatModal({ isOpen, onClose, currentUserId, onConversationCreated }: NewChatModalProps) {
    const [searchQuery, setSearchQuery] = useState("")
    const [users, setUsers] = useState<UserProfile[]>([])
    const [loading, setLoading] = useState(false)
    const [creating, setCreating] = useState(false)
    const router = useRouter()

    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.trim()) {
                setLoading(true)
                const results = await searchUsers(searchQuery)
                setUsers(results.filter(u => u.id !== currentUserId))
                setLoading(false)
            } else {
                setUsers([])
            }
        }, 300)

        return () => clearTimeout(delayDebounceFn)
    }, [searchQuery, currentUserId])

    const handleUserSelect = async (userId: string) => {
        setCreating(true)
        try {
            const conversation = await createConversation(currentUserId, userId)
            if (conversation) {
                onConversationCreated(conversation.id)
                onClose()
            }
        } catch (error) {
            console.error("Error creating conversation:", error)
        } finally {
            setCreating(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px] p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-4 border-b">
                    <DialogTitle className="flex items-center gap-2">
                        <MessageCirclePlus className="h-5 w-5" />
                        Nouvelle conversation
                    </DialogTitle>
                </DialogHeader>

                <div className="p-4 border-b bg-muted/30">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher un utilisateur..."
                            className="pl-9 bg-background"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            autoFocus
                        />
                    </div>
                </div>

                <ScrollArea className="h-[300px]">
                    {loading ? (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                            <Loader2 className="h-6 w-6 animate-spin mr-2" />
                            Recherche...
                        </div>
                    ) : users.length > 0 ? (
                        <div className="p-2 space-y-1">
                            {users.map((user) => (
                                <button
                                    key={user.id}
                                    onClick={() => handleUserSelect(user.id)}
                                    disabled={creating}
                                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left disabled:opacity-50"
                                >
                                    <Avatar>
                                        <AvatarImage src={user.avatar_url} />
                                        <AvatarFallback>{user.full_name?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <p className="font-medium text-sm">{user.full_name}</p>
                                    </div>
                                    {creating && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                                </button>
                            ))}
                        </div>
                    ) : searchQuery ? (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4 text-center">
                            <p>Aucun utilisateur trouvé</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4 text-center">
                            <p className="text-sm">Recherchez un utilisateur pour démarrer une discussion</p>
                        </div>
                    )}
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
