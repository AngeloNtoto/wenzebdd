import { Metadata } from "next"
import { ProductsPageContent } from "@/components/features/products-page-content"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
    title: "Tous les produits | Wenzebdd",
    description: "Parcourez tous les produits disponibles sur Wenzebdd. Filtrez par catégorie, prix et localisation.",
}

export const dynamic = 'force-dynamic'

export default async function ProductsPage() {
    const supabase = await createClient()
    
    // Fetch promoted products
    const { data: promotedProducts } = await supabase
        .from("products")
        .select("*, seller:profiles!products_seller_id_fkey(full_name, avatar_url)")
        .eq("status", "published")
        .eq("is_promoted", true)
        .order("created_at", { ascending: false })
        .limit(5)

    // Transform data to match Product interface
    const enhancedPromoted = promotedProducts?.map((p) => {
      let imageUrl = p.image_url;
      
      // Gestion robuste de l'image
      if (Array.isArray(imageUrl)) {
        imageUrl = imageUrl[0];
      } else if (typeof imageUrl === 'string' && imageUrl.startsWith('[')) {
        try {
          const parsed = JSON.parse(imageUrl);
          imageUrl = Array.isArray(parsed) ? parsed[0] : imageUrl;
        } catch (e) {
          // Si échec du parsing, on garde la chaîne telle quelle
        }
      }

      // Si l'URL est relative (ne commence pas par http), on suppose que c'est un chemin Supabase Storage
      if (imageUrl && typeof imageUrl === 'string' && !imageUrl.startsWith('http')) {
         imageUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/products/${imageUrl}`;
      }

      return {
        id: p.id,
        title: p.title,
        slug: p.slug,
        price: p.price || 0,
        currency: p.currency || "FC",
        image: imageUrl || "",
        location: p.location || "Bandundu",
        isNew: p.is_new || false,
        is_promoted: true,
        promotion_price: p.promotion_price,
        seller: p.seller ? {
          name: p.seller.full_name || "Vendeur",
          avatar: p.seller.avatar_url || "",
          role: p.seller.role
        } : undefined
      };
    }) || []

    return <ProductsPageContent promotedProducts={enhancedPromoted} />
}
