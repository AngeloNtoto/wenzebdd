import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Wenzebdd - Marché Locale",
        short_name: "Wenzebdd",
        description: "La plateforme de référence pour Bandundu ville.",
        start_url: "/",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#f97316",
        icons: [
            {
                src: "/logo/logo_paner_orange.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/logo/logo_paner_orange.png",
                sizes: "512x512",
                type: "image/png",
            },
        ],
    };
}
