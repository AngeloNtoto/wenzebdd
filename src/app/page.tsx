import Link from "next/link"
import { ArrowRight, MapPin, Shield, Sparkles } from "lucide-react"
import { Metadata } from "next"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProductCard } from "@/components/features/product-card"
import { ProductSkeleton } from "@/components/features/product-skeleton"
import { SearchBar } from "@/components/features/search-bar"
import { categories } from "@/data/categories"
import { getProductsServer } from "@/lib/api/products"
import * as motion from "framer-motion/client"
import { Suspense } from "react"
import Image from "next/image"
import siteContent from "@/data/site-content.json";

const API_URL = process.env.NEXT_PUBLIC_APP_URL;


export const metadata: Metadata = {
  keywords: siteContent.metadata.keywords,
  title: siteContent.metadata.title.default,
  description: siteContent.metadata.description,
  openGraph: {
    title: siteContent.metadata.title.default,
    description: siteContent.metadata.description,
    type: "website",
    images: [
      {
        url: "https://wenzebdd.vercel.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "Wenzebdd - Marché en ligne de Bandundu",
      },
    ],
    siteName: siteContent.metadata.openGraph.siteName,
    locale: "fr-Fr",
    url: "https://wenzebdd.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: siteContent.metadata.title.default,
    description: siteContent.metadata.description,
    images: ["https://wenzebdd.vercel.app/og-image.png"],
    site: "@wenzebdd",
    creator: siteContent.metadata.twitter.creator,

  },
}

export default async function Home() {
  const products = await getProductsServer()

  // Map Supabase product to ProductCard props
  const mappedProducts = products.map(p => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    price: p.price,
    currency: p.currency,
    image: p.image_url || "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3", // Fallback
    location: p.location || "Bandundu",
    isNew: p.is_new,
    seller: {
      name: p.seller?.full_name || "Vendeur",
      avatar: p.seller?.avatar_url || ""
    }
  }))

  return (
    <div className="flex flex-col gap-8 pb-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-background to-background pt-16 pb-12 md:pt-24 md:pb-20 lg:pt-32 lg:pb-28">
        <div className="container mx-auto flex flex-col items-center text-center relative z-10 px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="mb-8 relative w-48 h-48 md:w-64 md:h-64"
          >
            <Image
              src="/logo/logo_avec_nom.png"
              alt="Wenzebdd Logo"
              fill
              sizes="(min-width: 768px) 256px, 192px"
              className="object-contain drop-shadow-2xl"
              priority
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-3xl mx-auto"
          >
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-orange-600 mb-6">
              Le Marché en ligne de Bandundu
            </h1>
            <p className="text-lg text-muted-foreground md:text-xl leading-relaxed mb-10 max-w-2xl mx-auto">
              Achetez, vendez et découvrez des produits locaux. Une plateforme sécurisée et simple pour connecter toute la ville.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Button size="lg" className="w-full sm:w-auto text-lg h-12 px-8 rounded-full shadow-lg shadow-primary/20" asChild>
                <Link href="/produits">
                  Commencer à acheter
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-12 px-8 rounded-full border-2" asChild>
                <Link href="/produits/nouveau">
                  Vendre un produit
                </Link>
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="w-full max-w-2xl mx-auto"
          >
            <div className="bg-card/50 backdrop-blur-sm p-2 rounded-2xl shadow-xl border border-border/50">
              <SearchBar />
            </div>
          </motion.div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/5 blur-[120px]" />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Local & Rapide",
                description: "Trouvez des vendeurs près de chez vous pour des transactions rapides et sans frais de livraison excessifs.",
                icon: MapPin,
                color: "text-blue-500"
              },
              {
                title: "Sécurisé",
                description: "Une plateforme de confiance pour vos échanges. Vérifiez les profils et discutez directement.",
                icon: Shield,
                color: "text-green-500"
              },
              {
                title: "Simple d'utilisation",
                description: "Une interface intuitive conçue pour faciliter vos achats et ventes au quotidien.",
                icon: Sparkles,
                color: "text-orange-500"
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-card p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow text-center group"
              >
                <div className={`mb-4 inline-flex p-3 rounded-full bg-background shadow-sm group-hover:scale-110 transition-transform duration-300 ${feature.color}`}>
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 space-y-12">
        {/* Categories */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold tracking-tight">Catégories Populaires</h2>
            <Link href="/categories" className="group flex items-center text-sm font-medium text-primary hover:underline">
              Voir tout
              <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.slice(0, 12).map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Link
                  href={`/categories/${category.slug}`}
                  className="flex flex-col items-center gap-4 p-4 rounded-2xl bg-card border hover:border-primary/50 hover:shadow-lg transition-all duration-300 group text-center h-full"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                    <category.icon className="h-8 w-8" />
                  </div>
                  <span className="font-medium group-hover:text-primary transition-colors">
                    {category.name}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Products Tabs */}
        <Tabs defaultValue="pour-toi" className="w-full">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <h2 className="text-3xl font-bold tracking-tight">Découvrir</h2>
            <TabsList className="bg-muted/50 p-1 rounded-full">
              <TabsTrigger
                value="pour-toi"
                className="rounded-full px-6 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
              >
                Pour toi
              </TabsTrigger>
              <TabsTrigger
                value="populaires"
                className="rounded-full px-6 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
              >
                Populaires
              </TabsTrigger>
              <TabsTrigger
                value="nouveaux"
                className="rounded-full px-6 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
              >
                Nouveaux
              </TabsTrigger>
            </TabsList>
          </div>

          <Suspense fallback={
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          }>
            <TabsContent value="pour-toi" className="mt-0 focus-visible:ring-0 focus-visible:ring-offset-0">
              {mappedProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {mappedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center rounded-xl border border-dashed">
                  <p className="text-muted-foreground text-lg">Aucun produit trouvé pour le moment.</p>
                  <Button variant="link" className="mt-2">Actualiser</Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="populaires" className="mt-0 focus-visible:ring-0 focus-visible:ring-offset-0">
              {mappedProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {mappedProducts.slice(0, 3).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center rounded-xl border border-dashed">
                  <p className="text-muted-foreground text-lg">Aucun produit populaire pour le moment.</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="nouveaux" className="mt-0 focus-visible:ring-0 focus-visible:ring-offset-0">
              {mappedProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {mappedProducts.filter(p => p.isNew).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center rounded-xl border border-dashed">
                  <p className="text-muted-foreground text-lg">Aucun nouveau produit pour le moment.</p>
                </div>
              )}
            </TabsContent>
          </Suspense>
        </Tabs>
      </div>

      {/* Seller CTA */}
      <section className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground px-6 py-16 md:py-24 text-center mx-auto container mb-12">
        <div className="relative z-10 max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Vous avez quelque chose à vendre ?</h2>
          <p className="text-lg md:text-xl mb-8 text-primary-foreground/90">
            Rejoignez des centaines de vendeurs à Bandundu et transformez vos articles en argent dès aujourd&apos;hui. C&apos;est gratuit et rapide.
          </p>
          <Button size="lg" variant="secondary" className="text-lg h-12 px-8 rounded-full shadow-lg" asChild>
            <Link href="/produits/nouveau">
              Commencer à vendre
            </Link>
          </Button>
        </div>

        {/* Decorative circles */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2 blur-3xl" />
      </section>
    </div>
  )
}
