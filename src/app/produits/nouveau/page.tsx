"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Upload, X, Image as ImageIcon } from "lucide-react"
import { toast } from "sonner"
import { getCategories, Category } from "@/lib/api/categories"
import { createProduct } from "@/lib/api/products"

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"]

const productSchema = z.object({
    title: z.string().min(3, "Le titre doit contenir au moins 3 caractères"),
    price: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, "Le prix doit être un nombre positif"),
    currency: z.string().min(1, "La devise est requise"),
    category_id: z.string().min(1, "Veuillez sélectionner une catégorie"),
    condition: z.enum(["new", "used"]),
    address: z.string().min(2, "L'adresse est requise"),
    neighborhood: z.string().min(2, "Le quartier est requis"),
    commune: z.string().min(2, "La commune est requise"),
    city: z.string().min(2, "La ville est requise"),
    description: z.string().optional(),
    is_promoted: z.boolean().optional(),
    promotion_price: z.string().optional(),
    promotion_ends_at: z.string().optional(),
})

type ProductFormValues = z.infer<typeof productSchema>

export default function NewProductPage() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(false)
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            currency: "USD",
            condition: "used",
            description: "",
            city: "Bandundu", // Default value
            is_promoted: false,
        },
    })

    useEffect(() => {
        async function loadCategories() {
            const data = await getCategories()
            setCategories(data)
        }
        loadCategories()
    }, [])

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (file.size > MAX_FILE_SIZE) {
            toast.error("L'image est trop volumineuse (max 5MB)")
            return
        }

        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
            toast.error("Format d'image non supporté (JPG, PNG, WEBP)")
            return
        }

        setImageFile(file)
        const reader = new FileReader()
        reader.onloadend = () => {
            setImagePreview(reader.result as string)
        }
        reader.readAsDataURL(file)
    }

    const removeImage = () => {
        setImageFile(null)
        setImagePreview(null)
    }

    const onSubmit: SubmitHandler<ProductFormValues> = async (data) => {
        if (!imageFile) {
            toast.error("Veuillez ajouter une image principale")
            return
        }

        setLoading(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
                toast.error("Vous devez être connecté pour vendre")
                router.push("/login")
                return
            }

            // 1. Upload Image
            const fileExt = imageFile.name.split('.').pop()
            const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`
            const filePath = `${user.id}/${fileName}`

            const { error: uploadError } = await supabase.storage
                .from('products')
                .upload(filePath, imageFile)

            if (uploadError) {
                throw new Error("Erreur lors de l'upload de l'image")
            }

            const { data: { publicUrl } } = supabase.storage
                .from('products')
                .getPublicUrl(filePath)

            // 2. Create Product
            const slug = `${data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(36).substring(2, 7)}`

            await createProduct({
                title: data.title,
                slug,
                price: Number(data.price),
                currency: data.currency,
                category_id: data.category_id,
                seller_id: user.id,
                image_url: publicUrl,
                location: `${data.commune}, ${data.city}`, // Constructed location
                address: data.address,
                neighborhood: data.neighborhood,
                commune: data.commune,
                city: data.city,
                is_new: data.condition === "new",
                description: data.description || "",
                additional_images: [],
                is_promoted: data.is_promoted || false,
                promotion_price: data.promotion_price ? Number(data.promotion_price) : undefined,
                promotion_ends_at: data.promotion_ends_at ? new Date(data.promotion_ends_at).toISOString() : undefined
            })

            toast.success("Produit mis en vente avec succès !")
            router.push("/dashboard")
            router.refresh()

        } catch (error: any) {
            console.error(error)
            toast.error(error.message || "Une erreur est survenue")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-2xl">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Vendre un produit</CardTitle>
                    <CardDescription>
                        Remplissez les détails ci-dessous pour mettre votre produit en vente sur Wenzebdd.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                        {/* Image Upload */}
                        <div className="space-y-2">
                            <Label>Photo principale</Label>
                            <div className="flex items-center justify-center w-full">
                                {imagePreview ? (
                                    <div className="relative w-full h-64 rounded-lg overflow-hidden border">
                                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="icon"
                                            className="absolute top-2 right-2 h-8 w-8 rounded-full"
                                            onClick={removeImage}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ) : (
                                    <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <Upload className="w-10 h-10 mb-3 text-muted-foreground" />
                                            <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Cliquez pour uploader</span> ou glissez-déposez</p>
                                            <p className="text-xs text-muted-foreground">PNG, JPG ou WEBP (MAX. 5MB)</p>
                                        </div>
                                        <input id="dropzone-file" type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                    </label>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="title">Titre</Label>
                                <Input id="title" placeholder="Ex: iPhone 12 Pro Max" {...form.register("title")} />
                                {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="category">Catégorie</Label>
                                <Select onValueChange={(val) => form.setValue("category_id", val)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sélectionner" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((cat) => (
                                            <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {form.formState.errors.category_id && <p className="text-xs text-destructive">{form.formState.errors.category_id.message}</p>}
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="space-y-2">
                                <Label htmlFor="price">Prix</Label>
                                <Input id="price" type="number" placeholder="0.00" {...form.register("price")} />
                                {form.formState.errors.price && <p className="text-xs text-destructive">{form.formState.errors.price.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="currency">Devise</Label>
                                <Select defaultValue="USD" onValueChange={(val) => form.setValue("currency", val)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="USD" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="USD">USD ($)</SelectItem>
                                        <SelectItem value="CDF">CDF (FC)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="condition">État</Label>
                                <Controller
                                    control={form.control}
                                    name="condition"
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Occasion" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="new">Neuf</SelectItem>
                                                <SelectItem value="used">Occasion</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="address">Adresse</Label>
                                <Input id="address" placeholder="Ex: Av. Kasa-Vubu, N° 12" {...form.register("address")} />
                                {form.formState.errors.address && <p className="text-xs text-destructive">{form.formState.errors.address.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="neighborhood">Quartier</Label>
                                <Input id="neighborhood" placeholder="Ex: Salongo" {...form.register("neighborhood")} />
                                {form.formState.errors.neighborhood && <p className="text-xs text-destructive">{form.formState.errors.neighborhood.message}</p>}
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="commune">Commune</Label>
                                <Input id="commune" placeholder="Ex: Basoko" {...form.register("commune")} />
                                {form.formState.errors.commune && <p className="text-xs text-destructive">{form.formState.errors.commune.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="city">Ville</Label>
                                <Input id="city" placeholder="Ex: Bandundu" {...form.register("city")} />
                                {form.formState.errors.city && <p className="text-xs text-destructive">{form.formState.errors.city.message}</p>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description (Optionnel)</Label>
                            <Controller
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <RichTextEditor
                                        value={field.value || ""}
                                        onChange={field.onChange}
                                    />
                                )}
                            />
                        </div>

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Publier l&apos;annonce
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
