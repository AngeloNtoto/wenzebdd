INSERT INTO public.categories (name, slug, icon) VALUES
('Vêtements', 'vetements', 'Shirt'),
('Électronique', 'electronique', 'Smartphone'),
('Maison & Jardin', 'maison-jardin', 'Home'),
('Beauté & Santé', 'beaute-sante', 'Sparkles'),
('Sports & Loisirs', 'sports-loisirs', 'Dumbbell'),
('Alimentation', 'alimentation', 'Apple'),
('Accessoires', 'accessoires', 'Watch')
ON CONFLICT (slug) DO NOTHING;
