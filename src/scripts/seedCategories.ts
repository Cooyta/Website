// src/scripts/seedCategories.ts
import { supabase } from '@/integrations/supabase/client';

interface CategoryData {
  name: string;
  slug: string;
  description?: string;
  level: number;
  path: string;
  parent_id?: string;
  sort_order: number;
}

// Hierarchical category structure
const categoryStructure: CategoryData[] = [
  // Level 1: Main Categories
  { name: 'Arts & Crafts', slug: 'arts-crafts', description: 'Handmade art, crafts, and creative supplies', level: 1, path: 'arts-crafts', sort_order: 1 },
  { name: 'Jewelry & Accessories', slug: 'jewelry-accessories', description: 'Handmade jewelry and fashion accessories', level: 1, path: 'jewelry-accessories', sort_order: 2 },
  { name: 'Clothing & Shoes', slug: 'clothing-shoes', description: 'Custom and handmade clothing and footwear', level: 1, path: 'clothing-shoes', sort_order: 3 },
  { name: 'Home & Living', slug: 'home-living', description: 'Home decor, furniture, and living essentials', level: 1, path: 'home-living', sort_order: 4 },
  { name: 'Electronics', slug: 'electronics', description: 'Tech gadgets and electronic accessories', level: 1, path: 'electronics', sort_order: 5 },
  { name: 'Beauty & Wellness', slug: 'beauty-wellness', description: 'Skincare, cosmetics, and wellness products', level: 1, path: 'beauty-wellness', sort_order: 6 },

  // Level 2: Subcategories for Arts & Crafts
  { name: 'Paintings', slug: 'paintings', description: 'Original paintings and artwork', level: 2, path: 'arts-crafts.paintings', sort_order: 1 },
  { name: 'Sculptures', slug: 'sculptures', description: 'Handmade sculptures and 3D art', level: 2, path: 'arts-crafts.sculptures', sort_order: 2 },
  { name: 'Craft Supplies', slug: 'craft-supplies', description: 'Materials for crafting and DIY projects', level: 2, path: 'arts-crafts.craft-supplies', sort_order: 3 },
  { name: 'Digital Art', slug: 'digital-art', description: 'Digital illustrations and graphic design', level: 2, path: 'arts-crafts.digital-art', sort_order: 4 },
  { name: 'Photography', slug: 'photography', description: 'Photography services and prints', level: 2, path: 'arts-crafts.photography', sort_order: 5 },

  // Level 3: Segments for Paintings
  { name: 'Oil Paintings', slug: 'oil-paintings', description: 'Traditional oil-based paintings', level: 3, path: 'arts-crafts.paintings.oil-paintings', sort_order: 1 },
  { name: 'Watercolor', slug: 'watercolor', description: 'Watercolor artwork and illustrations', level: 3, path: 'arts-crafts.paintings.watercolor', sort_order: 2 },
  { name: 'Acrylic', slug: 'acrylic', description: 'Acrylic paintings and mixed media', level: 3, path: 'arts-crafts.paintings.acrylic', sort_order: 3 },

  // Level 4: Subsegments for Oil Paintings
  { name: 'Landscape', slug: 'landscape', description: 'Natural scenery and outdoor scenes', level: 4, path: 'arts-crafts.paintings.oil-paintings.landscape', sort_order: 1 },
  { name: 'Portrait', slug: 'portrait', description: 'Human portraits and character studies', level: 4, path: 'arts-crafts.paintings.oil-paintings.portrait', sort_order: 2 },
  { name: 'Abstract', slug: 'abstract', description: 'Abstract and contemporary art', level: 4, path: 'arts-crafts.paintings.oil-paintings.abstract', sort_order: 3 },

  // Level 2: Subcategories for Jewelry & Accessories
  { name: 'Necklaces', slug: 'necklaces', description: 'Handmade necklaces and pendants', level: 2, path: 'jewelry-accessories.necklaces', sort_order: 1 },
  { name: 'Earrings', slug: 'earrings', description: 'Custom earrings and studs', level: 2, path: 'jewelry-accessories.earrings', sort_order: 2 },
  { name: 'Bracelets', slug: 'bracelets', description: 'Handcrafted bracelets and cuffs', level: 2, path: 'jewelry-accessories.bracelets', sort_order: 3 },
  { name: 'Rings', slug: 'rings', description: 'Custom rings and bands', level: 2, path: 'jewelry-accessories.rings', sort_order: 4 },

  // Level 3: Materials for Necklaces
  { name: 'Silver', slug: 'silver', description: 'Sterling silver jewelry', level: 3, path: 'jewelry-accessories.necklaces.silver', sort_order: 1 },
  { name: 'Gold', slug: 'gold', description: 'Gold jewelry and accessories', level: 3, path: 'jewelry-accessories.necklaces.gold', sort_order: 2 },
  { name: 'Gemstone', slug: 'gemstone', description: 'Gemstone and crystal jewelry', level: 3, path: 'jewelry-accessories.necklaces.gemstone', sort_order: 3 },

  // Level 2: Subcategories for Clothing & Shoes
  { name: 'T-Shirts', slug: 't-shirts', description: 'Custom printed and handmade t-shirts', level: 2, path: 'clothing-shoes.t-shirts', sort_order: 1 },
  { name: 'Dresses', slug: 'dresses', description: 'Designer dresses and gowns', level: 2, path: 'clothing-shoes.dresses', sort_order: 2 },
  { name: 'Shoes', slug: 'shoes', description: 'Handmade and custom footwear', level: 2, path: 'clothing-shoes.shoes', sort_order: 3 },
  { name: 'Accessories', slug: 'accessories', description: 'Bags, hats, and clothing accessories', level: 2, path: 'clothing-shoes.accessories', sort_order: 4 },

  // Level 2: Subcategories for Home & Living
  { name: 'Decor', slug: 'decor', description: 'Home decoration and accents', level: 2, path: 'home-living.decor', sort_order: 1 },
  { name: 'Furniture', slug: 'furniture', description: 'Handmade furniture and furnishings', level: 2, path: 'home-living.furniture', sort_order: 2 },
  { name: 'Kitchen', slug: 'kitchen', description: 'Kitchenware and cooking essentials', level: 2, path: 'home-living.kitchen', sort_order: 3 },
  { name: 'Bathroom', slug: 'bathroom', description: 'Bathroom accessories and decor', level: 2, path: 'home-living.bathroom', sort_order: 4 },

  // Level 3: Types of Decor
  { name: 'Wall Art', slug: 'wall-art', description: 'Wall hangings and decorations', level: 3, path: 'home-living.decor.wall-art', sort_order: 1 },
  { name: 'Candles', slug: 'candles', description: 'Handmade candles and diffusers', level: 3, path: 'home-living.decor.candles', sort_order: 2 },
  { name: 'Vases', slug: 'vases', description: 'Decorative vases and containers', level: 3, path: 'home-living.decor.vases', sort_order: 3 },

  // Level 2: Subcategories for Electronics
  { name: 'Mobile Accessories', slug: 'mobile-accessories', description: 'Phone cases, chargers, and accessories', level: 2, path: 'electronics.mobile-accessories', sort_order: 1 },
  { name: 'Computer Accessories', slug: 'computer-accessories', description: 'Computer peripherals and accessories', level: 2, path: 'electronics.computer-accessories', sort_order: 2 },
  { name: 'Audio', slug: 'audio', description: 'Headphones, speakers, and audio equipment', level: 2, path: 'electronics.audio', sort_order: 3 },
  { name: 'Gaming', slug: 'gaming', description: 'Gaming accessories and peripherals', level: 2, path: 'electronics.gaming', sort_order: 4 },

  // Level 3: Phone Cases
  { name: 'iPhone Cases', slug: 'iphone-cases', description: 'Custom iPhone cases and covers', level: 3, path: 'electronics.mobile-accessories.iphone-cases', sort_order: 1 },
  { name: 'Android Cases', slug: 'android-cases', description: 'Android phone cases and covers', level: 3, path: 'electronics.mobile-accessories.android-cases', sort_order: 2 },
  { name: 'Universal Cases', slug: 'universal-cases', description: 'Universal phone accessories', level: 3, path: 'electronics.mobile-accessories.universal-cases', sort_order: 3 },

  // Level 4: iPhone Models
  { name: 'iPhone 15', slug: 'iphone-15', description: 'iPhone 15 series cases', level: 4, path: 'electronics.mobile-accessories.iphone-cases.iphone-15', sort_order: 1 },
  { name: 'iPhone 14', slug: 'iphone-14', description: 'iPhone 14 series cases', level: 4, path: 'electronics.mobile-accessories.iphone-cases.iphone-14', sort_order: 2 },
  { name: 'iPhone 13', slug: 'iphone-13', description: 'iPhone 13 series cases', level: 4, path: 'electronics.mobile-accessories.iphone-cases.iphone-13', sort_order: 3 },

  // Level 2: Subcategories for Beauty & Wellness
  { name: 'Skincare', slug: 'skincare', description: 'Natural skincare products', level: 2, path: 'beauty-wellness.skincare', sort_order: 1 },
  { name: 'Hair Care', slug: 'hair-care', description: 'Natural hair care products', level: 2, path: 'beauty-wellness.hair-care', sort_order: 2 },
  { name: 'Makeup', slug: 'makeup', description: 'Natural and handmade cosmetics', level: 2, path: 'beauty-wellness.makeup', sort_order: 3 },
  { name: 'Wellness', slug: 'wellness', description: 'Aromatherapy and wellness products', level: 2, path: 'beauty-wellness.wellness', sort_order: 4 },
];

export async function seedCategories() {
  console.log('🌱 Seeding hierarchical categories...');

  try {
    // First, clear existing categories
    await supabase.from('categories').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    // Insert categories in order (parents first)
    const sortedCategories = categoryStructure.sort((a, b) => a.level - b.level);

    for (const category of sortedCategories) {
      console.log(`Inserting: ${category.name} (${category.path})`);

      const { error } = await supabase.from('categories').insert({
        name: category.name,
        slug: category.slug,
        description: category.description,
        level: category.level,
        path: category.path,
        sort_order: category.sort_order,
        is_active: true,
        metadata: {}
      });

      if (error) {
        console.error(`Failed to insert ${category.name}:`, error);
      }
    }

    // Update parent_id relationships
    for (const category of categoryStructure) {
      if (category.level > 1) {
        const pathParts = category.path.split('.');
        const parentPath = pathParts.slice(0, -1).join('.');

        const { data: parent } = await supabase
          .from('categories')
          .select('id')
          .eq('path', parentPath)
          .single();

        if (parent) {
          await supabase
            .from('categories')
            .update({ parent_id: parent.id })
            .eq('path', category.path);
        }
      }
    }

    console.log('✅ Categories seeded successfully!');
    console.log(`📊 Created ${categoryStructure.length} categories across 4 levels`);
    console.log('🏗️  Hierarchical structure: Categories → Subcategories → Segments → Subsegments');

  } catch (error) {
    console.error('❌ Error seeding categories:', error);
    throw error;
  }
}

// Run if this file is executed directly
if (import.meta.main) {
  seedCategories();
}