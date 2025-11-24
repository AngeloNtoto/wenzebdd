-- Seed categories
INSERT INTO public.categories (id, name, slug, icon, description) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'Vêtements', 'vetements', 'Shirt', 'Vêtements et accessoires de mode'),
  ('550e8400-e29b-41d4-a716-446655440002', 'Électronique', 'electronique', 'Smartphone', 'Appareils et gadgets électroniques'),
  ('550e8400-e29b-41d4-a716-446655440003', 'Maison & Jardin', 'maison-jardin', 'Home', 'Articles pour la maison et le jardin'),
  ('550e8400-e29b-41d4-a716-446655440004', 'Beauté & Santé', 'beaute-sante', 'Sparkles', 'Produits de beauté et de santé'),
  ('550e8400-e29b-41d4-a716-446655440005', 'Sports & Loisirs', 'sports-loisirs', 'Dumbbell', 'Équipements sportifs et loisirs'),
  ('550e8400-e29b-41d4-a716-446655440006', 'Alimentation', 'alimentation', 'Apple', 'Produits alimentaires'),
  ('550e8400-e29b-41d4-a716-446655440007', 'Accessoires', 'accessoires', 'Watch', 'Accessoires divers')
ON CONFLICT (slug) DO NOTHING;
