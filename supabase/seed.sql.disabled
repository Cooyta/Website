-- Manual seed data for Bor marketplace
-- Insert sample data directly using SQL

-- Insert sample users
INSERT INTO profiles (id, username, display_name, bio, location, user_type, role, seller_verified, seller_rating, seller_level, email_verified) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'johndoe', 'John Doe', 'Handmade crafts enthusiast', 'New York, USA', 'seller', 'seller', true, 4.5, 3, true),
('550e8400-e29b-41d4-a716-446655440001', 'janesmith', 'Jane Smith', 'Professional jewelry maker', 'Los Angeles, USA', 'seller', 'seller', true, 4.8, 4, true),
('550e8400-e29b-41d4-a716-446655440002', 'bobwilson', 'Bob Wilson', 'Artisan furniture maker', 'Chicago, USA', 'seller', 'seller', false, 4.2, 2, true),
('550e8400-e29b-41d4-a716-446655440003', 'alicemiller', 'Alice Miller', 'Buyer and collector', 'Miami, USA', 'buyer', 'user', false, 0, 1, true),
('550e8400-e29b-41d4-a716-446655440004', 'charliebrown', 'Charlie Brown', 'Tech gadget enthusiast', 'Seattle, USA', 'buyer', 'user', false, 0, 1, true);

-- Insert sample products
INSERT INTO products (seller_id, title, description, price, currency, category_path, stock_quantity, is_available, type, condition, material, status) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'Handmade Wooden Bowl', 'Beautiful handcrafted wooden bowl made from sustainable oak wood. Perfect for serving or decoration.', 45.99, 'USD', 'home_living.kitchen.bowls.wooden_bowls', 10, true, 'physical', 'handmade', 'Wood', 'active'),
('550e8400-e29b-41d4-a716-446655440000', 'Ceramic Coffee Mug', 'Hand-painted ceramic mug with unique designs. Microwave and dishwasher safe.', 18.50, 'USD', 'home_living.kitchen.mugs.ceramic_mugs', 25, true, 'physical', 'handmade', 'Ceramic', 'active'),
('550e8400-e29b-41d4-a716-446655440001', 'Silver Necklace', 'Elegant sterling silver necklace with natural stone pendant. Adjustable chain length.', 89.99, 'USD', 'jewelry_accessories.necklaces.silver_jewelry.sterling_silver', 5, true, 'physical', 'new', 'Silver', 'active'),
('550e8400-e29b-41d4-a716-446655440001', 'Beaded Bracelet Set', 'Set of three hand-beaded bracelets with semi-precious stones. One size fits most.', 32.00, 'USD', 'jewelry_accessories.bracelets.beaded_jewelry.gemstone_bracelets', 15, true, 'physical', 'handmade', 'Mixed', 'active'),
('550e8400-e29b-41d4-a716-446655440002', 'Rustic Dining Table', 'Solid wood dining table with natural finish. Seats 6 comfortably. Made to order.', 899.99, 'USD', 'home_living.furniture.tables.dining_tables', 1, true, 'physical', 'new', 'Wood', 'active'),
('550e8400-e29b-41d4-a716-446655440002', 'Custom Bookshelf', 'Bespoke bookshelf with adjustable shelves. Available in various wood types and finishes.', 349.99, 'USD', 'home_living.furniture.bookshelves.custom_bookshelves', 2, true, 'physical', 'new', 'Wood', 'active'),
('550e8400-e29b-41d4-a716-446655440000', 'Acrylic Painting - Sunset', 'Original acrylic painting depicting a beautiful sunset over mountains. Framed and ready to hang.', 125.00, 'USD', 'art_crafts.painting_drawing.acrylic_paints.original_paintings', 1, true, 'physical', 'new', 'Canvas', 'active'),
('550e8400-e29b-41d4-a716-446655440001', 'Gemstone Earrings', 'Handmade earrings featuring natural amethyst stones set in sterling silver.', 67.50, 'USD', 'jewelry_accessories.earrings.gemstone_jewelry.amethyst_earrings', 8, true, 'physical', 'handmade', 'Silver', 'active');

-- Insert sample posts
INSERT INTO posts (user_id, content, images, type, visibility) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'Just finished this beautiful wooden bowl! The grain patterns came out amazing. #handmade #woodworking', ARRAY['https://example.com/bowl1.jpg'], 'post', 'public'),
('550e8400-e29b-41d4-a716-446655440001', 'New jewelry collection now available in my shop! Each piece is handcrafted with care. #jewelry #handmade', ARRAY['https://example.com/jewelry1.jpg', 'https://example.com/jewelry2.jpg'], 'promotion', 'public'),
('550e8400-e29b-41d4-a716-446655440002', 'Working on a custom dining table commission. The client requested walnut wood with a natural finish.', ARRAY['https://example.com/table1.jpg'], 'post', 'followers'),
('550e8400-e29b-41d4-a716-446655440003', 'Just received my order from @johndoe - the ceramic mug is absolutely gorgeous! Highly recommend!', ARRAY['https://example.com/review1.jpg'], 'review', 'public');

-- Insert sample reviews
INSERT INTO reviews (user_id, product_id, rating, title, content, verified_purchase) VALUES
('550e8400-e29b-41d4-a716-446655440003', (SELECT id FROM products WHERE title = 'Handmade Wooden Bowl' LIMIT 1), 5, 'Absolutely stunning!', 'This bowl exceeded my expectations. The craftsmanship is incredible and it looks even better in person.', true),
('550e8400-e29b-41d4-a716-446655440004', (SELECT id FROM products WHERE title = 'Silver Necklace' LIMIT 1), 5, 'Beautiful necklace', 'The necklace is exquisite. The stone is genuine and the silver work is flawless. Fast shipping too!', true),
('550e8400-e29b-41d4-a716-446655440003', (SELECT id FROM products WHERE title = 'Ceramic Coffee Mug' LIMIT 1), 4, 'Great quality', 'Love the design and the mug feels substantial. Only minor issue is it''s a bit larger than expected.', true);

-- Insert sample follows
INSERT INTO follows (follower_id, following_id) VALUES
('550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440000'),
('550e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440001'),
('550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440002');

-- Insert sample user interactions
INSERT INTO user_interactions (user_id, content_type, content_id, interaction_type, weight) VALUES
('550e8400-e29b-41d4-a716-446655440003', 'product', (SELECT id FROM products WHERE title = 'Handmade Wooden Bowl' LIMIT 1), 'view', 1),
('550e8400-e29b-41d4-a716-446655440003', 'product', (SELECT id FROM products WHERE title = 'Handmade Wooden Bowl' LIMIT 1), 'purchase', 5),
('550e8400-e29b-41d4-a716-446655440004', 'product', (SELECT id FROM products WHERE title = 'Silver Necklace' LIMIT 1), 'view', 1),
('550e8400-e29b-41d4-a716-446655440004', 'product', (SELECT id FROM products WHERE title = 'Silver Necklace' LIMIT 1), 'like', 3);

-- Insert sample notifications
INSERT INTO notifications (user_id, type, title, description, priority) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'system', 'Welcome to Bor!', 'Thank you for joining our marketplace. Start by creating your first product listing.', 'normal'),
('550e8400-e29b-41d4-a716-446655440001', 'system', 'Seller verification approved', 'Congratulations! Your seller account has been verified.', 'high'),
('550e8400-e29b-41d4-a716-446655440003', 'like', 'Someone liked your review', 'A user liked your review of the Handmade Wooden Bowl.', 'low');

-- Insert comprehensive category hierarchy
-- Level 2: Subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order) VALUES
-- Art & Crafts subcategories
('Painting & Drawing', 'painting_drawing', 'Paintings, drawings, and art supplies', (SELECT id FROM categories WHERE slug = 'art_crafts'), 1),
('Sculpture & Ceramics', 'sculpture_ceramics', 'Sculptures, pottery, and ceramic art', (SELECT id FROM categories WHERE slug = 'art_crafts'), 2),
('Crafts & DIY', 'crafts_diy', 'Craft supplies, DIY kits, and handmade items', (SELECT id FROM categories WHERE slug = 'art_crafts'), 3),
('Prints & Posters', 'prints_posters', 'Art prints, posters, and reproductions', (SELECT id FROM categories WHERE slug = 'art_crafts'), 4),

-- Jewelry & Accessories subcategories
('Necklaces', 'necklaces', 'Necklaces, pendants, and chains', (SELECT id FROM categories WHERE slug = 'jewelry_accessories'), 1),
('Bracelets', 'bracelets', 'Bracelets, bangles, and cuffs', (SELECT id FROM categories WHERE slug = 'jewelry_accessories'), 2),
('Earrings', 'earrings', 'Earrings and ear accessories', (SELECT id FROM categories WHERE slug = 'jewelry_accessories'), 3),
('Rings', 'rings', 'Rings and finger jewelry', (SELECT id FROM categories WHERE slug = 'jewelry_accessories'), 4),
('Watches', 'watches', 'Watches and timepieces', (SELECT id FROM categories WHERE slug = 'jewelry_accessories'), 5),
('Bags & Purses', 'bags_purses', 'Handbags, purses, and accessories', (SELECT id FROM categories WHERE slug = 'jewelry_accessories'), 6),

-- Clothing & Shoes subcategories
('Tops & Shirts', 'tops_shirts', 'T-shirts, blouses, and tops', (SELECT id FROM categories WHERE slug = 'clothing_shoes'), 1),
('Dresses', 'dresses', 'Dresses and gowns', (SELECT id FROM categories WHERE slug = 'clothing_shoes'), 2),
('Pants & Jeans', 'pants_jeans', 'Pants, jeans, and trousers', (SELECT id FROM categories WHERE slug = 'clothing_shoes'), 3),
('Outerwear', 'outerwear', 'Jackets, coats, and outerwear', (SELECT id FROM categories WHERE slug = 'clothing_shoes'), 4),
('Shoes', 'shoes', 'Footwear and shoes', (SELECT id FROM categories WHERE slug = 'clothing_shoes'), 5),
('Accessories', 'clothing_accessories', 'Belts, hats, and clothing accessories', (SELECT id FROM categories WHERE slug = 'clothing_shoes'), 6),

-- Home & Living subcategories
('Furniture', 'furniture', 'Tables, chairs, and home furniture', (SELECT id FROM categories WHERE slug = 'home_living'), 1),
('Kitchen', 'kitchen', 'Kitchenware and dining items', (SELECT id FROM categories WHERE slug = 'home_living'), 2),
('Bedding', 'bedding', 'Bedding, pillows, and linens', (SELECT id FROM categories WHERE slug = 'home_living'), 3),
('Bath', 'bath', 'Bathroom items and accessories', (SELECT id FROM categories WHERE slug = 'home_living'), 4),
('Decor', 'decor', 'Home decor and accents', (SELECT id FROM categories WHERE slug = 'home_living'), 5),
('Textiles', 'textiles', 'Fabrics, curtains, and textiles', (SELECT id FROM categories WHERE slug = 'home_living'), 6),

-- Electronics & Gadgets subcategories
('Audio', 'audio', 'Speakers, headphones, and audio equipment', (SELECT id FROM categories WHERE slug = 'electronics_gadgets'), 1),
('Computer Accessories', 'computer_accessories', 'Computer peripherals and accessories', (SELECT id FROM categories WHERE slug = 'electronics_gadgets'), 2),
('Mobile Accessories', 'mobile_accessories', 'Phone cases, chargers, and mobile gear', (SELECT id FROM categories WHERE slug = 'electronics_gadgets'), 3),
('Wearables', 'wearables', 'Smartwatches and wearable tech', (SELECT id FROM categories WHERE slug = 'electronics_gadgets'), 4),
('Gaming', 'gaming', 'Gaming accessories and peripherals', (SELECT id FROM categories WHERE slug = 'electronics_gadgets'), 5),

-- Tools & Hardware subcategories
('Hand Tools', 'hand_tools', 'Manual tools and hand-operated equipment', (SELECT id FROM categories WHERE slug = 'tools_hardware'), 1),
('Power Tools', 'power_tools', 'Electric and battery-powered tools', (SELECT id FROM categories WHERE slug = 'tools_hardware'), 2),
('Hardware', 'hardware', 'Nails, screws, and building materials', (SELECT id FROM categories WHERE slug = 'tools_hardware'), 3),
('Safety Equipment', 'safety_equipment', 'Safety gear and protective equipment', (SELECT id FROM categories WHERE slug = 'tools_hardware'), 4),

-- Sports & Outdoors subcategories
('Fitness', 'fitness', 'Exercise equipment and fitness gear', (SELECT id FROM categories WHERE slug = 'sports_outdoors'), 1),
('Outdoor Recreation', 'outdoor_recreation', 'Camping, hiking, and outdoor activities', (SELECT id FROM categories WHERE slug = 'sports_outdoors'), 2),
('Water Sports', 'water_sports', 'Swimming, boating, and water activities', (SELECT id FROM categories WHERE slug = 'sports_outdoors'), 3),
('Team Sports', 'team_sports', 'Equipment for team sports', (SELECT id FROM categories WHERE slug = 'sports_outdoors'), 4),

-- Beauty & Personal Care subcategories
('Skincare', 'skincare', 'Creams, lotions, and skincare products', (SELECT id FROM categories WHERE slug = 'beauty_personal_care'), 1),
('Hair Care', 'hair_care', 'Shampoos, conditioners, and hair products', (SELECT id FROM categories WHERE slug = 'beauty_personal_care'), 2),
('Makeup', 'makeup', 'Cosmetics and makeup products', (SELECT id FROM categories WHERE slug = 'beauty_personal_care'), 3),
('Fragrance', 'fragrance', 'Perfumes and colognes', (SELECT id FROM categories WHERE slug = 'beauty_personal_care'), 4),

-- Books & Media subcategories
('Books', 'books', 'Physical books and publications', (SELECT id FROM categories WHERE slug = 'books_media'), 1),
('Digital Media', 'digital_media', 'Digital downloads and media', (SELECT id FROM categories WHERE slug = 'books_media'), 2),
('Art Prints', 'art_prints', 'Art prints and visual media', (SELECT id FROM categories WHERE slug = 'books_media'), 3),

-- Toys & Games subcategories
('Educational Toys', 'educational_toys', 'Learning toys and educational games', (SELECT id FROM categories WHERE slug = 'toys_games'), 1),
('Action Figures', 'action_figures', 'Action figures and character toys', (SELECT id FROM categories WHERE slug = 'toys_games'), 2),
('Board Games', 'board_games', 'Board games and puzzles', (SELECT id FROM categories WHERE slug = 'toys_games'), 3),
('Building Sets', 'building_sets', 'Building blocks and construction toys', (SELECT id FROM categories WHERE slug = 'toys_games'), 4),

-- Automotive subcategories
('Parts', 'parts', 'Auto parts and components', (SELECT id FROM categories WHERE slug = 'automotive'), 1),
('Accessories', 'automotive_accessories', 'Car accessories and customization', (SELECT id FROM categories WHERE slug = 'automotive'), 2),
('Tools', 'automotive_tools', 'Automotive tools and equipment', (SELECT id FROM categories WHERE slug = 'automotive'), 3),

-- Pet Supplies subcategories
('Dog Supplies', 'dog_supplies', 'Products for dogs', (SELECT id FROM categories WHERE slug = 'pet_supplies'), 1),
('Cat Supplies', 'cat_supplies', 'Products for cats', (SELECT id FROM categories WHERE slug = 'pet_supplies'), 2),
('Bird Supplies', 'bird_supplies', 'Products for birds', (SELECT id FROM categories WHERE slug = 'pet_supplies'), 3),
('Other Pets', 'other_pets', 'Supplies for other pets', (SELECT id FROM categories WHERE slug = 'pet_supplies'), 4),

-- Garden & Outdoor subcategories
('Gardening Tools', 'gardening_tools', 'Tools for gardening and landscaping', (SELECT id FROM categories WHERE slug = 'garden_outdoor'), 1),
('Plants', 'plants', 'Plants, seeds, and gardening supplies', (SELECT id FROM categories WHERE slug = 'garden_outdoor'), 2),
('Outdoor Decor', 'outdoor_decor', 'Outdoor furniture and decor', (SELECT id FROM categories WHERE slug = 'garden_outdoor'), 3),

-- Food & Beverages subcategories
('Baked Goods', 'baked_goods', 'Breads, cakes, and baked items', (SELECT id FROM categories WHERE slug = 'food_beverages'), 1),
('Beverages', 'beverages', 'Drinks and beverages', (SELECT id FROM categories WHERE slug = 'food_beverages'), 2),
('Spices & Seasonings', 'spices_seasonings', 'Herbs, spices, and seasonings', (SELECT id FROM categories WHERE slug = 'food_beverages'), 3),
('Sweets', 'sweets', 'Candies, chocolates, and desserts', (SELECT id FROM categories WHERE slug = 'food_beverages'), 4),

-- Services & Digital subcategories
('Design Services', 'design_services', 'Graphic design and creative services', (SELECT id FROM categories WHERE slug = 'services_digital'), 1),
('Digital Products', 'digital_products', 'Digital downloads and templates', (SELECT id FROM categories WHERE slug = 'services_digital'), 2),
('Consulting', 'consulting', 'Professional consulting services', (SELECT id FROM categories WHERE slug = 'services_digital'), 3);

-- Level 3: Segments
INSERT INTO categories (name, slug, description, parent_id, sort_order) VALUES
-- Art & Crafts -> Painting & Drawing segments
('Acrylic Paints', 'acrylic_paints', 'Acrylic paintings and supplies', (SELECT id FROM categories WHERE slug = 'painting_drawing'), 1),
('Oil Paints', 'oil_paints', 'Oil paintings and supplies', (SELECT id FROM categories WHERE slug = 'painting_drawing'), 2),
('Watercolors', 'watercolors', 'Watercolor paintings and supplies', (SELECT id FROM categories WHERE slug = 'painting_drawing'), 3),
('Drawings', 'drawings', 'Pencil, ink, and other drawings', (SELECT id FROM categories WHERE slug = 'painting_drawing'), 4),

-- Jewelry & Accessories -> Necklaces segments
('Silver Jewelry', 'silver_jewelry', 'Silver necklaces and pendants', (SELECT id FROM categories WHERE slug = 'necklaces'), 1),
('Gold Jewelry', 'gold_jewelry', 'Gold necklaces and pendants', (SELECT id FROM categories WHERE slug = 'necklaces'), 2),
('Gemstone Jewelry', 'gemstone_jewelry', 'Gemstone and crystal necklaces', (SELECT id FROM categories WHERE slug = 'necklaces'), 3),
('Beaded Jewelry', 'beaded_jewelry', 'Beaded and strung necklaces', (SELECT id FROM categories WHERE slug = 'necklaces'), 4),

-- Jewelry & Accessories -> Bracelets segments
('Beaded Jewelry', 'beaded_jewelry_bracelets', 'Beaded bracelets and cuffs', (SELECT id FROM categories WHERE slug = 'bracelets'), 1),
('Metal Bracelets', 'metal_bracelets', 'Metal and chain bracelets', (SELECT id FROM categories WHERE slug = 'bracelets'), 2),
('Leather Bracelets', 'leather_bracelets', 'Leather and cord bracelets', (SELECT id FROM categories WHERE slug = 'bracelets'), 3),

-- Jewelry & Accessories -> Earrings segments
('Gemstone Jewelry', 'gemstone_jewelry_earrings', 'Gemstone and crystal earrings', (SELECT id FROM categories WHERE slug = 'earrings'), 1),
('Silver Earrings', 'silver_earrings', 'Silver earrings and studs', (SELECT id FROM categories WHERE slug = 'earrings'), 2),
('Gold Earrings', 'gold_earrings', 'Gold earrings and studs', (SELECT id FROM categories WHERE slug = 'earrings'), 3),

-- Home & Living -> Kitchen segments
('Bowls', 'bowls', 'Serving bowls and dishware', (SELECT id FROM categories WHERE slug = 'kitchen'), 1),
('Mugs', 'mugs', 'Coffee mugs and drinkware', (SELECT id FROM categories WHERE slug = 'kitchen'), 2),
('Plates', 'plates', 'Dinner plates and dishware', (SELECT id FROM categories WHERE slug = 'kitchen'), 3),
('Utensils', 'utensils', 'Kitchen utensils and tools', (SELECT id FROM categories WHERE slug = 'kitchen'), 4),

-- Home & Living -> Furniture segments
('Tables', 'tables', 'Dining and side tables', (SELECT id FROM categories WHERE slug = 'furniture'), 1),
('Chairs', 'chairs', 'Seating and chairs', (SELECT id FROM categories WHERE slug = 'furniture'), 2),
('Bookshelves', 'bookshelves', 'Bookshelves and storage', (SELECT id FROM categories WHERE slug = 'furniture'), 3),
('Cabinets', 'cabinets', 'Storage cabinets and hutches', (SELECT id FROM categories WHERE slug = 'furniture'), 4);

-- Level 4: Subsegments
INSERT INTO categories (name, slug, description, parent_id, sort_order) VALUES
-- Art & Crafts -> Painting & Drawing -> Acrylic Paints subsegments
('Original Paintings', 'original_paintings', 'Original acrylic paintings', (SELECT id FROM categories WHERE slug = 'acrylic_paints'), 1),
('Paint Supplies', 'paint_supplies', 'Acrylic paint supplies and materials', (SELECT id FROM categories WHERE slug = 'acrylic_paints'), 2),

-- Jewelry & Accessories -> Necklaces -> Silver Jewelry subsegments
('Sterling Silver', 'sterling_silver', 'Sterling silver necklaces', (SELECT id FROM categories WHERE slug = 'silver_jewelry'), 1),
('Silver Plated', 'silver_plated', 'Silver plated necklaces', (SELECT id FROM categories WHERE slug = 'silver_jewelry'), 2),

-- Jewelry & Accessories -> Bracelets -> Beaded Jewelry subsegments
('Gemstone Bracelets', 'gemstone_bracelets', 'Gemstone beaded bracelets', (SELECT id FROM categories WHERE slug = 'beaded_jewelry_bracelets'), 1),
('Wood Bead Bracelets', 'wood_bead_bracelets', 'Wood beaded bracelets', (SELECT id FROM categories WHERE slug = 'beaded_jewelry_bracelets'), 2),

-- Jewelry & Accessories -> Earrings -> Gemstone Jewelry subsegments
('Amethyst Earrings', 'amethyst_earrings', 'Amethyst gemstone earrings', (SELECT id FROM categories WHERE slug = 'gemstone_jewelry_earrings'), 1),
('Quartz Earrings', 'quartz_earrings', 'Quartz crystal earrings', (SELECT id FROM categories WHERE slug = 'gemstone_jewelry_earrings'), 2),

-- Home & Living -> Kitchen -> Bowls subsegments
('Wooden Bowls', 'wooden_bowls', 'Handcrafted wooden bowls', (SELECT id FROM categories WHERE slug = 'bowls'), 1),
('Ceramic Bowls', 'ceramic_bowls', 'Ceramic and pottery bowls', (SELECT id FROM categories WHERE slug = 'bowls'), 2),

-- Home & Living -> Kitchen -> Mugs subsegments
('Ceramic Mugs', 'ceramic_mugs', 'Ceramic coffee mugs', (SELECT id FROM categories WHERE slug = 'mugs'), 1),
('Glass Mugs', 'glass_mugs', 'Glass drinkware', (SELECT id FROM categories WHERE slug = 'mugs'), 2),

-- Home & Living -> Furniture -> Tables subsegments
('Dining Tables', 'dining_tables', 'Dining room tables', (SELECT id FROM categories WHERE slug = 'tables'), 1),
('Side Tables', 'side_tables', 'End tables and side tables', (SELECT id FROM categories WHERE slug = 'tables'), 2),

-- Home & Living -> Furniture -> Bookshelves subsegments
('Custom Bookshelves', 'custom_bookshelves', 'Custom built bookshelves', (SELECT id FROM categories WHERE slug = 'bookshelves'), 1),
('Standard Bookshelves', 'standard_bookshelves', 'Pre-made bookshelves', (SELECT id FROM categories WHERE slug = 'bookshelves'), 2);

-- Update trending scores
INSERT INTO trending_scores (content_type, content_id, score, views_count, likes_count, purchases_count) VALUES
('product', (SELECT id FROM products WHERE title = 'Handmade Wooden Bowl' LIMIT 1), 8.5, 25, 12, 3),
('product', (SELECT id FROM products WHERE title = 'Silver Necklace' LIMIT 1), 7.2, 18, 8, 2),
('product', (SELECT id FROM products WHERE title = 'Ceramic Coffee Mug' LIMIT 1), 6.8, 15, 6, 4);