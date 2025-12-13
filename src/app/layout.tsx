import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { CartProvider } from "@/lib/context/cart-context";
import { MessageProvider } from "@/lib/context/message-context";
import { PresenceProvider } from "@/lib/context/presence-context";
import { Navbar } from "@/components/layout/navbar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Toaster } from "sonner";
import { ClientLayout } from "@/components/layout/client-layout";
import { Footer } from "@/components/layout/footer";
import { Analytics } from "@vercel/analytics/next"
import { JsonLd } from "@/components/seo/json-ld"
import { WithContext, WebSite, Organization } from "schema-dts"

// ✅ Contenu centralisé dans le JSON
import siteContent from "@/data/site-content.json";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://wenzebdd.vercel.app";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport = {
  themeColor: "#f97316",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  // Titre + template directement depuis le JSON
  title: {
    default: siteContent.metadata.title.default,
    template: siteContent.metadata.title.template,
  },
  description: siteContent.metadata.description,
  keywords: siteContent.metadata.keywords,

  metadataBase: new URL(APP_URL),

  // Canonical URLs
  alternates: {
    canonical: "/",
  },

  // Robots directives
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // Verification
  verification: {
    google: "b779da563dd1903f",
  },

  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/logo/logo_paner_orange.png",
    shortcut: "/logo/logo_paner_orange.png",
    apple: "/logo/logo_paner_orange.png",
  },

  openGraph: {
    type: "website",
    locale: siteContent.metadata.openGraph.locale,
    siteName: siteContent.metadata.openGraph.siteName,
    url: APP_URL,
    title: siteContent.metadata.title.default,
    description: siteContent.metadata.description,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Wenzebdd - Marketplace locale de Bandundu-ville",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    creator: siteContent.metadata.twitter.creator,
    title: siteContent.metadata.title.default,
    description: siteContent.metadata.description,
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col bg-background text-foreground`}
      >
      <Analytics />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <CartProvider>
            <MessageProvider>
              <PresenceProvider>
                <Navbar />
                <main className="flex-1 pb-16 md:pb-0">{children}</main>
                <Footer />
                <BottomNav />
                <ClientLayout />
                <Toaster />
              </PresenceProvider>
            </MessageProvider>
          </CartProvider>
        </ThemeProvider>

        {/* JSON-LD basé sur les mêmes constantes */}
        {/* JSON-LD global amélioré */}
        <JsonLd 
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: siteContent.metadata.openGraph.siteName,
            url: APP_URL,
            potentialAction: {
              "@type": "SearchAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: `${APP_URL}/produits?q={search_term_string}`
              },
              "query-input": "required name=search_term_string"
            }
          }} 
        />
        <JsonLd
          data={{
             "@context": "https://schema.org",
             "@type": "Organization",
             name: "Wenzebdd",
             url: APP_URL,
             logo: `${APP_URL}/logo/logo_paner_orange.png`,
             description: siteContent.metadata.description,
             email: siteContent.footer.contact.email,
             sameAs: [
               siteContent.footer.contact.social.facebook,
               siteContent.footer.contact.social.facebookGroup,
               siteContent.footer.contact.social.instagram,
               siteContent.footer.contact.social.twitter
             ],
             contactPoint: {
                "@type": "ContactPoint",
                telephone: siteContent.footer.contact.phone,
                contactType: "customer service",
                areaServed: "Bandundu",
                availableLanguage: "French"
             }
          }}
        />
      </body>
    </html>
  );
}
