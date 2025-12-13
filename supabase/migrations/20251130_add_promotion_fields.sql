-- Add promotion_ends_at column to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS promotion_ends_at TIMESTAMP WITH TIME ZONE;

-- Add index for performance on queries filtering by promotion date
CREATE INDEX IF NOT EXISTS idx_products_promotion_ends_at ON products(promotion_ends_at);
