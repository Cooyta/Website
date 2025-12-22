-- Category tree structure
CREATE TABLE categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  parent_id uuid REFERENCES categories(id) ON DELETE CASCADE,
  path ltree,
  level integer DEFAULT 0,
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create ltree extension if not exists
CREATE EXTENSION IF NOT EXISTS ltree;

-- Indexes
CREATE INDEX categories_parent_id_idx ON categories(parent_id);
CREATE INDEX categories_path_idx ON categories USING gist(path);
CREATE INDEX categories_level_idx ON categories(level);
CREATE INDEX categories_is_active_idx ON categories(is_active);

-- Function to update path and level
CREATE OR REPLACE FUNCTION update_category_path()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  parent_path ltree;
  new_path ltree;
BEGIN
  IF NEW.parent_id IS NULL THEN
    NEW.path := NEW.id::text::ltree;
    NEW.level := 0;
  ELSE
    SELECT path INTO parent_path FROM categories WHERE id = NEW.parent_id;
    IF parent_path IS NOT NULL THEN
      NEW.path := parent_path || NEW.id::text;
      NEW.level := nlevel(NEW.path) - 1;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Trigger to maintain path
CREATE TRIGGER update_category_path_trigger
  BEFORE INSERT OR UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_category_path();

-- Function to get category tree
CREATE OR REPLACE FUNCTION get_category_tree()
RETURNS TABLE (
  id uuid,
  name text,
  slug text,
  parent_id uuid,
  path ltree,
  level integer,
  sort_order integer
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    c.id,
    c.name,
    c.slug,
    c.parent_id,
    c.path,
    c.level,
    c.sort_order
  FROM categories c
  WHERE c.is_active = true
  ORDER BY c.path;
END;
$$;

-- Insert default categories
INSERT INTO categories (name, slug, description, parent_id) VALUES
  ('Electronics', 'electronics', 'Electronic devices and gadgets', NULL),
  ('Fashion', 'fashion', 'Clothing and accessories', NULL),
  ('Home & Garden', 'home-garden', 'Home improvement and garden supplies', NULL),
  ('Sports & Outdoors', 'sports-outdoors', 'Sports equipment and outdoor gear', NULL),
  ('Books & Media', 'books-media', 'Books, movies, music, and digital media', NULL),
  ('Toys & Hobbies', 'toys-hobbies', 'Toys, games, and hobby supplies', NULL),
  ('Beauty & Health', 'beauty-health', 'Beauty products and health supplies', NULL),
  ('Automotive', 'automotive', 'Car parts and automotive accessories', NULL),
  ('Arts & Crafts', 'arts-crafts', 'Art supplies and craft materials', NULL),
  ('Food & Groceries', 'food-groceries', 'Food items and grocery supplies', NULL);