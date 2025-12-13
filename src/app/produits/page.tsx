import { Metadata } from "next"
import { ProductsPageContent } from "@/components/features/products-page-content"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
    title: "Tous les produits | Wenzebdd",
    description: "Parcourez tous les produits disponibles sur Wenzebdd. Filtrez par catégorie, prix et localisation à Bandundu-ville.",
    alternates: {
        canonical: "/produits",
    },
    keywords: [
        "acheter bandundu",
        "vendre bandundu",
        "produits occasion bandundu",
        "produits neufs bandundu",
        "marché en ligne bandundu",
        "prix bandundu",
        "bon coin bandundu",
        "trouver produit bandundu",
        "commerce en ligne rdc",
        "wenzebdd produits",
        "smartphone bandundu",
        "vêtements bandundu",
        "électroménager bandundu",
        "bon marché",
        "pas cher",
        "achat sécurisé",
        "technologie",
        "mode",
        "maison",
        "véhicules"
    ]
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
        image_url: imageUrl || "", // Added to satisfy interface
        location: p.location || "Bandundu",
        isNew: p.is_new || false,
        is_new: p.is_new || false, // Added to satisfy interface
        category_id: p.category_id,
        seller_id: p.seller_id,
        created_at: p.created_at,
        is_promoted: true,
        promotion_price: p.promotion_price,
        seller: p.seller ? {
          name: p.seller.full_name || "Vendeur",
          full_name: p.seller.full_name || "Vendeur", // Added for completeness if needed
          avatar: p.seller.avatar_url || "",
          avatar_url: p.seller.avatar_url || "", // Added for completeness if needed
          role: p.seller.role
        } : undefined
      };
    }) || []

    return <ProductsPageContent promotedProducts={enhancedPromoted} />
}
