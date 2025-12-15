-- Fix categories to have proper hierarchical structure
-- Update existing categories with correct paths and levels

-- First, let's see what we have
SELECT id, name, path, level, parent_id FROM categories ORDER BY name;

-- Update level 1 categories (main categories) with proper paths
UPDATE categories SET
  path = CASE
    WHEN name = 'Arts & Crafts' THEN 'arts_crafts'
    WHEN name = 'Jewelry & Accessories' THEN 'jewelry_accessories'
    WHEN name = 'Clothing & Shoes' THEN 'clothing_shoes'
    WHEN name = 'Home & Living' THEN 'home_living'
    WHEN name = 'Electronics & Gadgets' THEN 'electronics_gadgets'
    WHEN name = 'Tools & Hardware' THEN 'tools_hardware'
    WHEN name = 'Sports & Outdoors' THEN 'sports_outdoors'
    WHEN name = 'Beauty & Personal Care' THEN 'beauty_personal_care'
    WHEN name = 'Books & Media' THEN 'books_media'
    WHEN name = 'Toys & Games' THEN 'toys_games'
    WHEN name = 'Automotive' THEN 'automotive'
    WHEN name = 'Pet Supplies' THEN 'pet_supplies'
    WHEN name = 'Garden & Outdoor' THEN 'garden_outdoor'
    WHEN name = 'Food & Beverages' THEN 'food_beverages'
    WHEN name = 'Services & Digital' THEN 'services_digital'
    -- Handle the current categories in the database
    WHEN name = 'Electronics' THEN 'electronics'
    WHEN name = 'Fashion' THEN 'fashion'
    WHEN name = 'Home & Garden' THEN 'home_garden'
    WHEN name = 'Sports & Outdoors' THEN 'sports_outdoors'
    WHEN name = 'Books & Media' THEN 'books_media'
    WHEN name = 'Toys & Hobbies' THEN 'toys_hobbies'
    WHEN name = 'Beauty & Health' THEN 'beauty_health'
    WHEN name = 'Automotive' THEN 'automotive'
    WHEN name = 'Arts & Crafts' THEN 'arts_crafts'
    WHEN name = 'Food & Groceries' THEN 'food_groceries'
    ELSE LOWER(REPLACE(REPLACE(REPLACE(name, ' ', '_'), '&', 'and'), '-', '_'))
  END,
  level = 1,
  parent_id = NULL
WHERE parent_id IS NULL OR level = 0;

-- Now let's add some subcategories for demonstration
-- Arts & Crafts subcategories
INSERT INTO categories (name, slug, path, level, parent_id, sort_order) VALUES
('Painting & Drawing', 'painting_drawing', 'arts_crafts.painting_drawing', 2,
 (SELECT id FROM categories WHERE path = 'arts_crafts'), 1),
('Sculpture', 'sculpture', 'arts_crafts.sculpture', 2,
 (SELECT id FROM categories WHERE path = 'arts_crafts'), 2),
('Textile Arts', 'textile_arts', 'arts_crafts.textile_arts', 2,
 (SELECT id FROM categories WHERE path = 'arts_crafts'), 3);

-- Jewelry subcategories
INSERT INTO categories (name, slug, path, level, parent_id, sort_order) VALUES
('Necklaces', 'necklaces', 'jewelry_accessories.necklaces', 2,
 (SELECT id FROM categories WHERE path = 'jewelry_accessories'), 1),
('Earrings', 'earrings', 'jewelry_accessories.earrings', 2,
 (SELECT id FROM categories WHERE path = 'jewelry_accessories'), 2),
('Bracelets', 'bracelets', 'jewelry_accessories.bracelets', 2,
 (SELECT id FROM categories WHERE path = 'jewelry_accessories'), 3);

-- Home & Living subcategories
INSERT INTO categories (name, slug, path, level, parent_id, sort_order) VALUES
('Furniture', 'furniture', 'home_living.furniture', 2,
 (SELECT id FROM categories WHERE path = 'home_living'), 1),
('Decor', 'decor', 'home_living.decor', 2,
 (SELECT id FROM categories WHERE path = 'home_living'), 2),
('Kitchen', 'kitchen', 'home_living.kitchen', 2,
 (SELECT id FROM categories WHERE path = 'home_living'), 3);

-- Electronics subcategories
INSERT INTO categories (name, slug, path, level, parent_id, sort_order) VALUES
('Mobile Accessories', 'mobile_accessories', 'electronics.mobile_accessories', 2,
 (SELECT id FROM categories WHERE path = 'electronics'), 1),
('Computer Accessories', 'computer_accessories', 'electronics.computer_accessories', 2,
 (SELECT id FROM categories WHERE path = 'electronics'), 2),
('Audio Equipment', 'audio_equipment', 'electronics.audio_equipment', 2,
 (SELECT id FROM categories WHERE path = 'electronics'), 3);

-- Fashion subcategories
INSERT INTO categories (name, slug, path, level, parent_id, sort_order) VALUES
('Women''s Clothing', 'womens_clothing', 'fashion.womens_clothing', 2,
 (SELECT id FROM categories WHERE path = 'fashion'), 1),
('Men''s Clothing', 'mens_clothing', 'fashion.mens_clothing', 2,
 (SELECT id FROM categories WHERE path = 'fashion'), 2),
('Shoes', 'shoes', 'fashion.shoes', 2,
 (SELECT id FROM categories WHERE path = 'fashion'), 3);

-- Add some level 3 categories for demonstration
INSERT INTO categories (name, slug, path, level, parent_id, sort_order) VALUES
('Canvas Art', 'canvas_art', 'home_living.decor.canvas_art', 3,
 (SELECT id FROM categories WHERE path = 'home_living.decor'), 1),
('Wall Art', 'wall_art', 'home_living.decor.wall_art', 3,
 (SELECT id FROM categories WHERE path = 'home_living.decor'), 2),
('Phone Cases', 'phone_cases', 'electronics.mobile_accessories.phone_cases', 3,
 (SELECT id FROM categories WHERE path = 'electronics.mobile_accessories'), 1),
('Screen Protectors', 'screen_protectors', 'electronics.mobile_accessories.screen_protectors', 3,
 (SELECT id FROM categories WHERE path = 'electronics.mobile_accessories'), 2);

-- Verify the structure
SELECT name, path, level, parent_id FROM categories ORDER BY level, sort_order;