-- Seed hierarchical categories
-- This migration populates the categories table with a complete hierarchical structure

-- Clear existing categories first
DELETE FROM categories;

-- Level 1: Main Categories
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active) VALUES
('Arts & Crafts', 'arts-crafts', 'Handmade art, crafts, and creative supplies', 1, 'arts-crafts', 1, true),
('Jewelry & Accessories', 'jewelry-accessories', 'Handmade jewelry and fashion accessories', 1, 'jewelry-accessories', 2, true),
('Clothing & Shoes', 'clothing-shoes', 'Custom and handmade clothing and footwear', 1, 'clothing-shoes', 3, true),
('Home & Living', 'home-living', 'Home decor, furniture, and living essentials', 1, 'home-living', 4, true),
('Electronics', 'electronics', 'Tech gadgets and electronic accessories', 1, 'electronics', 5, true),
('Beauty & Wellness', 'beauty-wellness', 'Skincare, cosmetics, and wellness products', 1, 'beauty-wellness', 6, true);

-- Level 2: Subcategories for Arts & Crafts
INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active) VALUES
('Paintings', 'paintings', 'Original paintings and artwork', 2, 'arts-crafts.paintings', (SELECT id FROM categories WHERE path = 'arts-crafts'), 1, true),
('Sculptures', 'sculptures', 'Handmade sculptures and 3D art', 2, 'arts-crafts.sculptures', (SELECT id FROM categories WHERE path = 'arts-crafts'), 2, true),
('Craft Supplies', 'craft-supplies', 'Materials for crafting and DIY projects', 2, 'arts-crafts.craft-supplies', (SELECT id FROM categories WHERE path = 'arts-crafts'), 3, true),
('Digital Art', 'digital-art', 'Digital illustrations and graphic design', 2, 'arts-crafts.digital-art', (SELECT id FROM categories WHERE path = 'arts-crafts'), 4, true),
('Photography', 'photography', 'Photography services and prints', 2, 'arts-crafts.photography', (SELECT id FROM categories WHERE path = 'arts-crafts'), 5, true);

-- Level 3: Segments for Paintings
INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active) VALUES
('Oil Paintings', 'oil-paintings', 'Traditional oil-based paintings', 3, 'arts-crafts.paintings.oil-paintings', (SELECT id FROM categories WHERE path = 'arts-crafts.paintings'), 1, true),
('Watercolor', 'watercolor', 'Watercolor artwork and illustrations', 3, 'arts-crafts.paintings.watercolor', (SELECT id FROM categories WHERE path = 'arts-crafts.paintings'), 2, true),
('Acrylic', 'acrylic', 'Acrylic paintings and mixed media', 3, 'arts-crafts.paintings.acrylic', (SELECT id FROM categories WHERE path = 'arts-crafts.paintings'), 3, true);

-- Level 4: Subsegments for Oil Paintings
INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active) VALUES
('Landscape', 'landscape', 'Natural scenery and outdoor scenes', 4, 'arts-crafts.paintings.oil-paintings.landscape', (SELECT id FROM categories WHERE path = 'arts-crafts.paintings.oil-paintings'), 1, true),
('Portrait', 'portrait', 'Human portraits and character studies', 4, 'arts-crafts.paintings.oil-paintings.portrait', (SELECT id FROM categories WHERE path = 'arts-crafts.paintings.oil-paintings'), 2, true),
('Abstract', 'abstract', 'Abstract and contemporary art', 4, 'arts-crafts.paintings.oil-paintings.abstract', (SELECT id FROM categories WHERE path = 'arts-crafts.paintings.oil-paintings'), 3, true);

-- Level 2: Subcategories for Jewelry & Accessories
INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active) VALUES
('Necklaces', 'necklaces', 'Handmade necklaces and pendants', 2, 'jewelry-accessories.necklaces', (SELECT id FROM categories WHERE path = 'jewelry-accessories'), 1, true),
('Earrings', 'earrings', 'Custom earrings and studs', 2, 'jewelry-accessories.earrings', (SELECT id FROM categories WHERE path = 'jewelry-accessories'), 2, true),
('Bracelets', 'bracelets', 'Handcrafted bracelets and cuffs', 2, 'jewelry-accessories.bracelets', (SELECT id FROM categories WHERE path = 'jewelry-accessories'), 3, true),
('Rings', 'rings', 'Custom rings and bands', 2, 'jewelry-accessories.rings', (SELECT id FROM categories WHERE path = 'jewelry-accessories'), 4, true);

-- Level 3: Materials for Necklaces
INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active) VALUES
('Silver', 'silver', 'Sterling silver jewelry', 3, 'jewelry-accessories.necklaces.silver', (SELECT id FROM categories WHERE path = 'jewelry-accessories.necklaces'), 1, true),
('Gold', 'gold', 'Gold jewelry and accessories', 3, 'jewelry-accessories.necklaces.gold', (SELECT id FROM categories WHERE path = 'jewelry-accessories.necklaces'), 2, true),
('Gemstone', 'gemstone', 'Gemstone and crystal jewelry', 3, 'jewelry-accessories.necklaces.gemstone', (SELECT id FROM categories WHERE path = 'jewelry-accessories.necklaces'), 3, true);

-- Level 2: Subcategories for Clothing & Shoes
INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active) VALUES
('T-Shirts', 't-shirts', 'Custom printed and handmade t-shirts', 2, 'clothing-shoes.t-shirts', (SELECT id FROM categories WHERE path = 'clothing-shoes'), 1, true),
('Dresses', 'dresses', 'Designer dresses and gowns', 2, 'clothing-shoes.dresses', (SELECT id FROM categories WHERE path = 'clothing-shoes'), 2, true),
('Shoes', 'shoes', 'Handmade and custom footwear', 2, 'clothing-shoes.shoes', (SELECT id FROM categories WHERE path = 'clothing-shoes'), 3, true),
('Accessories', 'accessories', 'Bags, hats, and clothing accessories', 2, 'clothing-shoes.accessories', (SELECT id FROM categories WHERE path = 'clothing-shoes'), 4, true);

-- Level 2: Subcategories for Home & Living
INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active) VALUES
('Decor', 'decor', 'Home decoration and accents', 2, 'home-living.decor', (SELECT id FROM categories WHERE path = 'home-living'), 1, true),
('Furniture', 'furniture', 'Handmade furniture and furnishings', 2, 'home-living.furniture', (SELECT id FROM categories WHERE path = 'home-living'), 2, true),
('Kitchen', 'kitchen', 'Kitchenware and cooking essentials', 2, 'home-living.kitchen', (SELECT id FROM categories WHERE path = 'home-living'), 3, true),
('Bathroom', 'bathroom', 'Bathroom accessories and decor', 2, 'home-living.bathroom', (SELECT id FROM categories WHERE path = 'home-living'), 4, true);

-- Level 3: Types of Decor
INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active) VALUES
('Wall Art', 'wall-art', 'Wall hangings and decorations', 3, 'home-living.decor.wall-art', (SELECT id FROM categories WHERE path = 'home-living.decor'), 1, true),
('Candles', 'candles', 'Handmade candles and diffusers', 3, 'home-living.decor.candles', (SELECT id FROM categories WHERE path = 'home-living.decor'), 2, true),
('Vases', 'vases', 'Decorative vases and containers', 3, 'home-living.decor.vases', (SELECT id FROM categories WHERE path = 'home-living.decor'), 3, true);

-- Level 2: Subcategories for Electronics
INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active) VALUES
('Mobile Accessories', 'mobile-accessories', 'Phone cases, chargers, and accessories', 2, 'electronics.mobile-accessories', (SELECT id FROM categories WHERE path = 'electronics'), 1, true),
('Computer Accessories', 'computer-accessories', 'Computer peripherals and accessories', 2, 'electronics.computer-accessories', (SELECT id FROM categories WHERE path = 'electronics'), 2, true),
('Audio', 'audio', 'Headphones, speakers, and audio equipment', 2, 'electronics.audio', (SELECT id FROM categories WHERE path = 'electronics'), 3, true),
('Gaming', 'gaming', 'Gaming accessories and peripherals', 2, 'electronics.gaming', (SELECT id FROM categories WHERE path = 'electronics'), 4, true);

-- Level 3: Phone Cases
INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active) VALUES
('iPhone Cases', 'iphone-cases', 'Custom iPhone cases and covers', 3, 'electronics.mobile-accessories.iphone-cases', (SELECT id FROM categories WHERE path = 'electronics.mobile-accessories'), 1, true),
('Android Cases', 'android-cases', 'Android phone cases and covers', 3, 'electronics.mobile-accessories.android-cases', (SELECT id FROM categories WHERE path = 'electronics.mobile-accessories'), 2, true),
('Universal Cases', 'universal-cases', 'Universal phone accessories', 3, 'electronics.mobile-accessories.universal-cases', (SELECT id FROM categories WHERE path = 'electronics.mobile-accessories'), 3, true);

-- Level 4: iPhone Models
INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active) VALUES
('iPhone 15', 'iphone-15', 'iPhone 15 series cases', 4, 'electronics.mobile-accessories.iphone-cases.iphone-15', (SELECT id FROM categories WHERE path = 'electronics.mobile-accessories.iphone-cases'), 1, true),
('iPhone 14', 'iphone-14', 'iPhone 14 series cases', 4, 'electronics.mobile-accessories.iphone-cases.iphone-14', (SELECT id FROM categories WHERE path = 'electronics.mobile-accessories.iphone-cases'), 2, true),
('iPhone 13', 'iphone-13', 'iPhone 13 series cases', 4, 'electronics.mobile-accessories.iphone-cases.iphone-13', (SELECT id FROM categories WHERE path = 'electronics.mobile-accessories.iphone-cases'), 3, true);

-- Level 2: Subcategories for Beauty & Wellness
INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active) VALUES
('Skincare', 'skincare', 'Natural skincare products', 2, 'beauty-wellness.skincare', (SELECT id FROM categories WHERE path = 'beauty-wellness'), 1, true),
('Hair Care', 'hair-care', 'Natural hair care products', 2, 'beauty-wellness.hair-care', (SELECT id FROM categories WHERE path = 'beauty-wellness'), 2, true),
('Makeup', 'makeup', 'Natural and handmade cosmetics', 2, 'beauty-wellness.makeup', (SELECT id FROM categories WHERE path = 'beauty-wellness'), 3, true),
('Wellness', 'wellness', 'Aromatherapy and wellness products', 2, 'beauty-wellness.wellness', (SELECT id FROM categories WHERE path = 'beauty-wellness'), 4, true);

-- Add some sample products to demonstrate hierarchical categorization
INSERT INTO products (seller_id, title, description, price, currency, type, category_path, images, stock_quantity, is_available, status) VALUES
-- Arts & Crafts > Paintings > Oil Paintings > Landscape
('00000000-0000-0000-0000-000000000000', 'Mountain Landscape Oil Painting', 'Beautiful mountain landscape painted in traditional oil technique', 299.99, 'USD', 'product', 'arts-crafts.paintings.oil-paintings.landscape', ARRAY['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'], 1, true, 'active'),
-- Arts & Crafts > Paintings > Oil Paintings > Portrait
('00000000-0000-0000-0000-000000000000', 'Classical Portrait Study', 'Detailed portrait study of a young woman in Renaissance style', 450.00, 'USD', 'product', 'arts-crafts.paintings.oil-paintings.portrait', ARRAY['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'], 1, true, 'active'),
-- Jewelry & Accessories > Necklaces > Silver
('00000000-0000-0000-0000-000000000000', 'Sterling Silver Moon Necklace', 'Handcrafted sterling silver necklace with moon pendant', 89.99, 'USD', 'product', 'jewelry-accessories.necklaces.silver', ARRAY['https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400'], 5, true, 'active'),
-- Home & Living > Decor > Wall Art
('00000000-0000-0000-0000-000000000000', 'Abstract Canvas Wall Art', 'Modern abstract wall art perfect for contemporary decor', 149.99, 'USD', 'product', 'home-living.decor.wall-art', ARRAY['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'], 3, true, 'active'),
-- Electronics > Mobile Accessories > iPhone Cases > iPhone 15
('00000000-0000-0000-0000-000000000000', 'iPhone 15 Pro Custom Case', 'Premium leather case custom designed for iPhone 15 Pro', 79.99, 'USD', 'product', 'electronics.mobile-accessories.iphone-cases.iphone-15', ARRAY['https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400'], 10, true, 'active'),
-- Beauty & Wellness > Skincare
('00000000-0000-0000-0000-000000000000', 'Natural Face Serum', 'Handmade natural face serum with organic ingredients', 39.99, 'USD', 'product', 'beauty-wellness.skincare', ARRAY['https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400'], 15, true, 'active');