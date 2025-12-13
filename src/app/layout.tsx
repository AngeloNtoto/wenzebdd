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

// ✅ Contenu centralisé dans le JSON
import siteContent from "@/data/site-content.json";

const APP_URL = "https://wenzebdd.vercel.app/produits";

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
        url: `${APP_URL}/og-image.png`,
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
    images: [`${APP_URL}/og-image.png`],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: siteContent.metadata.openGraph.siteName,
              url: APP_URL,
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: `${APP_URL}/produits?q={search_term_string}`,
                },
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
      </body>
    </html>
  );
}
