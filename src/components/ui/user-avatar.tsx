"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { ShieldCheck, User } from "lucide-react"

interface UserAvatarProps {
    user: {
        full_name?: string | null
        avatar_url?: string | null
        role?: string | null
    } | null | undefined
    className?: string
    size?: "sm" | "md" | "lg" | "xl"
    showBadge?: boolean
}

export function UserAvatar({ user, className, size = "md", showBadge = true }: UserAvatarProps) {
    const isAdmin = user?.role === "admin"

    const sizeClasses = {
        sm: "h-8 w-8",
        md: "h-10 w-10",
        lg: "h-14 w-14",
        xl: "h-20 w-20"
    }

    return (
        <div className={cn("relative inline-block", className)}>
            <div className={cn(
                "rounded-full overflow-hidden bg-background",
                isAdmin && "ring-2 ring-red-500 ring-offset-2",
                sizeClasses[size]
            )}>
                <Avatar className="h-full w-full">
                    <AvatarImage
                        src={user?.avatar_url || undefined}
                        alt={user?.full_name || "Utilisateur"}
                        className="object-cover"
                    />
                    <AvatarFallback className="bg-muted">
                        <User className="h-1/2 w-1/2 text-muted-foreground" />
                    </AvatarFallback>
                </Avatar>
            </div>

            {isAdmin && showBadge && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center justify-center">
                    <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm flex items-center gap-0.5 whitespace-nowrap">
                        <ShieldCheck className="h-2.5 w-2.5" />
                        ADMIN
                    </span>
                </div>
            )}
        </div>
    )
}
