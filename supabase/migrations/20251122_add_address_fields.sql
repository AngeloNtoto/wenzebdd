-- Add address fields to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS address text,
ADD COLUMN IF NOT EXISTS neighborhood text,
ADD COLUMN IF NOT EXISTS commune text,
ADD COLUMN IF NOT EXISTS city text;

-- Comment on columns
COMMENT ON COLUMN products.address IS 'Street address (Avenue, Number, etc.)';
COMMENT ON COLUMN products.neighborhood IS 'Neighborhood (Quartier)';
COMMENT ON COLUMN products.commune IS 'Commune';
COMMENT ON COLUMN products.city IS 'City';
