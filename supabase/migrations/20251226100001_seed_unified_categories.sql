-- ===============================
-- UNIFIED CATEGORY SEED DATA
-- ===============================
-- Complete hierarchical categories for Products, Services, and Content

-- Clear existing categories
TRUNCATE categories CASCADE;

-- ===============================
-- PRODUCT CATEGORIES
-- ===============================

-- Electronics
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Electronics', 'electronics', 'Tech gadgets, devices, and electronic accessories', 1, 'electronics', 1, true, 'product', 'Cpu', 'Electronics - Shop Tech & Gadgets', 'Browse our selection of electronics including smartphones, laptops, gaming gear, and more.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Smartphones', 'smartphones', 'Mobile phones and accessories', 2, 'electronics.smartphones', (SELECT id FROM categories WHERE path = 'electronics'), 1, true, 'product'),
('Laptops & Computers', 'laptops-computers', 'Laptops, desktops, and computer accessories', 2, 'electronics.laptops-computers', (SELECT id FROM categories WHERE path = 'electronics'), 2, true, 'product'),
('TVs & Home Theater', 'tvs-home-theater', 'Televisions, projectors, and home entertainment', 2, 'electronics.tvs-home-theater', (SELECT id FROM categories WHERE path = 'electronics'), 3, true, 'product'),
('Cameras & Photography', 'cameras-photography', 'Digital cameras, lenses, and photography equipment', 2, 'electronics.cameras-photography', (SELECT id FROM categories WHERE path = 'electronics'), 4, true, 'product'),
('Audio & Headphones', 'audio-headphones', 'Headphones, speakers, and audio equipment', 2, 'electronics.audio-headphones', (SELECT id FROM categories WHERE path = 'electronics'), 5, true, 'product'),
('Wearables', 'wearables', 'Smartwatches, fitness trackers, and wearable tech', 2, 'electronics.wearables', (SELECT id FROM categories WHERE path = 'electronics'), 6, true, 'product');

-- Fashion & Apparel
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Fashion & Apparel', 'fashion-apparel', 'Clothing, shoes, and fashion accessories', 1, 'fashion-apparel', 2, true, 'product', 'Shirt', 'Fashion & Apparel - Trendy Clothing', 'Discover the latest fashion trends for men, women, and kids.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Men', 'men', 'Men''s clothing and fashion', 2, 'fashion-apparel.men', (SELECT id FROM categories WHERE path = 'fashion-apparel'), 1, true, 'product'),
('Women', 'women', 'Women''s clothing and fashion', 2, 'fashion-apparel.women', (SELECT id FROM categories WHERE path = 'fashion-apparel'), 2, true, 'product'),
('Kids', 'kids', 'Children''s clothing and fashion', 2, 'fashion-apparel.kids', (SELECT id FROM categories WHERE path = 'fashion-apparel'), 3, true, 'product'),
('Shoes', 'shoes', 'Footwear for all occasions', 2, 'fashion-apparel.shoes', (SELECT id FROM categories WHERE path = 'fashion-apparel'), 4, true, 'product'),
('Accessories', 'fashion-accessories', 'Bags, belts, hats, and fashion accessories', 2, 'fashion-apparel.accessories', (SELECT id FROM categories WHERE path = 'fashion-apparel'), 5, true, 'product');

-- Home & Living
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Home & Living', 'home-living', 'Furniture, decor, and home essentials', 1, 'home-living', 3, true, 'product', 'Home', 'Home & Living - Furniture & Decor', 'Transform your space with our curated home and living collection.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Furniture', 'furniture', 'Living room, bedroom, and office furniture', 2, 'home-living.furniture', (SELECT id FROM categories WHERE path = 'home-living'), 1, true, 'product'),
('Kitchen & Dining', 'kitchen-dining', 'Cookware, dinnerware, and kitchen essentials', 2, 'home-living.kitchen-dining', (SELECT id FROM categories WHERE path = 'home-living'), 2, true, 'product'),
('Decor', 'decor', 'Home decor, art, and decorative accents', 2, 'home-living.decor', (SELECT id FROM categories WHERE path = 'home-living'), 3, true, 'product'),
('Bedding & Bath', 'bedding-bath', 'Bedding, towels, and bathroom essentials', 2, 'home-living.bedding-bath', (SELECT id FROM categories WHERE path = 'home-living'), 4, true, 'product'),
('Garden & Outdoor', 'garden-outdoor', 'Outdoor furniture, plants, and garden supplies', 2, 'home-living.garden-outdoor', (SELECT id FROM categories WHERE path = 'home-living'), 5, true, 'product');

-- Beauty & Health
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Beauty & Health', 'beauty-health', 'Skincare, cosmetics, and wellness products', 1, 'beauty-health', 4, true, 'product', 'Sparkles', 'Beauty & Health Products', 'Shop premium skincare, makeup, and wellness products.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Skincare', 'skincare', 'Cleansers, moisturizers, and skincare essentials', 2, 'beauty-health.skincare', (SELECT id FROM categories WHERE path = 'beauty-health'), 1, true, 'product'),
('Haircare', 'haircare', 'Shampoos, conditioners, and hair styling products', 2, 'beauty-health.haircare', (SELECT id FROM categories WHERE path = 'beauty-health'), 2, true, 'product'),
('Makeup', 'makeup', 'Cosmetics and beauty products', 2, 'beauty-health.makeup', (SELECT id FROM categories WHERE path = 'beauty-health'), 3, true, 'product'),
('Personal Care', 'personal-care', 'Personal hygiene and care products', 2, 'beauty-health.personal-care', (SELECT id FROM categories WHERE path = 'beauty-health'), 4, true, 'product');

-- Sports & Outdoors
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Sports & Outdoors', 'sports-outdoors', 'Fitness equipment, outdoor gear, and sportswear', 1, 'sports-outdoors', 5, true, 'product', 'Dumbbell', 'Sports & Outdoors Equipment', 'Get active with our sports and outdoor gear collection.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Fitness Equipment', 'fitness-equipment', 'Home gym, weights, and fitness accessories', 2, 'sports-outdoors.fitness-equipment', (SELECT id FROM categories WHERE path = 'sports-outdoors'), 1, true, 'product'),
('Outdoor Gear', 'outdoor-gear', 'Camping, hiking, and outdoor equipment', 2, 'sports-outdoors.outdoor-gear', (SELECT id FROM categories WHERE path = 'sports-outdoors'), 2, true, 'product'),
('Sportswear', 'sportswear', 'Athletic clothing and activewear', 2, 'sports-outdoors.sportswear', (SELECT id FROM categories WHERE path = 'sports-outdoors'), 3, true, 'product');

-- Gaming
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Gaming', 'gaming', 'Video games, consoles, and gaming accessories', 1, 'gaming', 6, true, 'product', 'Gamepad2', 'Gaming - Consoles, Games & Accessories', 'Level up with our gaming collection.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Consoles', 'consoles', 'Gaming consoles and systems', 2, 'gaming.consoles', (SELECT id FROM categories WHERE path = 'gaming'), 1, true, 'product'),
('Games', 'games', 'Video games for all platforms', 2, 'gaming.games', (SELECT id FROM categories WHERE path = 'gaming'), 2, true, 'product'),
('Gaming Accessories', 'gaming-accessories', 'Controllers, headsets, and gaming gear', 2, 'gaming.gaming-accessories', (SELECT id FROM categories WHERE path = 'gaming'), 3, true, 'product');

-- Collectibles
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Collectibles', 'collectibles', 'Trading cards, figurines, and memorabilia', 1, 'collectibles', 7, true, 'product', 'Trophy', 'Collectibles & Memorabilia', 'Find rare collectibles and unique memorabilia.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Trading Cards', 'trading-cards', 'Sports, gaming, and collectible cards', 2, 'collectibles.trading-cards', (SELECT id FROM categories WHERE path = 'collectibles'), 1, true, 'product'),
('Figurines', 'figurines', 'Action figures, statues, and collectible figurines', 2, 'collectibles.figurines', (SELECT id FROM categories WHERE path = 'collectibles'), 2, true, 'product'),
('Memorabilia', 'memorabilia', 'Signed items, vintage pieces, and memorabilia', 2, 'collectibles.memorabilia', (SELECT id FROM categories WHERE path = 'collectibles'), 3, true, 'product');

-- Automotive
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Automotive', 'automotive', 'Car accessories, parts, and tools', 1, 'automotive', 8, true, 'product', 'Car', 'Automotive Parts & Accessories', 'Shop automotive parts, accessories, and tools.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Car Accessories', 'car-accessories', 'Interior and exterior car accessories', 2, 'automotive.car-accessories', (SELECT id FROM categories WHERE path = 'automotive'), 1, true, 'product'),
('Motorcycle Accessories', 'motorcycle-accessories', 'Motorcycle parts and accessories', 2, 'automotive.motorcycle-accessories', (SELECT id FROM categories WHERE path = 'automotive'), 2, true, 'product'),
('Tools & Parts', 'auto-tools-parts', 'Automotive tools and replacement parts', 2, 'automotive.auto-tools-parts', (SELECT id FROM categories WHERE path = 'automotive'), 3, true, 'product');

-- Tools & DIY
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Tools & DIY', 'tools-diy', 'Power tools, hand tools, and home improvement', 1, 'tools-diy', 9, true, 'product', 'Wrench', 'Tools & DIY Supplies', 'Find the right tools for every project.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Power Tools', 'power-tools', 'Drills, saws, and electric tools', 2, 'tools-diy.power-tools', (SELECT id FROM categories WHERE path = 'tools-diy'), 1, true, 'product'),
('Hand Tools', 'hand-tools', 'Hammers, screwdrivers, and manual tools', 2, 'tools-diy.hand-tools', (SELECT id FROM categories WHERE path = 'tools-diy'), 2, true, 'product'),
('Home Improvement', 'home-improvement', 'Building materials and home renovation supplies', 2, 'tools-diy.home-improvement', (SELECT id FROM categories WHERE path = 'tools-diy'), 3, true, 'product');

-- Kids & Toys
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Kids & Toys', 'kids-toys', 'Toys, games, and children''s products', 1, 'kids-toys', 10, true, 'product', 'Baby', 'Kids & Toys Shop', 'Discover toys and products for children of all ages.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Toys', 'toys', 'Educational and entertainment toys', 2, 'kids-toys.toys', (SELECT id FROM categories WHERE path = 'kids-toys'), 1, true, 'product'),
('Baby & Toddler', 'baby-toddler', 'Products for babies and toddlers', 2, 'kids-toys.baby-toddler', (SELECT id FROM categories WHERE path = 'kids-toys'), 2, true, 'product'),
('Kids Games', 'kids-games', 'Board games and puzzles for kids', 2, 'kids-toys.kids-games', (SELECT id FROM categories WHERE path = 'kids-toys'), 3, true, 'product');

-- Pets
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Pets', 'pets', 'Pet supplies, food, and accessories', 1, 'pets', 11, true, 'product', 'PawPrint', 'Pet Supplies & Accessories', 'Everything your furry friends need.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Pet Supplies', 'pet-supplies', 'Toys, beds, and pet accessories', 2, 'pets.pet-supplies', (SELECT id FROM categories WHERE path = 'pets'), 1, true, 'product'),
('Pet Food', 'pet-food', 'Food and treats for pets', 2, 'pets.pet-food', (SELECT id FROM categories WHERE path = 'pets'), 2, true, 'product');

-- Digital Goods
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Digital Goods', 'digital-goods', 'Software, eBooks, and digital media', 1, 'digital-goods', 12, true, 'product', 'Download', 'Digital Goods & Downloads', 'Instant access to software, eBooks, and digital content.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Software', 'software', 'Applications and software licenses', 2, 'digital-goods.software', (SELECT id FROM categories WHERE path = 'digital-goods'), 1, true, 'product'),
('eBooks', 'ebooks', 'Digital books and publications', 2, 'digital-goods.ebooks', (SELECT id FROM categories WHERE path = 'digital-goods'), 2, true, 'product'),
('Music & Media', 'music-media', 'Digital music, videos, and media', 2, 'digital-goods.music-media', (SELECT id FROM categories WHERE path = 'digital-goods'), 3, true, 'product');

-- ===============================
-- SERVICE CATEGORIES
-- ===============================

-- Design & Branding
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Design & Branding', 'design-branding', 'Creative design and branding services', 1, 'design-branding', 1, true, 'service', 'Palette', 'Design & Branding Services', 'Professional design services for your brand.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Logo Design', 'logo-design', 'Professional logo and brand identity design', 2, 'design-branding.logo-design', (SELECT id FROM categories WHERE path = 'design-branding'), 1, true, 'service'),
('UI/UX Design', 'ui-ux-design', 'User interface and experience design', 2, 'design-branding.ui-ux-design', (SELECT id FROM categories WHERE path = 'design-branding'), 2, true, 'service'),
('Graphic Design', 'graphic-design', 'Graphics, illustrations, and visual design', 2, 'design-branding.graphic-design', (SELECT id FROM categories WHERE path = 'design-branding'), 3, true, 'service');

-- Programming & Tech
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Programming & Tech', 'programming-tech', 'Software development and technical services', 1, 'programming-tech', 2, true, 'service', 'Code', 'Programming & Tech Services', 'Expert developers for your tech projects.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Web Development', 'web-development', 'Website and web application development', 2, 'programming-tech.web-development', (SELECT id FROM categories WHERE path = 'programming-tech'), 1, true, 'service'),
('Mobile Apps', 'mobile-apps', 'iOS and Android app development', 2, 'programming-tech.mobile-apps', (SELECT id FROM categories WHERE path = 'programming-tech'), 2, true, 'service'),
('AI/ML & Data', 'ai-ml-data', 'Artificial intelligence and data services', 2, 'programming-tech.ai-ml-data', (SELECT id FROM categories WHERE path = 'programming-tech'), 3, true, 'service');

-- Marketing & SEO
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Marketing & SEO', 'marketing-seo', 'Digital marketing and optimization services', 1, 'marketing-seo', 3, true, 'service', 'TrendingUp', 'Marketing & SEO Services', 'Grow your business with expert marketing.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Social Media', 'social-media', 'Social media management and marketing', 2, 'marketing-seo.social-media', (SELECT id FROM categories WHERE path = 'marketing-seo'), 1, true, 'service'),
('Ads & Campaigns', 'ads-campaigns', 'Advertising and campaign management', 2, 'marketing-seo.ads-campaigns', (SELECT id FROM categories WHERE path = 'marketing-seo'), 2, true, 'service'),
('SEO Optimization', 'seo-optimization', 'Search engine optimization services', 2, 'marketing-seo.seo-optimization', (SELECT id FROM categories WHERE path = 'marketing-seo'), 3, true, 'service');

-- Writing & Translation
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Writing & Translation', 'writing-translation', 'Content writing and translation services', 1, 'writing-translation', 4, true, 'service', 'PenTool', 'Writing & Translation Services', 'Professional content and translation services.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Articles & Blogs', 'articles-blogs', 'Blog posts and article writing', 2, 'writing-translation.articles-blogs', (SELECT id FROM categories WHERE path = 'writing-translation'), 1, true, 'service'),
('Copywriting', 'copywriting', 'Marketing copy and sales content', 2, 'writing-translation.copywriting', (SELECT id FROM categories WHERE path = 'writing-translation'), 2, true, 'service'),
('Translation', 'translation', 'Language translation services', 2, 'writing-translation.translation', (SELECT id FROM categories WHERE path = 'writing-translation'), 3, true, 'service');

-- Video & Animation
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Video & Animation', 'video-animation', 'Video production and animation services', 1, 'video-animation', 5, true, 'service', 'Video', 'Video & Animation Services', 'Create stunning videos and animations.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Video Editing', 'video-editing', 'Professional video editing and post-production', 2, 'video-animation.video-editing', (SELECT id FROM categories WHERE path = 'video-animation'), 1, true, 'service'),
('Animation', 'animation', '2D and 3D animation services', 2, 'video-animation.animation', (SELECT id FROM categories WHERE path = 'video-animation'), 2, true, 'service'),
('Motion Graphics', 'motion-graphics', 'Animated graphics and visual effects', 2, 'video-animation.motion-graphics', (SELECT id FROM categories WHERE path = 'video-animation'), 3, true, 'service');

-- Music & Audio
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Music & Audio', 'music-audio', 'Music production and audio services', 1, 'music-audio', 6, true, 'service', 'Music', 'Music & Audio Services', 'Professional audio and music production.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Music Production', 'music-production', 'Music composition and production', 2, 'music-audio.music-production', (SELECT id FROM categories WHERE path = 'music-audio'), 1, true, 'service'),
('Voice Over', 'voice-over', 'Professional voice-over and narration', 2, 'music-audio.voice-over', (SELECT id FROM categories WHERE path = 'music-audio'), 2, true, 'service'),
('Audio Editing', 'audio-editing', 'Audio mixing and editing services', 2, 'music-audio.audio-editing', (SELECT id FROM categories WHERE path = 'music-audio'), 3, true, 'service');

-- Lifestyle
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Lifestyle', 'lifestyle-services', 'Personal and lifestyle services', 1, 'lifestyle-services', 7, true, 'service', 'Heart', 'Lifestyle Services', 'Services to enhance your lifestyle.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Fitness & Coaching', 'fitness-coaching', 'Personal training and fitness coaching', 2, 'lifestyle-services.fitness-coaching', (SELECT id FROM categories WHERE path = 'lifestyle-services'), 1, true, 'service'),
('Cooking', 'cooking', 'Cooking classes and culinary services', 2, 'lifestyle-services.cooking', (SELECT id FROM categories WHERE path = 'lifestyle-services'), 2, true, 'service'),
('Personal Growth', 'personal-growth', 'Life coaching and personal development', 2, 'lifestyle-services.personal-growth', (SELECT id FROM categories WHERE path = 'lifestyle-services'), 3, true, 'service');

-- Business Support
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Business Support', 'business-support', 'Administrative and business services', 1, 'business-support', 8, true, 'service', 'Briefcase', 'Business Support Services', 'Professional business support services.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Virtual Assistant', 'virtual-assistant', 'Remote administrative support', 2, 'business-support.virtual-assistant', (SELECT id FROM categories WHERE path = 'business-support'), 1, true, 'service'),
('Data Entry', 'data-entry', 'Data entry and processing services', 2, 'business-support.data-entry', (SELECT id FROM categories WHERE path = 'business-support'), 2, true, 'service'),
('Admin Tasks', 'admin-tasks', 'Administrative and office tasks', 2, 'business-support.admin-tasks', (SELECT id FROM categories WHERE path = 'business-support'), 3, true, 'service');

-- Consulting & Coaching
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Consulting & Coaching', 'consulting-coaching', 'Business consulting and coaching services', 1, 'consulting-coaching', 9, true, 'service', 'Users', 'Consulting & Coaching', 'Expert consulting and coaching services.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Business Consulting', 'business-consulting', 'Strategic business consulting', 2, 'consulting-coaching.business-consulting', (SELECT id FROM categories WHERE path = 'consulting-coaching'), 1, true, 'service'),
('Career Coaching', 'career-coaching', 'Career guidance and coaching', 2, 'consulting-coaching.career-coaching', (SELECT id FROM categories WHERE path = 'consulting-coaching'), 2, true, 'service');

-- Repair & Installation
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Repair & Installation', 'repair-installation', 'Repair and installation services', 1, 'repair-installation', 10, true, 'service', 'Tool', 'Repair & Installation Services', 'Professional repair and installation services.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Electronics Repair', 'electronics-repair', 'Phone, computer, and electronics repair', 2, 'repair-installation.electronics-repair', (SELECT id FROM categories WHERE path = 'repair-installation'), 1, true, 'service'),
('Home Repair', 'home-repair', 'Home repair and maintenance', 2, 'repair-installation.home-repair', (SELECT id FROM categories WHERE path = 'repair-installation'), 2, true, 'service'),
('Appliance Installation', 'appliance-installation', 'Appliance setup and installation', 2, 'repair-installation.appliance-installation', (SELECT id FROM categories WHERE path = 'repair-installation'), 3, true, 'service');

-- Local Services
INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Local Services', 'local-services', 'Location-based services near you', 1, 'local-services', 11, true, 'service', 'MapPin', 'Local Services Near You', 'Find local service providers in your area.');

INSERT INTO categories (name, slug, description, level, path, parent_id, sort_order, is_active, entity_type) VALUES
('Cleaning', 'cleaning', 'Home and office cleaning services', 2, 'local-services.cleaning', (SELECT id FROM categories WHERE path = 'local-services'), 1, true, 'service'),
('Moving', 'moving', 'Moving and transportation services', 2, 'local-services.moving', (SELECT id FROM categories WHERE path = 'local-services'), 2, true, 'service'),
('Events', 'events', 'Event planning and services', 2, 'local-services.events', (SELECT id FROM categories WHERE path = 'local-services'), 3, true, 'service');

-- ===============================
-- CONTENT CATEGORIES
-- ===============================

INSERT INTO categories (name, slug, description, level, path, sort_order, is_active, entity_type, icon, seo_title, seo_description) VALUES
('Reviews', 'reviews', 'Product and service reviews', 1, 'reviews', 1, true, 'content', 'Star', 'Reviews & Ratings', 'Honest reviews from our community.'),
('Tutorials', 'tutorials', 'How-to guides and tutorials', 1, 'tutorials', 2, true, 'content', 'BookOpen', 'Tutorials & Guides', 'Learn with step-by-step tutorials.'),
('Behind the Scenes', 'behind-the-scenes', 'Behind the scenes content from creators', 1, 'behind-the-scenes', 3, true, 'content', 'Eye', 'Behind the Scenes', 'Exclusive behind the scenes content.'),
('Unboxing', 'unboxing', 'Product unboxing and first impressions', 1, 'unboxing', 4, true, 'content', 'Package', 'Unboxing Videos', 'Watch product unboxing and first looks.'),
('Deals & Announcements', 'deals-announcements', 'Deals, sales, and announcements', 1, 'deals-announcements', 5, true, 'content', 'Megaphone', 'Deals & Announcements', 'Latest deals and platform announcements.'),
('Tips & Hacks', 'tips-hacks', 'Tips, tricks, and life hacks', 1, 'tips-hacks', 6, true, 'content', 'Lightbulb', 'Tips & Hacks', 'Discover useful tips and hacks.'),
('Build Logs & DIY', 'build-logs-diy', 'DIY projects and build documentation', 1, 'build-logs-diy', 7, true, 'content', 'Hammer', 'Build Logs & DIY Projects', 'Follow along with DIY projects.'),
('Comparisons', 'comparisons', 'Product and service comparisons', 1, 'comparisons', 8, true, 'content', 'Scale', 'Product Comparisons', 'Compare products and make informed decisions.'),
('Auction Highlights', 'auction-highlights', 'Live auction recordings and highlights', 1, 'auction-highlights', 9, true, 'content', 'Gavel', 'Auction Highlights', 'Catch up on live auction moments.'),
('Service Showcases', 'service-showcases', 'Service portfolios and showcases', 1, 'service-showcases', 10, true, 'content', 'Presentation', 'Service Showcases', 'Explore service provider portfolios.');

