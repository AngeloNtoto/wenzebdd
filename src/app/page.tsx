import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  MapPin,
  Shield,
  Search,
  Zap,
  MessageCircle,
  CreditCard,
  TrendingUp,
  Sparkles,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/features/search-bar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimatedProductGrid } from "@/components/features/animated-product-grid";
import { Badge } from "@/components/ui/badge";

import { PromoCarousel } from "@/components/features/promo-carousel";

// Categories data
const CATEGORIES = [
  { id: "tech", name: "Téléphones & Tech", icon: "📱", slug: "tech" },
  { id: "maison", name: "Maison & Déco", icon: "🏠", slug: "maison" },
  { id: "mode", name: "Mode & Vêtements", icon: "👕", slug: "mode" },
  { id: "services", name: "Services", icon: "🛠️", slug: "services" },
  { id: "auto", name: "Véhicules", icon: "🚗", slug: "auto" },
  { id: "immo", name: "Immobilier", icon: "🏢", slug: "immobilier" },
];

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch data in parallel
  const [
    { data: recommendedProducts },
    { data: popularProducts },
    { data: newProducts },
    { count: totalProductsCount },
    { data: promotedProducts },
  ] = await Promise.all([
    // Recommended: For now, random mix or based on simple logic
    supabase
      .from("products")
      .select("*, seller:profiles!products_seller_id_fkey(full_name, avatar_url)")
      .eq("status", "active")
      .limit(8),
      
    // Popular: Ordered by likes
    supabase
      .from("products")
      .select("*, seller:profiles!products_seller_id_fkey(full_name, avatar_url)")
      .eq("status", "active")
      .order("likes", { ascending: false })
      .limit(8),

    // New: Ordered by created_at
    supabase
      .from("products")
      .select("*, seller:profiles!products_seller_id_fkey(full_name, avatar_url)")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(8),
      
    // Total count for social proof
    supabase.from("products").select("*", { count: "exact", head: true }),

    // Promoted products
    supabase
      .from("products")
      .select("*, seller:profiles!products_seller_id_fkey(full_name, avatar_url)")
      .eq("status", "active")
      .eq("is_promoted", true)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  // "Pour toi" logic: Shuffle the recommendedProducts to make it feel dynamic
  // Also inject promoted products into the "Pour toi" feed for visibility
  const shuffledRecommended = recommendedProducts
    ? [...recommendedProducts].sort(() => 0.5 - Math.random())
    : [];
  
  // Mix in promoted products if they exist and aren't already there
  if (promotedProducts && promotedProducts.length > 0) {
     promotedProducts.forEach(promo => {
        if (!shuffledRecommended.find(p => p.id === promo.id)) {
           // Insert at random position or top
           shuffledRecommended.splice(Math.floor(Math.random() * 3), 0, promo);
        }
     });
  }

  // Fetch user likes to pass to products (for LikeButton persistence)
  let likedProductIds: string[] = [];
  if (user) {
    const allProductIds = new Set([
      ...(recommendedProducts?.map((p) => p.id) || []),
      ...(popularProducts?.map((p) => p.id) || []),
      ...(newProducts?.map((p) => p.id) || []),
      ...(promotedProducts?.map((p) => p.id) || []),
    ]);
    
    if (allProductIds.size > 0) {
      const { data: likes } = await supabase
        .from("product_likes")
        .select("product_id")
        .eq("user_id", user.id)
        .in("product_id", Array.from(allProductIds));

      if (likes) {
        likedProductIds = likes.map((l) => l.product_id);
      }
    }
  }

  // Helper to add is_liked status
  const enhanceProducts = (products: any[]) => {
    return products?.map((p) => ({
      ...p,
      is_liked: likedProductIds.includes(p.id),
    })) || [];
  };

  const finalRecommended = enhanceProducts(shuffledRecommended);
  const finalPopular = enhanceProducts(popularProducts || []);
  const finalNew = enhanceProducts(newProducts || []);
  const finalPromoted = enhanceProducts(promotedProducts || []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* 📣 Promo Carousel */}
      <PromoCarousel products={finalPromoted} />

      {/* 🧲 Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background pt-8 pb-12 md:pt-20 md:pb-20">
        <div className="container mx-auto px-4 grid gap-10 md:grid-cols-2 items-center">
          {/* Colonne texte */}
          <div className="space-y-8 relative z-10">
            <div className="inline-flex items-center rounded-full bg-orange-100 dark:bg-orange-900/30 px-3 py-1 text-xs font-medium text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-800">
              <MapPin className="mr-1 h-3 w-3" /> Bandundu • +{totalProductsCount || 120} annonces actives
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-orange-600 leading-[1.1]">
              Achetez et vendez <br />
              <span className="text-foreground">dans votre ville.</span>
            </h1>

            <p className="text-lg text-muted-foreground md:text-xl max-w-xl leading-relaxed">
              Wenzebdd connecte les habitants de Bandundu : téléphones, vêtements,
              services… discutez directement avec les vendeurs et convenez du
              lieu de rencontre.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Button
                size="lg"
                className="w-full sm:w-auto h-14 px-8 rounded-full shadow-lg shadow-primary/20 text-lg"
                asChild
              >
                <Link href="/produits">
                  Voir les produits
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto h-14 px-8 rounded-full border-2 text-lg bg-background/50 backdrop-blur-sm"
                asChild
              >
                <Link href="/produits/nouveau">Commencer à vendre</Link>
              </Button>
            </div>

            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground pt-2">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-green-100 dark:bg-green-900/30 rounded-full">
                  <Shield className="h-4 w-4 text-green-600 dark:text-green-400" />
                </div>
                <span>Profils vérifiés</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-1 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                  <MapPin className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <span>Rencontres locales</span>
              </div>
            </div>

            <div className="mt-6 max-w-md">
              <div className="bg-card/80 backdrop-blur-md p-2 rounded-2xl shadow-xl border border-border/50 ring-1 ring-black/5">
                <SearchBar />
              </div>
            </div>
          </div>

          {/* Colonne visuelle */}
          <div className="relative hidden md:block h-full min-h-[500px]">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-tr from-primary/20 to-orange-500/20 rounded-full blur-3xl opacity-60" />
            
            <div className="relative z-10 grid grid-cols-2 gap-4 rotate-[-6deg] hover:rotate-0 transition-transform duration-700 ease-out">
              {/* Mockup cards */}
              <div className="space-y-4 mt-12">
                {finalPopular.slice(0, 2).map((product) => (
                  <div key={product.id} className="bg-card rounded-xl p-3 shadow-lg border border-border/50 transform hover:scale-105 transition-transform duration-300">
                    <div className="aspect-[4/3] relative bg-muted rounded-lg overflow-hidden mb-3">
                      <Image
                        src={product.image_url}
                        alt={product.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="h-2 w-2/3 bg-muted rounded mb-2" />
                    <div className="h-2 w-1/2 bg-primary/20 rounded" />
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                {finalNew.slice(0, 2).map((product) => (
                  <div key={product.id} className="bg-card rounded-xl p-3 shadow-lg border border-border/50 transform hover:scale-105 transition-transform duration-300">
                    <div className="aspect-[4/3] relative bg-muted rounded-lg overflow-hidden mb-3">
                      <Image
                        src={product.image_url}
                        alt={product.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="h-2 w-2/3 bg-muted rounded mb-2" />
                    <div className="h-2 w-1/2 bg-primary/20 rounded" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 🧬 Features Section */}
      <section className="py-16 bg-muted/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="bg-card p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-shadow">
              <div className="h-12 w-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-6">
                <MapPin className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Achetez dans votre quartier</h3>
              <p className="text-muted-foreground mb-4">
                Trouvez ce dont vous avez besoin à deux pas de chez vous. Plus besoin de voyager loin.
              </p>
              <p className="text-xs font-medium text-primary bg-primary/5 inline-block px-2 py-1 rounded">
                Ex: Trouvez un tailleur à Kitemo
              </p>
            </div>
            <div className="bg-card p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-shadow">
              <div className="h-12 w-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-6">
                <MessageCircle className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Discutez avant de payer</h3>
              <p className="text-muted-foreground mb-4">
                Chattez directement avec le vendeur, négociez le prix et convenez d'un rendez-vous.
              </p>
              <p className="text-xs font-medium text-blue-600 bg-blue-50 dark:bg-blue-900/20 inline-block px-2 py-1 rounded">
                Ex: Demandez plus de photos
              </p>
            </div>
            <div className="bg-card p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-shadow">
              <div className="h-12 w-12 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center mb-6">
                <CreditCard className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Pas besoin de carte bancaire</h3>
              <p className="text-muted-foreground mb-4">
                Le paiement se fait en main propre lors de la rencontre. Simple, direct et sans frais cachés.
              </p>
              <p className="text-xs font-medium text-green-600 bg-green-50 dark:bg-green-900/20 inline-block px-2 py-1 rounded">
                Ex: Payez en cash à la livraison
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 🧩 Catégories Populaires */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-2">Catégories populaires</h2>
              <p className="text-muted-foreground">
                Explorez les catégories les plus actives à Bandundu cette semaine.
              </p>
            </div>
            <Button variant="ghost" asChild className="group">
              <Link href="/categories">
                Toutes les catégories
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((category) => (
              <Link
                key={category.id}
                href={`/produits?category=${category.slug}`}
                className="group flex flex-col items-center justify-center p-6 rounded-xl bg-card border border-border/50 shadow-sm hover:shadow-md hover:border-primary/50 transition-all duration-300"
              >
                <span className="text-4xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                  {category.icon}
                </span>
                <span className="font-medium text-center group-hover:text-primary transition-colors">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 🧪 Onglets Découvrir */}
      <section className="py-12 bg-muted/20">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="pour-toi" className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold tracking-tight">Découvrir</h2>
              <TabsList className="hidden sm:flex bg-background/50 backdrop-blur-sm border">
                <TabsTrigger value="pour-toi" className="gap-2">
                  <Sparkles className="h-4 w-4" /> Pour toi
                </TabsTrigger>
                <TabsTrigger value="populaires" className="gap-2">
                  <TrendingUp className="h-4 w-4" /> Populaires
                </TabsTrigger>
                <TabsTrigger value="nouveaux" className="gap-2">
                  <Clock className="h-4 w-4" /> Nouveaux
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Mobile Tabs List */}
            <TabsList className="flex sm:hidden w-full overflow-x-auto justify-start bg-background/50 backdrop-blur-sm border p-1 h-auto">
              <TabsTrigger value="pour-toi" className="flex-1 gap-2 py-2">
                <Sparkles className="h-4 w-4" /> Pour toi
              </TabsTrigger>
              <TabsTrigger value="populaires" className="flex-1 gap-2 py-2">
                <TrendingUp className="h-4 w-4" /> Top
              </TabsTrigger>
              <TabsTrigger value="nouveaux" className="flex-1 gap-2 py-2">
                <Clock className="h-4 w-4" /> New
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pour-toi" className="space-y-6 animate-in fade-in-50 duration-500">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Sélection personnalisée basée sur les tendances locales.
                </p>
              </div>
              <AnimatedProductGrid products={finalRecommended} />
              <div className="flex justify-center pt-8">
                <Button variant="outline" size="lg" className="rounded-full" asChild>
                  <Link href="/produits">Voir plus de recommandations</Link>
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="populaires" className="space-y-6 animate-in fade-in-50 duration-500">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Les produits les plus aimés par la communauté.
                </p>
              </div>
              <AnimatedProductGrid products={finalPopular} />
              <div className="flex justify-center pt-8">
                <Button variant="outline" size="lg" className="rounded-full" asChild>
                  <Link href="/produits?sort=popular">Voir tout le classement</Link>
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="nouveaux" className="space-y-6 animate-in fade-in-50 duration-500">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Les dernières pépites mises en ligne à Bandundu.
                </p>
              </div>
              <AnimatedProductGrid products={finalNew} />
              <div className="flex justify-center pt-8">
                <Button variant="outline" size="lg" className="rounded-full" asChild>
                  <Link href="/produits?sort=newest">Voir toutes les nouveautés</Link>
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* 💼 CTA Vendeur */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-16 sm:px-16 md:pt-24 lg:flex lg:gap-x-20 lg:px-24 lg:pt-0">
            <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-black/10 rounded-full blur-3xl" />
            
            <div className="mx-auto max-w-md text-center lg:mx-0 lg:flex-auto lg:py-32 lg:text-left relative z-10">
              <h2 className="text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
                Vous avez quelque chose à vendre ?
                <br />
                <span className="text-primary-foreground/90 text-2xl mt-2 block">
                  Transformez vos objets en cash.
                </span>
              </h2>
              <p className="mt-6 text-lg leading-8 text-primary-foreground/80">
                De Kitemo à Mwanda, mettez vos produits sous les yeux de toute la ville.
                C'est gratuit, rapide et 100% local.
              </p>
              <div className="mt-10 flex items-center justify-center gap-x-6 lg:justify-start">
                <Button
                  size="lg"
                  variant="secondary"
                  className="rounded-full px-8 h-12 text-lg font-semibold shadow-lg"
                  asChild
                >
                  <Link href="/produits/nouveau">Publier une annonce</Link>
                </Button>
                <Link
                  href="/vendeurs"
                  className="text-sm font-semibold leading-6 text-primary-foreground hover:underline underline-offset-4"
                >
                  Comment ça marche ? <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
            
            {/* Illustration Vendeur (Abstract representation) */}
            <div className="relative mt-16 h-80 lg:mt-8">
              <div className="absolute left-0 top-0 w-[57rem] max-w-none rounded-md bg-white/5 ring-1 ring-white/10 p-4">
                 {/* Placeholder for vendor dashboard or app screen */}
                 <div className="grid grid-cols-3 gap-4 opacity-50">
                    <div className="h-32 bg-white/20 rounded-lg"></div>
                    <div className="h-32 bg-white/20 rounded-lg"></div>
                    <div className="h-32 bg-white/20 rounded-lg"></div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
