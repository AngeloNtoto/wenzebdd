"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
// Import Flame for the fire effect
import { User, Flame } from "lucide-react"

interface UserAvatarProps {
    user: {
        full_name?: string | null
        avatar_url?: string | null
        role?: string | null
        is_admin?: boolean
    } | null | undefined
    className?: string
    size?: "sm" | "md" | "lg" | "xl"
    showBadge?: boolean
}

export function UserAvatar({ user, className, size = "md", showBadge = true }: UserAvatarProps) {
    const isAdmin = user?.role === "admin" || user?.is_admin === true
    // Size now applies to the wrapper provided no className overrides strictly constrain it
    const sizeClasses = {
        sm: "h-8 w-8",
        md: "h-10 w-10",
        lg: "h-14 w-14",
        xl: "h-20 w-20"
    }

    return (
        <div className={cn("relative inline-block shrink-0", sizeClasses[size], className)}>
            {/* Admin Fire Effect Glow - Visible everywhere */}
            {isAdmin && (
                <div className="absolute -inset-[3px] rounded-full bg-gradient-to-t from-orange-500 via-red-500 to-yellow-400 opacity-60 blur-[2px] animate-pulse pointer-events-none" />
            )}

            <div className={cn(
                "relative w-full h-full rounded-full overflow-hidden bg-background",
                isAdmin ? "border-2 border-orange-500" : ""
            )}>
                <Avatar className="h-full w-full">
                    <AvatarImage
                        src={user?.avatar_url || undefined}
                        alt={user?.full_name || "Utilisateur"}
                        className="object-cover w-full h-full"
                    />
                    <AvatarFallback className="bg-muted w-full h-full flex items-center justify-center">
                        <User className="h-1/2 w-1/2 text-muted-foreground" />
                    </AvatarFallback>
                </Avatar>
            </div>

            {isAdmin && showBadge && (
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 flex items-center justify-center z-50">
                    <span className="bg-gradient-to-r from-red-600 to-orange-600 border border-orange-200/50 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-lg hover:scale-105 transition-transform cursor-help flex items-center gap-0.5 whitespace-nowrap">
                        <Flame className="h-2.5 w-2.5 fill-yellow-300 text-yellow-300" />
                        ADMIN
                    </span>
                </div>
            )}
        </div>
    )
}
