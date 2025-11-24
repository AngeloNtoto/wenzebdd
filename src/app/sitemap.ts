import { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/client";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const supabase = createClient();

    // Static routes
    const routes = [
        "",
        "/a-propos",
        "/faq",
        "/support",
        "/produits",
        "/categories",
    ].map((route) => ({
        url: `${baseUrl}${route}`,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: route === "" ? 1 : 0.8,
    }));

    // Dynamic product routes
    const { data: products } = await supabase
        .from("products")
        .select("id, updated_at")
        .eq("status", "active");

    const productRoutes =
        products?.map((product) => ({
            url: `${baseUrl}/produits/${product.id}`,
            lastModified: new Date(product.updated_at),
            changeFrequency: "weekly" as const,
            priority: 0.6,
        })) || [];

    return [...routes, ...productRoutes];
}
