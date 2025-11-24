"use client"

import * as React from "react"
import { Send, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

interface Message {
    id: string
    role: "user" | "assistant"
    content: string
}

interface ChatbotProps {
    isOpen: boolean
    onClose: () => void
}

export function Chatbot({ isOpen, onClose }: ChatbotProps) {
    const [messages, setMessages] = React.useState<Message[]>([
        {
            id: "1",
            role: "assistant",
            content: "Bonjour ! Je suis l'assistant Wenzebdd. Je peux vous aider à trouver un produit ou vous orienter dans le marché. Que cherchez-vous ?",
        },
    ])
    const [input, setInput] = React.useState("")

    const handleSend = () => {
        if (!input.trim()) return

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input,
        }

        setMessages((prev) => [...prev, userMessage])
        setInput("")

        // Simulate response
        setTimeout(() => {
            const botMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: "Je cherche des produits correspondants à votre demande... (Ceci est une démo)",
            }
            setMessages((prev) => [...prev, botMessage])
        }, 1000)
    }

    if (!isOpen) return null

    return (
        <Card className="fixed bottom-24 right-6 z-40 w-[90vw] max-w-[350px] shadow-xl animate-in slide-in-from-bottom-10 fade-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
                <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src="/bot-avatar.png" />
                        <AvatarFallback>WB</AvatarFallback>
                    </Avatar>
                    <div>
                        <CardTitle className="text-sm font-bold">Assistant Wenzebdd</CardTitle>
                        <p className="text-xs text-muted-foreground">En ligne</p>
                    </div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
                    <X className="h-4 w-4" />
                    <span className="sr-only">Fermer</span>
                </Button>
            </CardHeader>
            <CardContent className="p-0">
                <ScrollArea className="h-[300px] p-4">
                    <div className="flex flex-col gap-4">
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={cn(
                                    "flex w-max max-w-[80%] flex-col gap-2 rounded-lg px-3 py-2 text-sm",
                                    message.role === "user"
                                        ? "ml-auto bg-primary text-primary-foreground"
                                        : "bg-muted"
                                )}
                            >
                                {message.content}
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
            <CardFooter className="p-4 pt-2">
                <form
                    className="flex w-full items-center gap-2"
                    onSubmit={(e) => {
                        e.preventDefault()
                        handleSend()
                    }}
                >
                    <Input
                        placeholder="Écrivez un message..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="flex-1"
                    />
                    <Button type="submit" size="icon" disabled={!input.trim()}>
                        <Send className="h-4 w-4" />
                        <span className="sr-only">Envoyer</span>
                    </Button>
                </form>
            </CardFooter>
        </Card>
    )
}
