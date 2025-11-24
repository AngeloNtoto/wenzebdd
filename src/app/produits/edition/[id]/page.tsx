"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Upload, X } from "lucide-react"
import { toast } from "sonner"
import { getCategories, Category } from "@/lib/api/categories"
import { updateProduct, Product } from "@/lib/api/products"
import dynamic from "next/dynamic"

const RichTextEditor = dynamic(
    () => import("@/components/ui/rich-text-editor").then((mod) => mod.RichTextEditor),
    { ssr: false }
)

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"]

const productSchema = z.object({
    title: z.string().min(3, "Le titre doit contenir au moins 3 caractères"),
    price: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, "Le prix doit être un nombre positif"),
    currency: z.string().min(1, "La devise est requise"),
    category_id: z.string().min(1, "Veuillez sélectionner une catégorie"),
    condition: z.enum(["new", "used"]),
    address_line1: z.string().min(2, "L'adresse est requise"),
    address_line2: z.string().optional(),
    address_line3: z.string().optional(),
    description: z.string().optional(),
})

type ProductFormValues = z.infer<typeof productSchema>

export default function EditProductPage() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [product, setProduct] = useState<Product | null>(null)
    const router = useRouter()
    const params = useParams()
    const supabase = createClient()

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            currency: "USD",
            condition: "used",
            description: "",
        },
    })

    useEffect(() => {
        async function loadData() {
            try {
                const [categoriesData, { data: productData, error }] = await Promise.all([
                    getCategories(),
                    supabase.from('products').select('*').eq('id', params.id).single()
                ])

                if (error || !productData) {
                    toast.error("Produit introuvable")
                    router.push("/dashboard")
                    return
                }

                setCategories(categoriesData)
                setProduct(productData)
                setImagePreview(productData.image_url)

                // Split location back into lines
                const addressParts = (productData.location || "").split(", ")

                form.reset({
                    title: productData.title,
                    price: productData.price.toString(),
                    currency: productData.currency,
                    category_id: productData.category_id,
                    condition: productData.is_new ? "new" : "used",
                    address_line1: addressParts[0] || "",
                    address_line2: addressParts[1] || "",
                    address_line3: addressParts[2] || "",
                    description: productData.description || "",
                })
            } catch (error) {
                console.error(error)
                toast.error("Erreur lors du chargement")
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [params.id, router, supabase, form])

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

    const onSubmit = async (data: ProductFormValues) => {
        if (!product) return

        setSaving(true)
        try {
            let imageUrl = product.image_url

            // Upload new image if selected
            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop()
                const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`
                const filePath = `${product.seller_id}/${fileName}`

                const { error: uploadError } = await supabase.storage
                    .from('products')
                    .upload(filePath, imageFile)

                if (uploadError) throw new Error("Erreur lors de l'upload de l'image")

                const { data: { publicUrl } } = supabase.storage
                    .from('products')
                    .getPublicUrl(filePath)

                imageUrl = publicUrl
            }

            // Join address lines
            const location = [data.address_line1, data.address_line2, data.address_line3]
                .filter(Boolean)
                .join(", ")

            await updateProduct(product.id, {
                title: data.title,
                price: Number(data.price),
                currency: data.currency,
                category_id: data.category_id,
                image_url: imageUrl,
                location: location,
                is_new: data.condition === "new",
                description: data.description || "",
            })

            toast.success("Produit mis à jour avec succès !")
            router.push("/dashboard")
            router.refresh()

        } catch (error: any) {
            console.error(error)
            toast.error(error.message || "Une erreur est survenue")
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-2xl">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Modifier le produit</CardTitle>
                    <CardDescription>
                        Mettez à jour les informations de votre produit.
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
                                            variant="secondary"
                                            size="sm"
                                            className="absolute bottom-2 right-2"
                                            onClick={() => document.getElementById('dropzone-file')?.click()}
                                        >
                                            Changer
                                        </Button>
                                    </div>
                                ) : (
                                    <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <Upload className="w-10 h-10 mb-3 text-muted-foreground" />
                                            <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Cliquez pour uploader</span> ou glissez-déposez</p>
                                            <p className="text-xs text-muted-foreground">PNG, JPG ou WEBP (MAX. 5MB)</p>
                                        </div>
                                    </label>
                                )}
                                <input id="dropzone-file" type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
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
                                <Select
                                    onValueChange={(val) => form.setValue("category_id", val)}
                                    defaultValue={form.getValues("category_id")}
                                >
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
                                <Select
                                    defaultValue={form.getValues("currency")}
                                    onValueChange={(val) => form.setValue("currency", val)}
                                >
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
                                <Select
                                    defaultValue={form.getValues("condition")}
                                    onValueChange={(val) => form.setValue("condition", val as "new" | "used")}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Occasion" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="new">Neuf</SelectItem>
                                        <SelectItem value="used">Occasion</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <Label>Localisation</Label>
                            <div className="grid gap-2">
                                <div className="space-y-1">
                                    <Input placeholder="Adresse (Avenue, Numéro...)" {...form.register("address_line1")} />
                                    {form.formState.errors.address_line1 && <p className="text-xs text-destructive">{form.formState.errors.address_line1.message}</p>}
                                </div>
                                <Input placeholder="Quartier / Commune (Optionnel)" {...form.register("address_line2")} />
                                <Input placeholder="Ville / Référence (Optionnel)" {...form.register("address_line3")} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description (Optionnel)</Label>
                            <RichTextEditor
                                value={form.watch("description") || ""}
                                onChange={(value) => form.setValue("description", value)}
                                placeholder="Décrivez votre produit en détail..."
                            />
                        </div>

                        <div className="flex gap-4">
                            <Button type="button" variant="outline" className="w-full" onClick={() => router.back()}>
                                Annuler
                            </Button>
                            <Button type="submit" className="w-full" disabled={saving}>
                                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Enregistrer
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
