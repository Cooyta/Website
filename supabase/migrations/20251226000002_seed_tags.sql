-- ===============================
-- SEED TAGS
-- ===============================
-- Common tags for products, services, and content

-- Clear existing tags
TRUNCATE tags CASCADE;

-- Product Tags
INSERT INTO tags (name, slug, description, is_trending) VALUES
-- Trending
('Limited Edition', 'limited-edition', 'Limited edition and exclusive items', true),
('Bestseller', 'bestseller', 'Top-selling products', true),
('New Arrival', 'new-arrival', 'Recently added items', true),
('Sale', 'sale', 'Items on sale or discount', true),
('Free Shipping', 'free-shipping', 'Products with free shipping', true),

-- Quality & Condition
('Handmade', 'handmade', 'Handcrafted items', true),
('Vintage', 'vintage', 'Vintage and retro items', false),
('Refurbished', 'refurbished', 'Professionally refurbished items', false),
('Like New', 'like-new', 'Excellent condition items', false),
('Certified', 'certified', 'Certified authentic items', false),

-- Style & Aesthetic
('Minimalist', 'minimalist', 'Minimalist design style', true),
('Bohemian', 'bohemian', 'Boho and bohemian style', false),
('Modern', 'modern', 'Contemporary modern design', true),
('Rustic', 'rustic', 'Rustic and farmhouse style', false),
('Luxury', 'luxury', 'Premium luxury items', true),
('Eco-Friendly', 'eco-friendly', 'Sustainable and eco-friendly products', true),

-- Price & Value
('Budget Friendly', 'budget-friendly', 'Affordable options', true),
('Premium', 'premium', 'High-end premium products', false),
('Value Pack', 'value-pack', 'Bundled value deals', false),

-- Audience
('For Him', 'for-him', 'Products for men', false),
('For Her', 'for-her', 'Products for women', false),
('Unisex', 'unisex', 'Gender-neutral items', false),
('Kids Friendly', 'kids-friendly', 'Safe for children', false),
('Pet Friendly', 'pet-friendly', 'Safe for pets', false),

-- Use Case
('Work From Home', 'work-from-home', 'Home office essentials', true),
('Travel Ready', 'travel-ready', 'Travel-friendly products', false),
('Outdoor', 'outdoor', 'Outdoor and camping gear', false),
('Indoor', 'indoor', 'Indoor use products', false),
('Wireless', 'wireless', 'Wireless and cordless products', false),

-- Gaming
('Gaming', 'gaming', 'Gaming products and accessories', true),
('RGB', 'rgb', 'RGB lighting products', false),
('Ergonomic', 'ergonomic', 'Ergonomic design', false),
('Pro Gaming', 'pro-gaming', 'Professional gaming gear', false),

-- Tech
('Smart Home', 'smart-home', 'Smart home devices', true),
('Tech Gadget', 'tech-gadget', 'Technology gadgets', false),
('Compatible', 'compatible', 'Universal compatibility', false),

-- Fashion
('Streetwear', 'streetwear', 'Urban streetwear fashion', true),
('Casual', 'casual', 'Casual everyday wear', false),
('Formal', 'formal', 'Formal and business attire', false),
('Athleisure', 'athleisure', 'Athletic leisure wear', false),

-- Materials
('Organic', 'organic', 'Organic materials', false),
('Vegan', 'vegan', 'Vegan-friendly products', false),
('Recycled', 'recycled', 'Made from recycled materials', false),
('Natural', 'natural', 'Natural materials', false),

-- Special Features
('Customizable', 'customizable', 'Personalization available', true),
('Gift Ready', 'gift-ready', 'Ready for gifting', false),
('Bundle', 'bundle', 'Product bundles', false),
('Express Delivery', 'express-delivery', 'Fast shipping available', false),

-- Service Tags
('Fast Delivery', 'fast-delivery', 'Quick turnaround services', true),
('Unlimited Revisions', 'unlimited-revisions', 'Unlimited revisions included', false),
('24/7 Support', '24-7-support', 'Round-the-clock support', false),
('Top Rated', 'top-rated', 'Highly rated services', true),
('Verified', 'verified', 'Verified service providers', true),
('Quick Response', 'quick-response', 'Fast response times', false),
('Money Back Guarantee', 'money-back-guarantee', 'Satisfaction guaranteed', false),

-- Content Tags
('Tutorial', 'tutorial', 'Educational tutorials', true),
('Review', 'review', 'Product reviews', true),
('Comparison', 'comparison', 'Product comparisons', false),
('Unboxing', 'unboxing', 'Unboxing content', true),
('First Look', 'first-look', 'First impressions', false),
('Deep Dive', 'deep-dive', 'In-depth analysis', false),
('Quick Tips', 'quick-tips', 'Quick tips and tricks', false),
('Showcase', 'showcase', 'Portfolio showcase', false);

-- Update usage counts based on popularity
UPDATE tags SET usage_count = CASE 
    WHEN is_trending THEN floor(random() * 500 + 100)::int
    ELSE floor(random() * 100 + 10)::int
END;

