"use client"

import { LayoutGrid, LayoutList } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type ViewMode = "grid" | "list"

interface ProductViewToggleProps {
  view: ViewMode
  onViewChange: (view: ViewMode) => void
  className?: string
}

export function ProductViewToggle({ view, onViewChange, className }: ProductViewToggleProps) {
  return (
    <div className={cn("flex items-center gap-1 rounded-lg border bg-background p-1", className)}>
      <Button
        variant={view === "grid" ? "default" : "ghost"}
        size="sm"
        onClick={() => onViewChange("grid")}
        className={cn(
          "h-8 px-3",
          view === "grid" && "shadow-sm"
        )}
        title="Vue grille"
      >
        <LayoutGrid className="h-4 w-4" />
        <span className="sr-only">Vue grille</span>
      </Button>
      
      <Button
        variant={view === "list" ? "default" : "ghost"}
        size="sm"
        onClick={() => onViewChange("list")}
        className={cn(
          "h-8 px-3",
          view === "list" && "shadow-sm"
        )}
        title="Vue liste"
      >
        <LayoutList className="h-4 w-4" />
        <span className="sr-only">Vue liste</span>
      </Button>
    </div>
  )
}
