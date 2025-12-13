"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "../ui/checkbox"
import { updateProduct, Product } from "@/lib/api/products"
import { toast } from "sonner"
import { Loader2, Megaphone } from "lucide-react"
import { format } from "date-fns"

interface PromotionModalProps {
  product: Product
  onSuccess?: () => void
}

export function PromotionModal({ product, onSuccess }: PromotionModalProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isPromoted, setIsPromoted] = useState(product.is_promoted || false)
  const [promotionPrice, setPromotionPrice] = useState(product.promotion_price?.toString() || "")
  const [promotionEndsAt, setPromotionEndsAt] = useState(
    product.promotion_ends_at 
      ? new Date(product.promotion_ends_at).toISOString().slice(0, 16) 
      : ""
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const updates: Partial<Product> = {
        is_promoted: isPromoted,
        promotion_price: isPromoted && promotionPrice ? Number(promotionPrice) : undefined,
        promotion_ends_at: isPromoted && promotionEndsAt ? new Date(promotionEndsAt).toISOString() : undefined
      }

      await updateProduct(product.id, updates)
      
      toast.success(isPromoted ? "Promotion activée avec succès !" : "Promotion désactivée.")
      setOpen(false)
      if (onSuccess) onSuccess()
    } catch (error) {
      console.error(error)
      toast.error("Erreur lors de la mise à jour de la promotion")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 text-orange-600 border-orange-200 hover:bg-orange-50 hover:text-orange-700">
          <Megaphone className="h-4 w-4" />
          Promouvoir
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Gérer la promotion</DialogTitle>
          <DialogDescription>
            Configurez une vente flash pour ce produit afin d'attirer plus de clients.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="is_promoted" 
              checked={isPromoted} 
              onCheckedChange={(checked) => setIsPromoted(checked as boolean)} 
            />
            <Label htmlFor="is_promoted" className="font-medium">Activer la promotion</Label>
          </div>

          {isPromoted && (
            <div className="space-y-4 pt-2 animate-in fade-in slide-in-from-top-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="original_price">Prix actuel</Label>
                  <Input id="original_price" value={`${product.price} ${product.currency}`} disabled />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="promo_price">Prix promo</Label>
                  <Input 
                    id="promo_price" 
                    type="number" 
                    value={promotionPrice} 
                    onChange={(e) => setPromotionPrice(e.target.value)}
                    placeholder="Ex: 15000"
                    required={isPromoted}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ends_at">Fin de la promotion</Label>
                <Input 
                  id="ends_at" 
                  type="datetime-local" 
                  value={promotionEndsAt} 
                  onChange={(e) => setPromotionEndsAt(e.target.value)}
                  required={isPromoted}
                  min={new Date().toISOString().slice(0, 16)}
                />
                <p className="text-xs text-muted-foreground">
                  La promotion s'arrêtera automatiquement à cette date.
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="submit" disabled={loading} className="bg-orange-600 hover:bg-orange-700 text-white">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enregistrer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
