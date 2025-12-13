import { createClient } from "@/lib/supabase/client";

export interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  currency: string;
  image_url: string;
  image?: string; // Alias pour image_url après transformation
  location: string;
  address?: string;
  neighborhood?: string;
  commune?: string;
  city?: string;
  is_new: boolean;
  isNew?: boolean; // Alias pour is_new après transformation
  category_id: string;
  seller_id: string;
  description?: string;
  additional_images?: string[];
  created_at: string | number | Date;
  updated_at?: string | number | Date;
  views?: number;
  likes?: number;
  is_liked?: boolean;
  is_promoted?: boolean;
  promotion_price?: number;
  promotion_ends_at?: string | number | Date;
  seller?: {
    full_name: string;
    avatar_url: string;
    name?: string; // Alias pour full_name après transformation
    avatar?: string; // Alias pour avatar_url après transformation
    role?: string;
  };
}

export async function getProducts() {
  const supabase = createClient();

  const { data, error } = await supabase.from("products").select(`
            *,
            seller:profiles!products_seller_id_fkey(full_name, avatar_url)
        `);

  if (error) {
    console.error("Error fetching products:", error);
    return [];
  }

  return data as Product[];
}

// Server-side version for Server Components
export async function getProductsServer() {
  const supabase = createClient();
  const { data, error } = await supabase.from("products").select(`
            *,
            seller:profiles!products_seller_id_fkey(full_name, avatar_url)
        `);

  if (error) {
    console.error("Error fetching products:", error);
    return [];
  }

  return data as Product[];
}

export async function getProductBySlug(slug: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
            *,
            seller:profiles!products_seller_id_fkey(full_name, avatar_url)
        `
    )
    .eq("slug", slug)
    .single();

  if (error) {
    console.error("Error fetching product:", error);
    return null;
  }

  return data as Product;
}

export async function getProductsByCategory(slug: string) {
  const supabase = createClient();

  // First get category ID
  const { data: category } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", slug)
    .single();

  if (!category) return [];

  const { data, error } = await supabase
    .from("products")
    .select(
      `
            *,
            seller:profiles!products_seller_id_fkey(full_name, avatar_url)
        `
    )
    .eq("category_id", category.id);

  if (error) {
    console.error("Error fetching products by category:", error);
    return [];
  }

  return data as Product[];
}

export async function getSimilarProducts(
  currentProductId: string,
  categoryId: string,
  limit = 4
) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
            *,
            seller:profiles!products_seller_id_fkey(full_name, avatar_url)
        `
    )
    .eq("category_id", categoryId)
    .neq("id", currentProductId)
    .eq("status", "active")
    .limit(limit);

  if (error) {
    console.error("Error fetching similar products:", error);
    return [];
  }

  return data as Product[];
}

export async function getPopularProducts(limit = 10) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
            *,
            seller:profiles!products_seller_id_fkey(full_name, avatar_url)
        `
    )
    .order("likes", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching popular products:", error);
    return [];
  }

  return data as Product[];
}

// Personalized recommendations
export async function getRecommendedProducts(userId?: string, limit = 10) {
  const supabase = createClient();

  if (!userId) {
    return getPopularProducts(limit);
  }

  const { data: interactions } = await supabase
    .from("interaction_logs")
    .select("product_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(5);

  if (!interactions || interactions.length === 0) {
    return getPopularProducts(limit);
  }

  const { data, error } = await supabase
    .from("products")
    .select(
      `
            *,
            seller:profiles!products_seller_id_fkey(full_name, avatar_url)
        `
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return [];

  if (error) return [];

  return data as Product[];
}

export async function getPromotedProducts(limit = 5) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
            *,
            seller:profiles!products_seller_id_fkey(full_name, avatar_url)
        `
    )
    .eq("status", "active")
    .eq("is_promoted", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching promoted products:", error);
    return [];
  }

  return data as Product[];
}

export async function createProduct(
  product: Omit<
    Product,
    "id" | "created_at" | "updated_at" | "views" | "likes" | "seller"
  >
) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("products")
    .insert(product)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getUserProducts(userId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("seller_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching user products:", error);
    return [];
  }

  return data as Product[];
}

export async function updateProduct(id: string, updates: Partial<Product>) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteProduct(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    throw error;
  }
}

export async function toggleProductLike(productId: string) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("toggle_like", {
    p_product_id: productId,
  });

  if (error) {
    console.error("toggle_like RPC error:", error);
    throw error;
  }

  return data as boolean;
}


export async function incrementProductView(productId: string) {
  const supabase = createClient();
  const { error } = await supabase.rpc("increment_view", {
    p_product_id: productId,
  });

  if (error) {
    console.error("Error incrementing view:", error);
  }
}

export async function getUserLikedProductIds(userId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("product_likes")
    .select("product_id")
    .eq("user_id", userId);

  if (error) {
    console.error("Error fetching user likes:", error);
    return [];
  }

  return data.map((like) => like.product_id) as string[];
}
