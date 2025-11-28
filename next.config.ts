import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Utiliser remotePatterns (recommandé) avec pathname pour autoriser explicitement
    // les URLs de stockage Supabase (/storage/v1/...). Conserver domains n'est
    // plus nécessaire pour les versions récentes de Next, mais on peut le laisser
    // si besoin de compatibilité.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "loismkpendrxkhnqahne.supabase.co",
        pathname: "/storage/v1/**",
      },
      {
        protocol: "https",
        hostname: "qxtiaodjtcdyarldzfzq.supabase.co",
        pathname: "/storage/v1/**",
      },
      {
        protocol: "https",
        hostname: "*.googleusercontent.com",
        pathname: "/**",
      },
      {
protocol: "https",
hostname: "lh3.googleusercontent.com",
port: "",
pathname: '/*/**',
},
{
  protocol: "https",
  hostname: "api.dicebear.com",
  port: "",
  pathname: '/**',
}
    ],
  },
};

export default nextConfig;
