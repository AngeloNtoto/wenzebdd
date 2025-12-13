import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { MapPin, ShieldCheck, Truck } from "lucide-react";
import { LikeButton } from "@/components/features/like-button";
import { ShareButton } from "@/components/features/share-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AddToCartButton } from "@/components/features/add-to-cart-button";
import { getSimilarProducts } from "@/lib/api/products";
import { UserAvatar } from "@/components/ui/user-avatar";
import { ViewTracker } from "@/components/features/view-tracker";
import { JsonLd, generateProductSchema } from "@/components/seo/json-ld";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// ---------- SEO DYNAMIQUE ----------
export async function generateMetadata({ params }: ProductPageProps) {
  // 🔑 ICI : on *déplie* le Promise
  const { slug } = await params;

  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select("title, description, image_url")
    .eq("slug", slug)
    .single();

  if (!product) {
    return {
      title: "Produit non trouvé | Wenzebdd",
    };
  }

  const ogImage = product.image_url || "/og-image.jpg";

  return {
    title: `${product.title} | Wenzebdd`,
    description:
      product.description ||
      `Découvrez ${product.title} sur Wenzebdd, la marketplace de référence à Bandundu.`,
    openGraph: {
      title: product.title,
      description:
        product.description ||
        `Achetez ${product.title} au meilleur prix sur Wenzebdd.`,
      url: `/produits/${slug}`,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: product.title,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: product.title,
      description:
        product.description || `Achetez ${product.title} sur Wenzebdd.`,
      images: [ogImage],
    },
    keywords: [
      product.title,
      `acheter ${product.title}`,
      `prix ${product.title}`,
      `${product.title} bandundu`,
      `${product.title} moins cher`,
      `${product.title} occasion`,
      `${product.title} neuf`,
      `trouver ${product.title}`,
      `vente ${product.title}`,
      "wenzebdd",
      "marketplace bandundu",
      "commerce en ligne",
      "achat sécurisé"
    ]
  };
}

// ---------- PAGE PRODUIT ----------
export default async function ProductPage({ params }: ProductPageProps) {
  // 🔑 ICI AUSSI : on attend le Promise
  const { slug } = await params;

  const supabase = await createClient();

  const { data: product, error } = await supabase
    .from("products")
    .select(
      `
            *,
            seller:profiles!products_seller_id_fkey(
                full_name,
                avatar_url,
                role
            )
        `
    )
    .eq("slug", slug)
    .single();

  console.log("Debug product page", { slug, product, error });

  // erreur réelle (RLS / schéma / etc.) → on laisse tomber en erreur
  if (error && (error as any).code !== "PGRST116") {
    console.error("Error fetching product:", error);
    throw error;
  }

  // aucun produit trouvé → 404 Next.js
  if (!product) {
    notFound();
  }

  const similarProducts = await getSimilarProducts(
    product.id,
    product.category_id
  );

  // Check if user liked the product
  const { data: { user } } = await supabase.auth.getUser();
  let isLiked = false;
  
  if (user) {
    const { data: likeData } = await supabase
      .from("product_likes")
      .select("product_id")
      .eq("user_id", user.id)
      .eq("product_id", product.id)
      .single();
    
    isLiked = !!likeData;
  }

  // Ensure APP_URL is defined
  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://wenzebdd.vercel.app";
  const productSchema = generateProductSchema(product, APP_URL);

  return (
    <div className="container mx-auto px-4 py-8">
      <JsonLd data={productSchema} />
      <ViewTracker productId={product.id} />
      <div className="grid gap-8 lg:grid-cols-3 lg:gap-12">
        {/* Image principale */}
        <div className="lg:col-span-2 space-y-8">
          <div className="relative aspect-square md:aspect-video overflow-hidden rounded-2xl border bg-muted shadow-sm">
            <Image
              src={
                product.image_url ||
                "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3"
              }
              alt={product.title}
              className="object-cover hover:scale-105 transition-transform duration-500"
              priority
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            {product.is_new && (
              <Badge className="absolute left-4 top-4 bg-primary text-primary-foreground px-3 py-1 text-sm shadow-md">
                Nouveau
              </Badge>
            )}
          </div>

          {/* Description Desktop */}
          <div className="hidden lg:block space-y-6">
            <h2 className="text-2xl font-bold border-b pb-2">Description</h2>
            <div
              className="prose prose-neutral dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-primary prose-img:rounded-xl"
              dangerouslySetInnerHTML={{
                __html:
                  product.description ||
                  "<p>Aucune description disponible.</p>",
              }}
            />
          </div>
        </div>

        {/* Infos produit + vendeur */}
        <div className="space-y-6 lg:sticky lg:top-24 h-fit">
          <div className="space-y-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold leading-tight text-foreground">
                {product.title}
              </h1>
              <div className="mt-4 p-4 bg-muted/30 rounded-xl border border-border/50 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-full shrink-0">
                    <MapPin className="h-4 w-4 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-sm text-foreground">
                      Localisation
                    </p>
                    <div className="text-sm text-muted-foreground space-y-0.5">
                      {product.address && (
                        <p>
                          <span className="font-medium text-foreground/80">
                            Adresse:
                          </span>{" "}
                          {product.address}
                        </p>
                      )}
                      {product.neighborhood && (
                        <p>
                          <span className="font-medium text-foreground/80">
                            Quartier:
                          </span>{" "}
                          {product.neighborhood}
                        </p>
                      )}
                      {(product.commune || product.city) && (
                        <p className="text-foreground font-medium">
                          {[product.commune, product.city]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      )}
                      {!product.address &&
                        !product.neighborhood &&
                        !product.commune &&
                        !product.city && <p>{product.location}</p>}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-baseline justify-between border-b pb-6">
              <div className="text-4xl font-bold text-primary">
                {product.price.toLocaleString()}{" "}
                <span className="text-2xl text-muted-foreground font-medium">
                  {product.currency}
                </span>
              </div>
              <div className="flex gap-2">
                <LikeButton
                  productId={product.id}
                  initialLiked={isLiked}
                  variant="default"
                />
                <ShareButton
                  title={product.title}
                  text={`Regarde ce produit sur Wenzebdd : ${product.title}`}
                  image={product.image_url}
                />
              </div>
            </div>
          </div>

          {/* Carte vendeur */}
          <Card className="overflow-hidden border-none shadow-lg bg-gradient-to-br from-card to-muted/20">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <UserAvatar
                    user={product.seller}
                    size="lg"
                  />
                  <div>
                    <p className="font-semibold text-lg leading-none mb-1">
                      {product.seller?.full_name || "Vendeur"}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <ShieldCheck className="h-3 w-3 text-green-500" />
                      <span>Identité vérifiée</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-3">
                <Link
                  href={`/messages?recipient=${product.seller_id}`}
                  className="w-full">
                  <Button className="w-full h-12 text-lg font-medium shadow-md hover:shadow-lg transition-all">
                    Contacter le vendeur
                  </Button>
                </Link>
                <AddToCartButton product={product} />
              </div>
            </CardContent>
          </Card>

          {/* Bloc sécurité */}
          <div className="rounded-xl bg-orange-50 p-4 border border-orange-100 dark:bg-orange-950/20 dark:border-orange-900/50">
            <div className="flex gap-3">
              <ShieldCheck className="h-5 w-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-orange-800 dark:text-orange-200 text-sm">
                  Transaction sécurisée
                </p>
                <p className="text-xs text-orange-700 dark:text-orange-300 leading-relaxed">
                  Rencontrez le vendeur dans un lieu public. Ne payez jamais à
                  l&apos;avance.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm pt-2">
            <div className="flex items-center gap-2 text-muted-foreground bg-muted/50 p-3 rounded-lg">
              <Truck className="h-4 w-4 text-primary" />
              <span>Livraison à discuter</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground bg-muted/50 p-3 rounded-lg">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>Vendeur vérifié</span>
            </div>
          </div>
        </div>

        {/* Description Mobile */}
        <div className="lg:hidden space-y-6">
          <h2 className="text-2xl font-bold border-b pb-2">Description</h2>
          <div
            className="prose prose-neutral dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-primary prose-img:rounded-xl"
            dangerouslySetInnerHTML={{
              __html:
                product.description || "<p>Aucune description disponible.</p>",
            }}
          />
        </div>
      </div>

      {/* Produits similaires */}
      {similarProducts.length > 0 && (
        <div className="mt-24 border-t pt-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">
              Produits similaires
            </h2>
            <Button
              variant="ghost"
              className="text-primary">
              Voir tout
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {similarProducts.map((item) => (
              <div
                key={item.id}
                className="group relative rounded-xl border bg-card transition-all hover:shadow-lg hover:-translate-y-1">
                <div className="aspect-square overflow-hidden rounded-t-xl bg-muted">
                  <img
                    src={item.image_url || "/placeholder.jpg"}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <h3 className="font-medium line-clamp-1 text-lg group-hover:text-primary transition-colors">
                    <a href={`/produits/${item.slug}`}>
                      <span className="absolute inset-0" />
                      {item.title}
                    </a>
                  </h3>
                  <p className="font-bold text-xl text-primary">
                    {item.price.toLocaleString()}{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      {item.currency}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
