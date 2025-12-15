-- Insert categories if not exist
INSERT INTO categories (name, slug, description, sort_order) VALUES
('Art & Crafts', 'art_crafts', 'Handmade art, paintings, sculptures, and craft supplies', 1),
('Jewelry & Accessories', 'jewelry_accessories', 'Handmade jewelry, watches, bags, and fashion accessories', 2),
('Clothing & Shoes', 'clothing_shoes', 'Custom clothing, handmade garments, and footwear', 3),
('Home & Living', 'home_living', 'Home decor, furniture, textiles, and living essentials', 4),
('Electronics & Gadgets', 'electronics_gadgets', 'Custom electronics, gadgets, and tech accessories', 5),
('Tools & Hardware', 'tools_hardware', 'Professional tools, hardware, and equipment', 6),
('Sports & Outdoors', 'sports_outdoors', 'Sports equipment, outdoor gear, and recreational products', 7),
('Beauty & Personal Care', 'beauty_personal_care', 'Natural beauty products, skincare, and personal care items', 8),
('Books & Media', 'books_media', 'Books, prints, digital media, and educational materials', 9),
('Toys & Games', 'toys_games', 'Handmade toys, games, and children''s products', 10),
('Automotive', 'automotive', 'Auto parts, accessories, and customization', 11),
('Pet Supplies', 'pet_supplies', 'Pet products, accessories, and handmade pet items', 12),
('Garden & Outdoor', 'garden_outdoor', 'Garden tools, outdoor decor, and landscaping products', 13),
('Food & Beverages', 'food_beverages', 'Artisanal foods, beverages, and culinary products', 14),
('Services & Digital', 'services_digital', 'Professional services, digital products, and consulting', 15)
ON CONFLICT (slug) DO NOTHING;