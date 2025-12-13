"use client"

import { StatusBadge } from "../shared/StatusBadge"
import { GradientCard } from "../shared/GradientCard"
import { ShoppingBag, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface Order {
  id: string
  created_at: string
  total_amount: number
  status: string
  items_count?: number
}

interface MobileOrdersListProps {
  orders: Order[]
  onOrderClick?: (orderId: string) => void
}

export function MobileOrdersList({ orders, onOrderClick }: MobileOrdersListProps) {
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
      case "livré":
        return <StatusBadge status="success" label="Livré" variant="soft" />
      case "pending":
      case "en attente":
        return <StatusBadge status="pending" label="En attente" variant="soft" pulse />
      case "processing":
      case "en cours":
        return <StatusBadge status="info" label="En cours" variant="soft" pulse />
      case "cancelled":
      case "annulé":
        return <StatusBadge status="error" label="Annulé" variant="soft" />
      default:
        return <StatusBadge status="info" label={status} variant="soft" />
    }
  }

  if (orders.length === 0) {
    return (
      <div className="p-4">
        <GradientCard variant="glass" className="py-12">
          <div className="flex flex-col items-center justify-center text-center px-4">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-orange-500/20 to-pink-500/20">
              <ShoppingBag className="h-8 w-8 text-orange-500" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Aucune commande</h3>
            <p className="text-sm text-muted-foreground">
              Vous n'avez pas encore passé de commande
            </p>
          </div>
        </GradientCard>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-3">
      {orders.map((order, index) => (
        <div
          key={order.id}
          onClick={() => onOrderClick?.(order.id)}
          className={cn(
            "relative rounded-2xl border border-border bg-card p-4 shadow-sm",
            "active:scale-[0.98] transition-all duration-200",
            "animate-slide-in-top"
          )}
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <div className="flex items-start gap-3">
            {/* Icon */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-pink-500">
              <ShoppingBag className="h-6 w-6 text-white" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">
                    Commande #{order.id.slice(0, 8)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
              </div>

              <div className="flex items-center justify-between gap-2">
                {getStatusBadge(order.status)}
                <p className="text-lg font-bold bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
                  {order.total_amount.toFixed(2)} USD
                </p>
              </div>

              {order.items_count && (
                <p className="text-xs text-muted-foreground">
                  {order.items_count} article{order.items_count > 1 ? "s" : ""}
                </p>
              )}
            </div>
          </div>

          {/* Bottom gradient line */}
          <div className="absolute bottom-0 left-0 right-0 h-1 rounded-b-2xl bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 opacity-0 transition-opacity duration-200 active:opacity-100" />
        </div>
      ))}
    </div>
  )
}
