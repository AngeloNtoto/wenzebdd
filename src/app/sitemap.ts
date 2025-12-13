import { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://wenzebdd.vercel.app";

// Create a simple Supabase client for server-side use (no cookies needed for public data)
function getSupabaseClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const supabase = getSupabaseClient();
    const now = new Date();

    // Static routes with their priorities and change frequencies
    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: APP_URL,
            lastModified: now,
            changeFrequency: "daily",
            priority: 1.0,
        },
        {
            url: `${APP_URL}/produits`,
            lastModified: now,
            changeFrequency: "hourly",
            priority: 0.9,
        },
        {
            url: `${APP_URL}/categories`,
            lastModified: now,
            changeFrequency: "weekly",
            priority: 0.8,
        },
        {
            url: `${APP_URL}/a-propos`,
            lastModified: now,
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${APP_URL}/faq`,
            lastModified: now,
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${APP_URL}/support`,
            lastModified: now,
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${APP_URL}/login`,
            lastModified: now,
            changeFrequency: "yearly",
            priority: 0.3,
        },
        {
            url: `${APP_URL}/register`,
            lastModified: now,
            changeFrequency: "yearly",
            priority: 0.3,
        },
    ];

    // Fetch categories
    const { data: categories } = await supabase
        .from("categories")
        .select("id, slug, updated_at");

    const categoryRoutes: MetadataRoute.Sitemap = (categories || []).map((category) => ({
        url: `${APP_URL}/categories/${category.slug || category.id}`,
        lastModified: category.updated_at ? new Date(category.updated_at) : now,
        changeFrequency: "weekly" as const,
        priority: 0.7,
    }));

    // Fetch active products
    const { data: products } = await supabase
        .from("products")
        .select("id, slug, updated_at")
        .eq("status", "published")
        .order("updated_at", { ascending: false })
        .limit(500); // Limit to prevent sitemap from being too large

    const productRoutes: MetadataRoute.Sitemap = (products || []).map((product) => ({
        url: `${APP_URL}/produits/${product.slug || product.id}`,
        lastModified: product.updated_at ? new Date(product.updated_at) : now,
        changeFrequency: "weekly" as const,
        priority: 0.6,
    }));

    return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
