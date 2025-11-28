import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const page = parseInt(searchParams.get("page") || "1")
        const limit = parseInt(searchParams.get("limit") || "12")
        const category = searchParams.get("category")
        const search = searchParams.get("search")
        const sort = searchParams.get("sort") || "newest"

        const supabase = await createClient()
        
        // Get current user for likes
        const { data: { user } } = await supabase.auth.getUser()
        
        let query = supabase
            .from("products")
            .select(
            "*, seller:profiles!products_seller_id_fkey(full_name, avatar_url)",
            { count: "exact" }
            );


        // --- FILTRE CATEGORY ---
        if (category && category !== "all") {
            const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
                category,
            )

            if (isUuid) {
                query = query.eq("category_id", category)
            } else {
                const { data: catData, error: catError } = await supabase
                    .from("categories")
                    .select("id")
                    .eq("slug", category)
                    .single()

                if (catError) {
                    console.error("[/api/products] Category lookup error:", catError)
                }

                if (catData) {
                    query = query.eq("category_id", catData.id)
                }
            }
        }

        // --- SEARCH ---
        if (search) {
            query = query.ilike("title", `%${search}%`)
        }

        // --- SORT ---
        switch (sort) {
            case "price_asc":
                query = query.order("price", { ascending: true })
                break
            case "price_desc":
                query = query.order("price", { ascending: false })
                break
            case "popular":
                query = query.order("likes", { ascending: false })
                break
            case "newest":
            default:
                query = query.order("created_at", { ascending: false })
                break
        }

        // --- PAGINATION ---
        const from = (page - 1) * limit
        const to = from + limit - 1

        query = query.range(from, to)

        const { data, error, count } = await query

        if (error) {
            console.error("[/api/products] Supabase error:", error)
            return NextResponse.json(
                {
                    error: error.message,
                    details: error,
                },
                { status: 500 },
            )
        }

        // Fetch user likes if logged in
        let likedProductIds: string[] = []
        if (user && data && data.length > 0) {
            const { data: likes } = await supabase
                .from("product_likes")
                .select("product_id")
                .eq("user_id", user.id)
                .in("product_id", data.map(p => p.id))
            
            if (likes) {
                likedProductIds = likes.map(l => l.product_id)
            }
        }

        const productsWithLikes = data?.map((product: any) => ({
            ...product,
            is_liked: likedProductIds.includes(product.id)
        }))

        return NextResponse.json({
            data: productsWithLikes,
            metadata: {
                page,
                limit,
                total: count,
                totalPages: count ? Math.ceil(count / limit) : 0,
            },
        })
    } catch (err: any) {
        console.error("[/api/products] Unexpected error:", err)
        return NextResponse.json(
            {
                error: "Unexpected server error",
                details: String(err?.message ?? err),
            },
            { status: 500 },
        )
    }
}
