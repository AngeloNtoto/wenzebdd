import { MetadataRoute } from "next";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://wenzebdd.vercel.app";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: "Googlebot",
                allow: "/",
                disallow: ["/api/", "/compte/", "/dashboard/", "/admin/"],
            },
            {
                userAgent: "Bingbot",
                allow: "/",
                disallow: ["/api/", "/compte/", "/dashboard/", "/admin/"],
            },
            {
                userAgent: "*",
                allow: "/",
                disallow: ["/api/", "/compte/", "/dashboard/", "/admin/", "/login", "/register", "/forgot-password", "/reset-password"],
            },
        ],
        sitemap: `${APP_URL}/sitemap.xml`,
        host: APP_URL,
    };
}
