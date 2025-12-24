-- Enterprise Category Seed Data
-- Full 4-level taxonomy based on top 10 e-commerce sites

-- ============================================================================
-- LEVEL 1: MAIN CATEGORIES
-- ============================================================================

-- 1. Electronics
INSERT INTO categories (name, slug, level, path, icon, sort_order, seo_title, seo_description) VALUES
('Electronics', 'electronics', 1, 'electronics', '🔌', 1, 'Electronics - Shop Phones, Computers, TVs & More', 'Browse our wide selection of electronics including smartphones, laptops, TVs, cameras, and gaming gear.');

-- 2. Fashion
INSERT INTO categories (name, slug, level, path, icon, sort_order, seo_title, seo_description) VALUES
('Fashion', 'fashion', 1, 'fashion', '👕', 2, 'Fashion - Clothing, Shoes & Accessories', 'Discover the latest fashion trends for men, women, and kids. Shop clothing, shoes, and accessories.');

-- 3. Home & Living
INSERT INTO categories (name, slug, level, path, icon, sort_order, seo_title, seo_description) VALUES
('Home & Living', 'home-living', 1, 'home_living', '🏠', 3, 'Home & Living - Furniture, Decor & Kitchen', 'Transform your space with furniture, home decor, kitchen essentials, and smart home devices.');

-- 4. Beauty & Health
INSERT INTO categories (name, slug, level, path, icon, sort_order, seo_title, seo_description) VALUES
('Beauty & Health', 'beauty-health', 1, 'beauty_health', '💄', 4, 'Beauty & Health - Skincare, Makeup & Wellness', 'Shop beauty products, skincare, makeup, fragrances, and health supplements.');

-- 5. Kids & Baby
INSERT INTO categories (name, slug, level, path, icon, sort_order, seo_title, seo_description) VALUES
('Kids & Baby', 'kids-baby', 1, 'kids_baby', '🧸', 5, 'Kids & Baby - Toys, Clothing & Baby Care', 'Everything for kids and babies - toys, clothing, baby gear, and nursery essentials.');

-- 6. Sports & Outdoors
INSERT INTO categories (name, slug, level, path, icon, sort_order, seo_title, seo_description) VALUES
('Sports & Outdoors', 'sports-outdoors', 1, 'sports_outdoors', '🏋️', 6, 'Sports & Outdoors - Fitness, Camping & Gear', 'Get active with sports equipment, outdoor gear, fitness accessories, and athletic wear.');

-- 7. Automotive
INSERT INTO categories (name, slug, level, path, icon, sort_order, seo_title, seo_description) VALUES
('Automotive', 'automotive', 1, 'automotive', '🚘', 7, 'Automotive - Car Parts, Accessories & Tools', 'Shop automotive parts, car accessories, motorcycle gear, and maintenance tools.');

-- 8. Pet Supplies
INSERT INTO categories (name, slug, level, path, icon, sort_order, seo_title, seo_description) VALUES
('Pet Supplies', 'pet-supplies', 1, 'pet_supplies', '🐶', 8, 'Pet Supplies - Food, Toys & Pet Care', 'Everything for your pets - food, toys, accessories, and health products.');

-- 9. Tools & DIY
INSERT INTO categories (name, slug, level, path, icon, sort_order, seo_title, seo_description) VALUES
('Tools & DIY', 'tools-diy', 1, 'tools_diy', '🛠️', 9, 'Tools & DIY - Power Tools, Hand Tools & Supplies', 'Shop professional and DIY tools, hardware, and home improvement supplies.');

-- 10. Hobbies & Crafts
INSERT INTO categories (name, slug, level, path, icon, sort_order, seo_title, seo_description) VALUES
('Hobbies & Crafts', 'hobbies-crafts', 1, 'hobbies_crafts', '🎨', 10, 'Hobbies & Crafts - Art Supplies & Creative Tools', 'Explore art supplies, craft materials, model kits, and creative hobby items.');

-- 11. Digital Goods
INSERT INTO categories (name, slug, level, path, icon, sort_order, seo_title, seo_description) VALUES
('Digital Goods', 'digital-goods', 1, 'digital_goods', '💾', 11, 'Digital Goods - Software, Games & E-books', 'Download software, game keys, e-books, and digital licenses instantly.');

-- 12. Jewelry & Watches
INSERT INTO categories (name, slug, level, path, icon, sort_order, seo_title, seo_description) VALUES
('Jewelry & Watches', 'jewelry-watches', 1, 'jewelry_watches', '💎', 12, 'Jewelry & Watches - Fine Jewelry & Timepieces', 'Discover beautiful jewelry, luxury watches, and fashion accessories.');

-- ============================================================================
-- LEVEL 2: SUBCATEGORIES (Electronics)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Phones & Accessories', 'phones-accessories', 2, (SELECT id FROM categories WHERE slug = 'electronics'), 'electronics.phones_accessories', '📱', 1),
('Computers & Office', 'computers-office', 2, (SELECT id FROM categories WHERE slug = 'electronics'), 'electronics.computers_office', '💻', 2),
('Audio', 'audio', 2, (SELECT id FROM categories WHERE slug = 'electronics'), 'electronics.audio', '🎧', 3),
('TV & Home Theater', 'tv-home-theater', 2, (SELECT id FROM categories WHERE slug = 'electronics'), 'electronics.tv_home_theater', '📺', 4),
('Cameras & Photography', 'cameras-photography', 2, (SELECT id FROM categories WHERE slug = 'electronics'), 'electronics.cameras_photography', '📷', 5),
('Gaming', 'gaming', 2, (SELECT id FROM categories WHERE slug = 'electronics'), 'electronics.gaming', '🎮', 6),
('Wearables', 'wearables', 2, (SELECT id FROM categories WHERE slug = 'electronics'), 'electronics.wearables', '⌚', 7),
('Smart Home', 'smart-home', 2, (SELECT id FROM categories WHERE slug = 'electronics'), 'electronics.smart_home', '🏡', 8);

-- ============================================================================
-- LEVEL 3: SEGMENTS (Electronics > Phones & Accessories)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Smartphones', 'smartphones', 3, (SELECT id FROM categories WHERE slug = 'phones-accessories'), 'electronics.phones_accessories.smartphones', '📱', 1),
('Tablets', 'tablets', 3, (SELECT id FROM categories WHERE slug = 'phones-accessories'), 'electronics.phones_accessories.tablets', '📲', 2),
('Power Banks', 'power-banks', 3, (SELECT id FROM categories WHERE slug = 'phones-accessories'), 'electronics.phones_accessories.power_banks', '🔋', 3),
('Chargers & Cables', 'chargers-cables', 3, (SELECT id FROM categories WHERE slug = 'phones-accessories'), 'electronics.phones_accessories.chargers_cables', '🔌', 4),
('Phone Cases', 'phone-cases', 3, (SELECT id FROM categories WHERE slug = 'phones-accessories'), 'electronics.phones_accessories.phone_cases', '📱', 5),
('Screen Protectors', 'screen-protectors', 3, (SELECT id FROM categories WHERE slug = 'phones-accessories'), 'electronics.phones_accessories.screen_protectors', '🛡️', 6),
('Memory Cards', 'memory-cards', 3, (SELECT id FROM categories WHERE slug = 'phones-accessories'), 'electronics.phones_accessories.memory_cards', '💾', 7);

-- ============================================================================
-- LEVEL 4: SUB-SEGMENTS (Electronics > Phones > Smartphones)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Android Phones', 'android-phones', 4, (SELECT id FROM categories WHERE slug = 'smartphones'), 'electronics.phones_accessories.smartphones.android', '🤖', 1),
('iPhones', 'iphones', 4, (SELECT id FROM categories WHERE slug = 'smartphones'), 'electronics.phones_accessories.smartphones.iphone', '🍎', 2),
('Refurbished Phones', 'refurbished-phones', 4, (SELECT id FROM categories WHERE slug = 'smartphones'), 'electronics.phones_accessories.smartphones.refurbished', '♻️', 3),
('Budget Phones', 'budget-phones', 4, (SELECT id FROM categories WHERE slug = 'smartphones'), 'electronics.phones_accessories.smartphones.budget', '💰', 4),
('Flagship Phones', 'flagship-phones', 4, (SELECT id FROM categories WHERE slug = 'smartphones'), 'electronics.phones_accessories.smartphones.flagship', '⭐', 5);

-- ============================================================================
-- LEVEL 3: SEGMENTS (Electronics > Computers & Office)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Laptops', 'laptops', 3, (SELECT id FROM categories WHERE slug = 'computers-office'), 'electronics.computers_office.laptops', '💻', 1),
('Desktops', 'desktops', 3, (SELECT id FROM categories WHERE slug = 'computers-office'), 'electronics.computers_office.desktops', '🖥️', 2),
('Monitors', 'monitors', 3, (SELECT id FROM categories WHERE slug = 'computers-office'), 'electronics.computers_office.monitors', '🖵', 3),
('PC Components', 'pc-components', 3, (SELECT id FROM categories WHERE slug = 'computers-office'), 'electronics.computers_office.pc_components', '🔧', 4),
('Keyboards & Mice', 'keyboards-mice', 3, (SELECT id FROM categories WHERE slug = 'computers-office'), 'electronics.computers_office.keyboards_mice', '⌨️', 5),
('Networking', 'networking', 3, (SELECT id FROM categories WHERE slug = 'computers-office'), 'electronics.computers_office.networking', '📡', 6),
('Printers & Scanners', 'printers-scanners', 3, (SELECT id FROM categories WHERE slug = 'computers-office'), 'electronics.computers_office.printers_scanners', '🖨️', 7),
('Office Supplies', 'office-supplies', 3, (SELECT id FROM categories WHERE slug = 'computers-office'), 'electronics.computers_office.office_supplies', '📎', 8);

-- LEVEL 4: Laptops sub-segments
INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Gaming Laptops', 'gaming-laptops', 4, (SELECT id FROM categories WHERE slug = 'laptops'), 'electronics.computers_office.laptops.gaming', '🎮', 1),
('Business Laptops', 'business-laptops', 4, (SELECT id FROM categories WHERE slug = 'laptops'), 'electronics.computers_office.laptops.business', '💼', 2),
('Student Laptops', 'student-laptops', 4, (SELECT id FROM categories WHERE slug = 'laptops'), 'electronics.computers_office.laptops.student', '🎓', 3),
('2-in-1 Laptops', '2in1-laptops', 4, (SELECT id FROM categories WHERE slug = 'laptops'), 'electronics.computers_office.laptops.2in1', '🔄', 4),
('MacBooks', 'macbooks', 4, (SELECT id FROM categories WHERE slug = 'laptops'), 'electronics.computers_office.laptops.macbook', '🍎', 5),
('Chromebooks', 'chromebooks', 4, (SELECT id FROM categories WHERE slug = 'laptops'), 'electronics.computers_office.laptops.chromebook', '📖', 6);

-- LEVEL 4: PC Components sub-segments
INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Graphics Cards', 'graphics-cards', 4, (SELECT id FROM categories WHERE slug = 'pc-components'), 'electronics.computers_office.pc_components.gpu', '🎨', 1),
('Processors (CPU)', 'processors', 4, (SELECT id FROM categories WHERE slug = 'pc-components'), 'electronics.computers_office.pc_components.cpu', '⚡', 2),
('RAM Memory', 'ram-memory', 4, (SELECT id FROM categories WHERE slug = 'pc-components'), 'electronics.computers_office.pc_components.ram', '📊', 3),
('SSD & Storage', 'ssd-storage', 4, (SELECT id FROM categories WHERE slug = 'pc-components'), 'electronics.computers_office.pc_components.storage', '💾', 4),
('Motherboards', 'motherboards', 4, (SELECT id FROM categories WHERE slug = 'pc-components'), 'electronics.computers_office.pc_components.motherboard', '🔲', 5),
('Power Supplies', 'power-supplies', 4, (SELECT id FROM categories WHERE slug = 'pc-components'), 'electronics.computers_office.pc_components.psu', '🔌', 6),
('PC Cases', 'pc-cases', 4, (SELECT id FROM categories WHERE slug = 'pc-components'), 'electronics.computers_office.pc_components.case', '📦', 7),
('Cooling', 'cooling', 4, (SELECT id FROM categories WHERE slug = 'pc-components'), 'electronics.computers_office.pc_components.cooling', '❄️', 8);

-- ============================================================================
-- LEVEL 3: SEGMENTS (Electronics > Audio)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Headphones', 'headphones', 3, (SELECT id FROM categories WHERE slug = 'audio'), 'electronics.audio.headphones', '🎧', 1),
('Earbuds', 'earbuds', 3, (SELECT id FROM categories WHERE slug = 'audio'), 'electronics.audio.earbuds', '🎵', 2),
('Bluetooth Speakers', 'bluetooth-speakers', 3, (SELECT id FROM categories WHERE slug = 'audio'), 'electronics.audio.bluetooth_speakers', '🔊', 3),
('Home Audio Systems', 'home-audio-systems', 3, (SELECT id FROM categories WHERE slug = 'audio'), 'electronics.audio.home_audio', '🎶', 4),
('Microphones', 'microphones', 3, (SELECT id FROM categories WHERE slug = 'audio'), 'electronics.audio.microphones', '🎤', 5),
('Studio Equipment', 'studio-equipment', 3, (SELECT id FROM categories WHERE slug = 'audio'), 'electronics.audio.studio', '🎚️', 6);

-- ============================================================================
-- LEVEL 3: SEGMENTS (Electronics > Gaming)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Consoles', 'consoles', 3, (SELECT id FROM categories WHERE slug = 'gaming'), 'electronics.gaming.consoles', '🎮', 1),
('Video Games', 'video-games', 3, (SELECT id FROM categories WHERE slug = 'gaming'), 'electronics.gaming.video_games', '💿', 2),
('Controllers', 'controllers', 3, (SELECT id FROM categories WHERE slug = 'gaming'), 'electronics.gaming.controllers', '🕹️', 3),
('VR Headsets', 'vr-headsets', 3, (SELECT id FROM categories WHERE slug = 'gaming'), 'electronics.gaming.vr', '🥽', 4),
('Gaming Chairs', 'gaming-chairs', 3, (SELECT id FROM categories WHERE slug = 'gaming'), 'electronics.gaming.chairs', '🪑', 5),
('Gaming Accessories', 'gaming-accessories', 3, (SELECT id FROM categories WHERE slug = 'gaming'), 'electronics.gaming.accessories', '🎯', 6);

-- LEVEL 4: Consoles sub-segments
INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('PlayStation', 'playstation', 4, (SELECT id FROM categories WHERE slug = 'consoles'), 'electronics.gaming.consoles.playstation', '🎮', 1),
('Xbox', 'xbox', 4, (SELECT id FROM categories WHERE slug = 'consoles'), 'electronics.gaming.consoles.xbox', '🎮', 2),
('Nintendo', 'nintendo', 4, (SELECT id FROM categories WHERE slug = 'consoles'), 'electronics.gaming.consoles.nintendo', '🎮', 3),
('Retro Consoles', 'retro-consoles', 4, (SELECT id FROM categories WHERE slug = 'consoles'), 'electronics.gaming.consoles.retro', '👾', 4);

-- ============================================================================
-- LEVEL 2: SUBCATEGORIES (Fashion)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Men''s Fashion', 'mens-fashion', 2, (SELECT id FROM categories WHERE slug = 'fashion'), 'fashion.mens', '👔', 1),
('Women''s Fashion', 'womens-fashion', 2, (SELECT id FROM categories WHERE slug = 'fashion'), 'fashion.womens', '👗', 2),
('Kids'' Fashion', 'kids-fashion', 2, (SELECT id FROM categories WHERE slug = 'fashion'), 'fashion.kids', '👶', 3),
('Shoes', 'shoes', 2, (SELECT id FROM categories WHERE slug = 'fashion'), 'fashion.shoes', '👟', 4),
('Bags & Luggage', 'bags-luggage', 2, (SELECT id FROM categories WHERE slug = 'fashion'), 'fashion.bags', '👜', 5),
('Luxury Fashion', 'luxury-fashion', 2, (SELECT id FROM categories WHERE slug = 'fashion'), 'fashion.luxury', '✨', 6);

-- LEVEL 3: Men's Fashion segments
INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Men''s Tops', 'mens-tops', 3, (SELECT id FROM categories WHERE slug = 'mens-fashion'), 'fashion.mens.tops', '👕', 1),
('Men''s Bottoms', 'mens-bottoms', 3, (SELECT id FROM categories WHERE slug = 'mens-fashion'), 'fashion.mens.bottoms', '👖', 2),
('Men''s Outerwear', 'mens-outerwear', 3, (SELECT id FROM categories WHERE slug = 'mens-fashion'), 'fashion.mens.outerwear', '🧥', 3),
('Men''s Suits', 'mens-suits', 3, (SELECT id FROM categories WHERE slug = 'mens-fashion'), 'fashion.mens.suits', '🤵', 4),
('Men''s Accessories', 'mens-accessories', 3, (SELECT id FROM categories WHERE slug = 'mens-fashion'), 'fashion.mens.accessories', '⌚', 5);

-- LEVEL 4: Men's Tops sub-segments
INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('T-Shirts', 't-shirts-men', 4, (SELECT id FROM categories WHERE slug = 'mens-tops'), 'fashion.mens.tops.tshirts', '👕', 1),
('Shirts', 'shirts-men', 4, (SELECT id FROM categories WHERE slug = 'mens-tops'), 'fashion.mens.tops.shirts', '👔', 2),
('Hoodies', 'hoodies-men', 4, (SELECT id FROM categories WHERE slug = 'mens-tops'), 'fashion.mens.tops.hoodies', '🧥', 3),
('Sweaters', 'sweaters-men', 4, (SELECT id FROM categories WHERE slug = 'mens-tops'), 'fashion.mens.tops.sweaters', '🧶', 4),
('Polos', 'polos-men', 4, (SELECT id FROM categories WHERE slug = 'mens-tops'), 'fashion.mens.tops.polos', '👕', 5);

-- LEVEL 3: Women's Fashion segments
INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Dresses', 'dresses', 3, (SELECT id FROM categories WHERE slug = 'womens-fashion'), 'fashion.womens.dresses', '👗', 1),
('Women''s Tops', 'womens-tops', 3, (SELECT id FROM categories WHERE slug = 'womens-fashion'), 'fashion.womens.tops', '👚', 2),
('Women''s Bottoms', 'womens-bottoms', 3, (SELECT id FROM categories WHERE slug = 'womens-fashion'), 'fashion.womens.bottoms', '👖', 3),
('Women''s Outerwear', 'womens-outerwear', 3, (SELECT id FROM categories WHERE slug = 'womens-fashion'), 'fashion.womens.outerwear', '🧥', 4),
('Lingerie', 'lingerie', 3, (SELECT id FROM categories WHERE slug = 'womens-fashion'), 'fashion.womens.lingerie', '👙', 5),
('Women''s Accessories', 'womens-accessories', 3, (SELECT id FROM categories WHERE slug = 'womens-fashion'), 'fashion.womens.accessories', '💍', 6);

-- ============================================================================
-- LEVEL 2: SUBCATEGORIES (Home & Living)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Furniture', 'furniture', 2, (SELECT id FROM categories WHERE slug = 'home-living'), 'home_living.furniture', '🛋️', 1),
('Home Decor', 'home-decor', 2, (SELECT id FROM categories WHERE slug = 'home-living'), 'home_living.decor', '🖼️', 2),
('Kitchen & Dining', 'kitchen-dining', 2, (SELECT id FROM categories WHERE slug = 'home-living'), 'home_living.kitchen', '🍽️', 3),
('Bedding & Bath', 'bedding-bath', 2, (SELECT id FROM categories WHERE slug = 'home-living'), 'home_living.bedding', '🛏️', 4),
('Storage & Organization', 'storage-organization', 2, (SELECT id FROM categories WHERE slug = 'home-living'), 'home_living.storage', '📦', 5),
('Garden & Outdoor', 'garden-outdoor', 2, (SELECT id FROM categories WHERE slug = 'home-living'), 'home_living.garden', '🌿', 6);

-- LEVEL 3: Furniture segments
INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Living Room Furniture', 'living-room-furniture', 3, (SELECT id FROM categories WHERE slug = 'furniture'), 'home_living.furniture.living_room', '🛋️', 1),
('Bedroom Furniture', 'bedroom-furniture', 3, (SELECT id FROM categories WHERE slug = 'furniture'), 'home_living.furniture.bedroom', '🛏️', 2),
('Office Furniture', 'office-furniture', 3, (SELECT id FROM categories WHERE slug = 'furniture'), 'home_living.furniture.office', '🪑', 3),
('Outdoor Furniture', 'outdoor-furniture', 3, (SELECT id FROM categories WHERE slug = 'furniture'), 'home_living.furniture.outdoor', '☀️', 4),
('Kids Furniture', 'kids-furniture', 3, (SELECT id FROM categories WHERE slug = 'furniture'), 'home_living.furniture.kids', '🧒', 5);

-- ============================================================================
-- LEVEL 2: SUBCATEGORIES (Beauty & Health)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Makeup', 'makeup', 2, (SELECT id FROM categories WHERE slug = 'beauty-health'), 'beauty_health.makeup', '💄', 1),
('Skincare', 'skincare', 2, (SELECT id FROM categories WHERE slug = 'beauty-health'), 'beauty_health.skincare', '🧴', 2),
('Haircare', 'haircare', 2, (SELECT id FROM categories WHERE slug = 'beauty-health'), 'beauty_health.haircare', '💇', 3),
('Fragrance', 'fragrance', 2, (SELECT id FROM categories WHERE slug = 'beauty-health'), 'beauty_health.fragrance', '🌸', 4),
('Personal Care', 'personal-care', 2, (SELECT id FROM categories WHERE slug = 'beauty-health'), 'beauty_health.personal_care', '🧼', 5),
('Health & Wellness', 'health-wellness', 2, (SELECT id FROM categories WHERE slug = 'beauty-health'), 'beauty_health.health', '💊', 6);

-- ============================================================================
-- LEVEL 2: SUBCATEGORIES (Sports & Outdoors)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Fitness & Gym', 'fitness-gym', 2, (SELECT id FROM categories WHERE slug = 'sports-outdoors'), 'sports_outdoors.fitness', '🏋️', 1),
('Outdoor Recreation', 'outdoor-recreation', 2, (SELECT id FROM categories WHERE slug = 'sports-outdoors'), 'sports_outdoors.outdoor', '⛺', 2),
('Team Sports', 'team-sports', 2, (SELECT id FROM categories WHERE slug = 'sports-outdoors'), 'sports_outdoors.team', '⚽', 3),
('Water Sports', 'water-sports', 2, (SELECT id FROM categories WHERE slug = 'sports-outdoors'), 'sports_outdoors.water', '🏊', 4),
('Cycling', 'cycling', 2, (SELECT id FROM categories WHERE slug = 'sports-outdoors'), 'sports_outdoors.cycling', '🚴', 5),
('Hunting & Fishing', 'hunting-fishing', 2, (SELECT id FROM categories WHERE slug = 'sports-outdoors'), 'sports_outdoors.hunting_fishing', '🎣', 6);

-- ============================================================================
-- LEVEL 2: SUBCATEGORIES (Tools & DIY)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Power Tools', 'power-tools', 2, (SELECT id FROM categories WHERE slug = 'tools-diy'), 'tools_diy.power_tools', '🔧', 1),
('Hand Tools', 'hand-tools', 2, (SELECT id FROM categories WHERE slug = 'tools-diy'), 'tools_diy.hand_tools', '🔨', 2),
('Electrical', 'electrical', 2, (SELECT id FROM categories WHERE slug = 'tools-diy'), 'tools_diy.electrical', '⚡', 3),
('Plumbing', 'plumbing', 2, (SELECT id FROM categories WHERE slug = 'tools-diy'), 'tools_diy.plumbing', '🚿', 4),
('Paint & Supplies', 'paint-supplies', 2, (SELECT id FROM categories WHERE slug = 'tools-diy'), 'tools_diy.paint', '🎨', 5),
('Safety & Workwear', 'safety-workwear', 2, (SELECT id FROM categories WHERE slug = 'tools-diy'), 'tools_diy.safety', '🦺', 6);

-- ============================================================================
-- LEVEL 2: SUBCATEGORIES (Automotive)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Car Electronics', 'car-electronics', 2, (SELECT id FROM categories WHERE slug = 'automotive'), 'automotive.electronics', '📻', 1),
('Interior Accessories', 'interior-accessories', 2, (SELECT id FROM categories WHERE slug = 'automotive'), 'automotive.interior', '🪑', 2),
('Exterior Accessories', 'exterior-accessories', 2, (SELECT id FROM categories WHERE slug = 'automotive'), 'automotive.exterior', '🚗', 3),
('Car Care', 'car-care', 2, (SELECT id FROM categories WHERE slug = 'automotive'), 'automotive.care', '🧽', 4),
('Motorcycle', 'motorcycle', 2, (SELECT id FROM categories WHERE slug = 'automotive'), 'automotive.motorcycle', '🏍️', 5),
('Replacement Parts', 'replacement-parts', 2, (SELECT id FROM categories WHERE slug = 'automotive'), 'automotive.parts', '🔩', 6);

-- ============================================================================
-- LEVEL 2: SUBCATEGORIES (Pet Supplies)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Dog Supplies', 'dog-supplies', 2, (SELECT id FROM categories WHERE slug = 'pet-supplies'), 'pet_supplies.dogs', '🐕', 1),
('Cat Supplies', 'cat-supplies', 2, (SELECT id FROM categories WHERE slug = 'pet-supplies'), 'pet_supplies.cats', '🐱', 2),
('Fish & Aquarium', 'fish-aquarium', 2, (SELECT id FROM categories WHERE slug = 'pet-supplies'), 'pet_supplies.fish', '🐠', 3),
('Bird Supplies', 'bird-supplies', 2, (SELECT id FROM categories WHERE slug = 'pet-supplies'), 'pet_supplies.birds', '🐦', 4),
('Small Animals', 'small-animals', 2, (SELECT id FROM categories WHERE slug = 'pet-supplies'), 'pet_supplies.small', '🐹', 5),
('Pet Food', 'pet-food', 2, (SELECT id FROM categories WHERE slug = 'pet-supplies'), 'pet_supplies.food', '🍖', 6);

-- ============================================================================
-- LEVEL 2: SUBCATEGORIES (Kids & Baby)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Toys & Games', 'toys-games', 2, (SELECT id FROM categories WHERE slug = 'kids-baby'), 'kids_baby.toys', '🧸', 1),
('Baby Care', 'baby-care', 2, (SELECT id FROM categories WHERE slug = 'kids-baby'), 'kids_baby.baby_care', '👶', 2),
('Baby Gear', 'baby-gear', 2, (SELECT id FROM categories WHERE slug = 'kids-baby'), 'kids_baby.gear', '🍼', 3),
('Nursery', 'nursery', 2, (SELECT id FROM categories WHERE slug = 'kids-baby'), 'kids_baby.nursery', '🛏️', 4),
('Kids'' Clothing', 'kids-clothing', 2, (SELECT id FROM categories WHERE slug = 'kids-baby'), 'kids_baby.clothing', '👕', 5);

-- LEVEL 3: Toys & Games segments
INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Educational Toys', 'educational-toys', 3, (SELECT id FROM categories WHERE slug = 'toys-games'), 'kids_baby.toys.educational', '📚', 1),
('Action Figures', 'action-figures', 3, (SELECT id FROM categories WHERE slug = 'toys-games'), 'kids_baby.toys.action', '🦸', 2),
('Building Sets', 'building-sets', 3, (SELECT id FROM categories WHERE slug = 'toys-games'), 'kids_baby.toys.building', '🧱', 3),
('Dolls & Playsets', 'dolls-playsets', 3, (SELECT id FROM categories WHERE slug = 'toys-games'), 'kids_baby.toys.dolls', '🎎', 4),
('Outdoor Toys', 'outdoor-toys', 3, (SELECT id FROM categories WHERE slug = 'toys-games'), 'kids_baby.toys.outdoor', '⚽', 5),
('Board Games', 'board-games', 3, (SELECT id FROM categories WHERE slug = 'toys-games'), 'kids_baby.toys.board_games', '🎲', 6);

-- ============================================================================
-- LEVEL 2: SUBCATEGORIES (Digital Goods)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Software', 'software', 2, (SELECT id FROM categories WHERE slug = 'digital-goods'), 'digital_goods.software', '💿', 1),
('Game Keys', 'game-keys', 2, (SELECT id FROM categories WHERE slug = 'digital-goods'), 'digital_goods.game_keys', '🎮', 2),
('E-books', 'ebooks', 2, (SELECT id FROM categories WHERE slug = 'digital-goods'), 'digital_goods.ebooks', '📚', 3),
('Digital Music', 'digital-music', 2, (SELECT id FROM categories WHERE slug = 'digital-goods'), 'digital_goods.music', '🎵', 4),
('Subscriptions', 'subscriptions', 2, (SELECT id FROM categories WHERE slug = 'digital-goods'), 'digital_goods.subscriptions', '🔄', 5),
('Gift Cards', 'gift-cards', 2, (SELECT id FROM categories WHERE slug = 'digital-goods'), 'digital_goods.gift_cards', '🎁', 6);

-- ============================================================================
-- LEVEL 2: SUBCATEGORIES (Jewelry & Watches)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Fine Jewelry', 'fine-jewelry', 2, (SELECT id FROM categories WHERE slug = 'jewelry-watches'), 'jewelry_watches.fine', '💎', 1),
('Fashion Jewelry', 'fashion-jewelry', 2, (SELECT id FROM categories WHERE slug = 'jewelry-watches'), 'jewelry_watches.fashion', '💍', 2),
('Watches', 'watches', 2, (SELECT id FROM categories WHERE slug = 'jewelry-watches'), 'jewelry_watches.watches', '⌚', 3),
('Wedding Jewelry', 'wedding-jewelry', 2, (SELECT id FROM categories WHERE slug = 'jewelry-watches'), 'jewelry_watches.wedding', '💒', 4);

-- LEVEL 3: Watches segments
INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Men''s Watches', 'mens-watches', 3, (SELECT id FROM categories WHERE slug = 'watches'), 'jewelry_watches.watches.mens', '⌚', 1),
('Women''s Watches', 'womens-watches', 3, (SELECT id FROM categories WHERE slug = 'watches'), 'jewelry_watches.watches.womens', '⌚', 2),
('Smartwatches', 'smartwatches', 3, (SELECT id FROM categories WHERE slug = 'watches'), 'jewelry_watches.watches.smart', '⌚', 3),
('Luxury Watches', 'luxury-watches', 3, (SELECT id FROM categories WHERE slug = 'watches'), 'jewelry_watches.watches.luxury', '✨', 4);

-- ============================================================================
-- LEVEL 2: SUBCATEGORIES (Hobbies & Crafts)
-- ============================================================================

INSERT INTO categories (name, slug, level, parent_id, path, icon, sort_order) VALUES
('Art Supplies', 'art-supplies', 2, (SELECT id FROM categories WHERE slug = 'hobbies-crafts'), 'hobbies_crafts.art', '🎨', 1),
('Craft Supplies', 'craft-supplies', 2, (SELECT id FROM categories WHERE slug = 'hobbies-crafts'), 'hobbies_crafts.crafts', '✂️', 2),
('Model Kits', 'model-kits', 2, (SELECT id FROM categories WHERE slug = 'hobbies-crafts'), 'hobbies_crafts.models', '🚂', 3),
('Sewing & Knitting', 'sewing-knitting', 2, (SELECT id FROM categories WHERE slug = 'hobbies-crafts'), 'hobbies_crafts.sewing', '🧵', 4),
('Musical Instruments', 'musical-instruments', 2, (SELECT id FROM categories WHERE slug = 'hobbies-crafts'), 'hobbies_crafts.music', '🎸', 5),
('Collectibles', 'collectibles', 2, (SELECT id FROM categories WHERE slug = 'hobbies-crafts'), 'hobbies_crafts.collectibles', '🏆', 6);

-- ============================================================================
-- SEED COMMON TAGS
-- ============================================================================

INSERT INTO tags (name, slug, tag_type) VALUES
-- General tags
('New Arrival', 'new-arrival', 'general'),
('Best Seller', 'best-seller', 'general'),
('Limited Edition', 'limited-edition', 'general'),
('Sale', 'sale', 'general'),
('Premium', 'premium', 'general'),
('Eco-Friendly', 'eco-friendly', 'general'),
('Handmade', 'handmade', 'general'),
('Vintage', 'vintage', 'general'),
('Refurbished', 'refurbished', 'general'),

-- Material tags
('Leather', 'leather', 'material'),
('Cotton', 'cotton', 'material'),
('Wool', 'wool', 'material'),
('Silk', 'silk', 'material'),
('Metal', 'metal', 'material'),
('Wood', 'wood', 'material'),
('Plastic', 'plastic', 'material'),

-- Audience tags
('For Men', 'for-men', 'audience'),
('For Women', 'for-women', 'audience'),
('For Kids', 'for-kids', 'audience'),
('Unisex', 'unisex', 'audience'),

-- Style tags
('Modern', 'modern', 'style'),
('Classic', 'classic', 'style'),
('Minimalist', 'minimalist', 'style'),
('Bohemian', 'bohemian', 'style'),
('Luxury', 'luxury', 'style'),
('Casual', 'casual', 'style'),
('Formal', 'formal', 'style'),
('Sporty', 'sporty', 'style'),

-- Tech tags
('Wireless', 'wireless', 'tech'),
('Bluetooth', 'bluetooth', 'tech'),
('USB-C', 'usb-c', 'tech'),
('Fast Charging', 'fast-charging', 'tech'),
('4K', '4k', 'tech'),
('Gaming', 'gaming-tag', 'tech'),
('Smart', 'smart', 'tech'),

-- Size tags
('XS', 'xs', 'size'),
('S', 's', 'size'),
('M', 'm', 'size'),
('L', 'l', 'size'),
('XL', 'xl', 'size'),
('XXL', 'xxl', 'size'),
('One Size', 'one-size', 'size');

