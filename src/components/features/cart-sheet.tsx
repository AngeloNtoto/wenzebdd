"use client"

import { ShoppingCart, Trash2, Plus, Minus } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetFooter,
    SheetClose,
} from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/lib/context/cart-context"

export function CartSheetContent() {
    const { items, removeItem, updateQuantity, totalPrice, itemCount } = useCart()

    return (
        <SheetContent className="flex w-full flex-col pr-0 sm:max-w-lg">
            <SheetHeader className="px-1">
                <SheetTitle>Mon Panier ({itemCount})</SheetTitle>
                <SheetDescription>
                    Vérifiez vos articles avant de passer commande.
                </SheetDescription>
            </SheetHeader>
            <ScrollArea className="flex-1 pr-6">
                {items.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center space-y-2 py-16">
                        <ShoppingCart className="h-12 w-12 text-muted-foreground/50" />
                        <p className="text-lg font-medium text-muted-foreground">
                            Votre panier est vide
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-4 py-4">
                        {items.map((item) => (
                            <div key={item.id} className="flex gap-4">
                                <div className="relative h-20 w-20 overflow-hidden rounded-md border">
                                    <Image
                                        src={item.image}
                                        alt={item.title}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                                <div className="flex flex-1 flex-col justify-between">
                                    <div className="flex justify-between gap-2">
                                        <div>
                                            <h3 className="font-medium line-clamp-1">{item.title}</h3>
                                            <p className="text-xs text-muted-foreground">
                                                Vendeur: {item.sellerName}
                                            </p>
                                        </div>
                                        <p className="font-medium">
                                            {item.price.toLocaleString()} {item.currency}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-6 w-6"
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                            >
                                                <Minus className="h-3 w-3" />
                                            </Button>
                                            <span className="w-4 text-center text-sm">
                                                {item.quantity}
                                            </span>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-6 w-6"
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                            >
                                                <Plus className="h-3 w-3" />
                                            </Button>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 text-destructive hover:text-destructive/90"
                                            onClick={() => removeItem(item.id)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </ScrollArea>
            {items.length > 0 && (
                <div className="space-y-4 pr-6 pt-4">
                    <Separator />
                    <div className="flex justify-between text-lg font-medium">
                        <span>Total</span>
                        <span>{totalPrice.toLocaleString()} FC</span>
                    </div>
                    <SheetFooter>
                        <SheetClose asChild>
                            <Button className="w-full" type="submit">
                                Passer la commande
                            </Button>
                        </SheetClose>
                    </SheetFooter>
                </div>
            )}
        </SheetContent>
    )
}

export function CartSheet() {
    const { itemCount } = useCart()

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <ShoppingCart className="h-5 w-5" />
                    {itemCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                            {itemCount}
                        </span>
                    )}
                    <span className="sr-only">Panier</span>
                </Button>
            </SheetTrigger>
            <CartSheetContent />
        </Sheet>
    )
}
