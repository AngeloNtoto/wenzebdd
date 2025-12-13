"use client"

import { GradientCard } from "../shared/GradientCard"
import { StatusBadge } from "../shared/StatusBadge"
import { ShoppingBag, Package, Clock, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface Order {
  id: string
  created_at: string
  total_amount: number
  status: string
  items_count?: number
}

interface OrdersHistoryProps {
  orders: Order[]
  onOrderClick?: (orderId: string) => void
  className?: string
}

export function OrdersHistory({ orders, onOrderClick, className }: OrdersHistoryProps) {
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
      case "livré":
        return <StatusBadge status="success" label="Livré" />
      case "pending":
      case "en attente":
        return <StatusBadge status="pending" label="En attente" pulse />
      case "processing":
      case "en cours":
        return <StatusBadge status="info" label="En cours" pulse />
      case "cancelled":
      case "annulé":
        return <StatusBadge status="error" label="Annulé" />
      default:
        return <StatusBadge status="info" label={status} />
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
      case "livré":
        return CheckCircle
      case "pending":
      case "en attente":
        return Clock
      case "processing":
      case "en cours":
        return Package
      default:
        return ShoppingBag
    }
  }

  if (orders.length === 0) {
    return (
      <GradientCard variant="glass" className={className}>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-orange-500/20 to-pink-500/20">
            <ShoppingBag className="h-10 w-10 text-orange-500" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Aucune commande</h3>
          <p className="text-muted-foreground max-w-sm">
            Vous n'avez pas encore passé de commande. Commencez vos achats dès maintenant !
          </p>
        </div>
      </GradientCard>
    )
  }

  return (
    <GradientCard variant="glass" className={className}>
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight">Historique des commandes</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Consultez vos commandes récentes et leur statut
        </p>
      </div>

      {/* Timeline */}
      <div className="relative space-y-4">
        {/* Timeline line */}
        <div className="absolute left-6 top-8 bottom-8 w-px bg-gradient-to-b from-orange-500 via-pink-500 to-purple-500" />

        {orders.map((order, index) => {
          const StatusIcon = getStatusIcon(order.status)
          
          return (
            <div
              key={order.id}
              onClick={() => onOrderClick?.(order.id)}
              className={cn(
                "relative group cursor-pointer animate-slide-in-left",
                "transition-all duration-300 hover:translate-x-2"
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Timeline dot */}
              <div className="absolute left-0 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center">
                <div className="absolute h-12 w-12 rounded-full bg-gradient-to-br from-orange-500 to-pink-500 opacity-20 group-hover:opacity-40 transition-opacity" />
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-pink-500 shadow-lg">
                  <StatusIcon className="h-4 w-4 text-white" />
                </div>
              </div>

              {/* Content card */}
              <div className="ml-16 rounded-xl border border-border/50 bg-card p-4 shadow-sm transition-all duration-300 hover:shadow-md hover:border-orange-500/50">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold">
                        Commande #{order.id.slice(0, 8)}
                      </h3>
                      {getStatusBadge(order.status)}
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>
                        {new Date(order.created_at).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                      {order.items_count && (
                        <>
                          <span>•</span>
                          <span>{order.items_count} article{order.items_count > 1 ? "s" : ""}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
                      {order.total_amount.toFixed(2)} USD
                    </p>
                  </div>
                </div>

                {/* Hover indicator */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-pink-500">
                    <span className="text-white text-sm">→</span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </GradientCard>
  )
}
