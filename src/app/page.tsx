import { createClient } from "@/lib/supabase/server";
import { SearchBar } from "@/components/features/search-bar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductCard } from "@/components/features/product-card";
import { ArrowRight, ShieldCheck, Truck, CreditCard, Smartphone, Home, Shirt, Wrench, Car, Building, MapPin, Star, Users, Sparkles, TrendingUp, Clock } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { AnimatedProductGrid } from "@/components/features/animated-product-grid";
import { Badge } from "@/components/ui/badge";

import { ModernPromo } from "@/components/features/modern-promo";

// Categories data with Lucide icons
const CATEGORIES = [
  { id: "tech", name: "Téléphones & Tech", icon: Smartphone, slug: "tech" },
  { id: "maison", name: "Maison & Déco", icon: Home, slug: "maison" },
  { id: "mode", name: "Mode & Vêtements", icon: Shirt, slug: "mode" },
  { id: "services", name: "Services", icon: Wrench, slug: "services" },
  { id: "auto", name: "Véhicules", icon: Car, slug: "auto" },
  { id: "immo", name: "Immobilier", icon: Building, slug: "immobilier" },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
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
    // Recommended
    supabase
      .from("products")
      .select("*, seller:profiles!products_seller_id_fkey(full_name, avatar_url)")
      .eq("status", "published")
      .limit(8),
      
    // Popular
    supabase
      .from("products")
      .select("*, seller:profiles!products_seller_id_fkey(full_name, avatar_url)")
      .eq("status", "published")
      .order("likes", { ascending: false })
      .limit(8),

    // New
    supabase
      .from("products")
      .select("*, seller:profiles!products_seller_id_fkey(full_name, avatar_url)")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(8),
      
    // Total count
    supabase.from("products").select("*", { count: "exact", head: true }),

    // Promoted
    supabase
      .from("products")
      .select("*, seller:profiles!products_seller_id_fkey(full_name, avatar_url)")
      .eq("status", "published")
      .eq("is_promoted", true)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);



  // "Pour toi" logic
  const shuffledRecommended = recommendedProducts
    ? [...recommendedProducts].sort(() => 0.5 - Math.random())
    : [];
  


  if (promotedProducts && promotedProducts.length > 0) {
     promotedProducts.forEach(promo => {
        if (!shuffledRecommended.find(p => p.id === promo.id)) {
           shuffledRecommended.splice(Math.floor(Math.random() * 3), 0, promo);
        }
     });
  }

  // Fetch user likes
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

  const enhanceProducts = (products: any[]) => {
    return products?.map((p) => {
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
         // On construit l'URL publique manuellement si nécessaire
         // Note: Ceci est une tentative de fallback pour les anciens formats
         imageUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/products/${imageUrl}`;
      }

      // Fallback si pas d'image
      if (!imageUrl || imageUrl === "") {
        imageUrl = null; 
      }

      const enhanced = {
        id: p.id,
        title: p.title,
        slug: p.slug,
        price: p.price || 0,
        currency: p.currency || "FC",
        image_url: imageUrl || "",
        image: imageUrl,
        location: p.location || "Bandundu",
        is_new: p.is_new || false,
        isNew: p.is_new || false,
        category_id: p.category_id,
        seller_id: p.seller_id,
        is_liked: likedProductIds.includes(p.id),
        is_promoted: p.is_promoted || false,
        promotion_price: p.promotion_price,
        created_at: p.created_at || new Date().toISOString(),
        seller: p.seller ? {
          full_name: p.seller.full_name || "Vendeur",
          avatar_url: p.seller.avatar_url || "",
          name: p.seller.full_name || "Vendeur",
          avatar: p.seller.avatar_url || "",
          role: p.seller.role
        } : undefined
      };
      return enhanced;
    }) || [];
  };

  const finalRecommended = enhanceProducts(shuffledRecommended);
  const finalPopular = enhanceProducts(popularProducts || []);
  const finalNew = enhanceProducts(newProducts || []);
  const finalPromoted = enhanceProducts(promotedProducts || []);

  return (
    <div className="flex flex-col min-h-screen bg-muted/30 dark:bg-background">
      {/* 📣 Promo Banner (Flash Sale) */}
      <div className="container mx-auto px-4 mt-4 mb-2 relative z-10">
        <ModernPromo products={finalPromoted} />
        

      </div>

      {/* 🧲 Hero Section (Alibaba Style) */}
      <section className="relative bg-background border-b border-border">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Search & Value Prop */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4">
                <Badge variant="outline" className="bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 border-orange-100 dark:border-orange-800 px-3 py-1 text-sm font-medium rounded-full">
                  <MapPin className="w-3 h-3 mr-1" /> Bandundu • Place du Marché
                </Badge>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]">
                  La principale plateforme <span className="text-primary">e-commerce</span> pour le commerce local
                </h1>
                <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
                  Connectez-vous avec des milliers de vendeurs et acheteurs vérifiés. De l'électronique à l'immobilier, trouvez tout ce dont vous avez besoin à côté de chez vous.
                </p>
              </div>

              <div className="bg-card p-2 rounded-2xl shadow-lg border border-border max-w-2xl transform transition-all hover:shadow-xl">
                <SearchBar className="w-full" />
                <div className="flex gap-2 mt-2 px-2 overflow-x-auto pb-1 scrollbar-hide">
                  <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">Recherches fréquentes :</span>
                  {["iPhone 14", "Appartement", "Toyota", "Robe Bazin", "Services"].map((term) => (
                    <Link 
                      key={term} 
                      href={`/recherche?q=${term}`} 
                      className="text-xs text-muted-foreground hover:text-primary transition-colors whitespace-nowrap bg-muted px-2 py-0.5 rounded-md"
                      title={`Rechercher ${term}`}
                    >
                      {term}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-4">
                <div className="flex items-center gap-3 group cursor-pointer" title="Qualité garantie par nos vendeurs vérifiés">
                  <div className="p-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-colors">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-sm">Qualité garantie</h3>
                    <p className="text-xs text-muted-foreground">Vendeurs vérifiés</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 group cursor-pointer" title="Paiement sécurisé à la livraison">
                  <div className="p-2.5 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-xl group-hover:bg-green-100 dark:group-hover:bg-green-900/30 transition-colors">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-sm">Paiement sécurisé</h3>
                    <p className="text-xs text-muted-foreground">À la livraison</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 group cursor-pointer" title="Livraison rapide dans votre quartier">
                  <div className="p-2.5 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-xl group-hover:bg-orange-100 dark:group-hover:bg-orange-900/30 transition-colors">
                    <Truck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-sm">Livraison locale</h3>
                    <p className="text-xs text-muted-foreground">Rapide & fiable</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Visual */}
            <div className="lg:col-span-5 relative hidden lg:block">
              <div className="relative aspect-square rounded-3xl overflow-hidden shadow-2xl border-4 border-card transform rotate-1 hover:rotate-0 transition-transform duration-500">
                <Image
                  src="/images/hero-bg.png"
                  alt="Marketplace digitale WenzeBDD"
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  title="Découvrez WenzeBDD"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
                
                {/* Floating Stats Card */}
                <div className="absolute bottom-6 left-6 bg-card/95 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-border/50 max-w-[200px] animate-in slide-in-from-bottom-4 duration-700 delay-300">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-card bg-muted overflow-hidden">
                           <Image src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} width={32} height={32} alt="User" />
                        </div>
                      ))}
                    </div>
                    <span className="text-xs font-bold text-muted-foreground">+{totalProductsCount || "1k"}</span>
                  </div>
                  <p className="text-xs text-muted-foreground font-medium">Produits ajoutés cette semaine</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 💎 Features / Value Props */}
      <section className="py-12 bg-muted/30 dark:bg-muted/10 border-y border-border">
        <div className="container mx-auto px-4">
           <div className="grid md:grid-cols-3 gap-8">
              <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-all">
                 <div className="p-3 bg-primary/10 text-primary rounded-full">
                    <MapPin className="w-6 h-6" />
                 </div>
                 <h3 className="font-bold text-lg text-foreground">Achetez dans votre quartier</h3>
                 <p className="text-muted-foreground text-sm">
                    Plus besoin de voyager loin. Trouvez des vendeurs à Kitemo, Mwanda ou au centre-ville.
                 </p>
              </div>
              <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-all">
                 <div className="p-3 bg-primary/10 text-primary rounded-full">
                    <Sparkles className="w-6 h-6" />
                 </div>
                 <h3 className="font-bold text-lg text-foreground">Discutez avant de payer</h3>
                 <p className="text-muted-foreground text-sm">
                    Utilisez notre messagerie sécurisée pour négocier et convenir d'un lieu de rendez-vous.
                 </p>
              </div>
              <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-all">
                 <div className="p-3 bg-primary/10 text-primary rounded-full">
                    <TrendingUp className="w-6 h-6" />
                 </div>
                 <h3 className="font-bold text-lg text-foreground">Vendez en 2 minutes</h3>
                 <p className="text-muted-foreground text-sm">
                    Prenez une photo, ajoutez une description et commencez à gagner de l'argent aujourd'hui.
                 </p>
              </div>
           </div>
        </div>
      </section>

      {/* 📦 Categories Grid (Alibaba Style) */}
      <section className="py-12 container mx-auto px-4">
         <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">Explorer par catégorie</h2>
            <Link href="/categories" className="text-sm font-medium text-primary hover:underline flex items-center" title="Voir toutes les catégories">
              Voir tout <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
         </div>
         <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link 
                  key={cat.id} 
                  href={`/categories/${cat.slug}`}
                  className="group flex flex-col items-center justify-center p-6 bg-card rounded-xl border border-border shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-300"
                  title={`Parcourir la catégorie ${cat.name}`}
                >
                  <div className="w-12 h-12 rounded-full bg-muted text-muted-foreground flex items-center justify-center mb-3 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium text-foreground group-hover:text-primary text-center">{cat.name}</span>
                </Link>
              );
            })}
         </div>
      </section>

      {/* 🌟 Discovery Tabs */}
      <section className="py-8 container mx-auto px-4 mb-12">
        <Tabs defaultValue="pour-toi" className="space-y-8">
          <div className="flex items-center justify-center">
            <TabsList className="bg-card border border-border p-1 rounded-full shadow-sm h-auto">
              <TabsTrigger 
                value="pour-toi" 
                className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
                title="Recommandations personnalisées"
              >
                Pour toi
              </TabsTrigger>
              <TabsTrigger 
                value="populaires" 
                className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
                title="Produits les plus populaires"
              >
                Populaires
              </TabsTrigger>
              <TabsTrigger 
                value="nouveaux" 
                className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
                title="Derniers ajouts"
              >
                Nouveaux
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="pour-toi" className="space-y-6 animate-in fade-in-50 duration-500 slide-in-from-bottom-2">
            <div className="flex items-center gap-2 mb-4">
               <div className="h-8 w-1 bg-primary rounded-full"></div>
               <h3 className="text-xl font-bold text-foreground">Recommandé pour vous</h3>
            </div>
            <AnimatedProductGrid products={finalRecommended} />
          </TabsContent>

          <TabsContent value="populaires" className="space-y-6 animate-in fade-in-50 duration-500 slide-in-from-bottom-2">
            <div className="flex items-center gap-2 mb-4">
               <div className="h-8 w-1 bg-orange-500 rounded-full"></div>
               <h3 className="text-xl font-bold text-foreground">Les plus aimés</h3>
            </div>
            <AnimatedProductGrid products={finalPopular} />
          </TabsContent>

          <TabsContent value="nouveaux" className="space-y-6 animate-in fade-in-50 duration-500 slide-in-from-bottom-2">
            <div className="flex items-center gap-2 mb-4">
               <div className="h-8 w-1 bg-green-500 rounded-full"></div>
               <h3 className="text-xl font-bold text-foreground">Tout juste arrivé</h3>
            </div>
            <AnimatedProductGrid products={finalNew} />
          </TabsContent>
        </Tabs>
      </section>

      {/* 🏙️ Vendor CTA (Professional) */}
      <section className="bg-gray-900 dark:bg-black text-white py-16 mt-auto">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-primary/20 to-transparent p-8 md:p-12 rounded-3xl border border-white/10 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-32 bg-primary/20 blur-[100px] rounded-full pointer-events-none"></div>
             
             <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
                <div className="space-y-6">
                   <Badge className="bg-white/10 text-white hover:bg-white/20 border-0">Espace Vendeur</Badge>
                   <h2 className="text-3xl md:text-4xl font-bold">Vous vendez à Bandundu ?</h2>
                   <p className="text-gray-300 text-lg max-w-md">
                      Rejoignez plus de 500 commerçants locaux qui développent leur activité sur WenzeBDD. Créez votre boutique en 2 minutes.
                   </p>
                   <div className="flex flex-wrap gap-4">
                      <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100 font-bold rounded-full" asChild>
                         <Link href="/produits/nouveau" title="Commencer à vendre">Commencer à Vendre</Link>
                      </Button>
                      <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-full" asChild>
                         <Link href="/pro" title="En savoir plus sur les comptes pro">En savoir plus</Link>
                      </Button>
                   </div>
                </div>
                <div className="hidden md:block relative h-64">
                   {/* Abstract representation of growth/business */}
                   <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-blue-500/30 rounded-2xl backdrop-blur-sm border border-white/10 flex items-center justify-center">
                      <div className="text-center space-y-2">
                         <Users className="w-12 h-12 text-white mx-auto opacity-80" />
                         <div className="text-2xl font-bold text-white">+500</div>
                         <div className="text-sm text-gray-300">Vendeurs Actifs</div>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>
    </div>
  );
}

