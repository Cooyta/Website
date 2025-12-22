// scripts/seedCategories.ts
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
});

// ================================
// COMPREHENSIVE CATEGORY STRUCTURE
// ================================
const CATEGORY_DATA = [
  // SEGMENT 1: Art & Crafts (Level 0)
  {
    name: "Art & Crafts",
    slug: "art_crafts",
    description: "Handmade art, paintings, sculptures, and craft supplies",
    sort_order: 1,
    subcategories: [
      {
        name: "Paintings & Drawings",
        slug: "paintings_drawings",
        description: "Original paintings, drawings, and mixed media artwork",
        sort_order: 1,
        subsegments: [
          { name: "Oil Paintings", slug: "oil_paintings", description: "Traditional oil paintings", sort_order: 1 },
          { name: "Watercolor Art", slug: "watercolor_art", description: "Watercolor paintings and illustrations", sort_order: 2 },
          { name: "Acrylic Paintings", slug: "acrylic_paintings", description: "Acrylic paintings and murals", sort_order: 3 },
          { name: "Digital Art", slug: "digital_art", description: "Digital illustrations and graphics", sort_order: 4 },
          { name: "Mixed Media", slug: "mixed_media", description: "Mixed media and experimental art", sort_order: 5 }
        ]
      },
      {
        name: "Sculptures & 3D Art",
        slug: "sculptures_3d",
        description: "Handmade sculptures, ceramics, and 3D artwork",
        sort_order: 2,
        subsegments: [
          { name: "Ceramic Pottery", slug: "ceramic_pottery", description: "Handmade pottery and ceramics", sort_order: 1 },
          { name: "Metal Sculptures", slug: "metal_sculptures", description: "Metal and wire sculptures", sort_order: 2 },
          { name: "Wood Carvings", slug: "wood_carvings", description: "Wood carvings and sculptures", sort_order: 3 },
          { name: "Glass Art", slug: "glass_art", description: "Glass sculptures and blown glass", sort_order: 4 },
          { name: "Polymer Clay", slug: "polymer_clay", description: "Polymer clay sculptures and jewelry", sort_order: 5 }
        ]
      },
      {
        name: "Craft Supplies",
        slug: "craft_supplies",
        description: "Materials and tools for crafting and DIY projects",
        sort_order: 3,
        subsegments: [
          { name: "Art Supplies", slug: "art_supplies", description: "Paints, brushes, canvases, and art materials", sort_order: 1 },
          { name: "Craft Kits", slug: "craft_kits", description: "Complete craft kits and project sets", sort_order: 2 },
          { name: "Fabric & Textile", slug: "fabric_textile", description: "Fabrics, threads, and textile supplies", sort_order: 3 },
          { name: "Paper Crafts", slug: "paper_crafts", description: "Paper, cardstock, and paper craft supplies", sort_order: 4 },
          { name: "Jewelry Making", slug: "jewelry_making", description: "Beads, wires, and jewelry supplies", sort_order: 5 }
        ]
      }
    ]
  },

  // SEGMENT 2: Fashion & Accessories (Level 0)
  {
    name: "Fashion & Accessories",
    slug: "fashion_accessories",
    description: "Handmade clothing, jewelry, and fashion accessories",
    sort_order: 2,
    subcategories: [
      {
        name: "Clothing",
        slug: "clothing",
        description: "Custom clothing and handmade garments",
        sort_order: 1,
        subsegments: [
          { name: "T-Shirts & Tops", slug: "tshirts_tops", description: "Custom printed t-shirts and tops", sort_order: 1 },
          { name: "Dresses & Skirts", slug: "dresses_skirts", description: "Handmade dresses and skirts", sort_order: 2 },
          { name: "Sweaters & Hoodies", slug: "sweaters_hoodies", description: "Knitted and crocheted sweaters", sort_order: 3 },
          { name: "Accessories", slug: "clothing_accessories", description: "Scarves, hats, and clothing accessories", sort_order: 4 },
          { name: "Costumes", slug: "costumes", description: "Custom costumes and cosplay", sort_order: 5 }
        ]
      },
      {
        name: "Jewelry",
        slug: "jewelry",
        description: "Handcrafted jewelry and accessories",
        sort_order: 2,
        subsegments: [
          { name: "Necklaces", slug: "necklaces", description: "Handmade necklaces and pendants", sort_order: 1 },
          { name: "Earrings", slug: "earrings", description: "Custom earrings and studs", sort_order: 2 },
          { name: "Bracelets", slug: "bracelets", description: "Handcrafted bracelets and cuffs", sort_order: 3 },
          { name: "Rings", slug: "rings", description: "Handmade rings and bands", sort_order: 4 },
          { name: "Brooches", slug: "brooches", description: "Custom brooches and pins", sort_order: 5 }
        ]
      },
      {
        name: "Bags & Purses",
        slug: "bags_purses",
        description: "Handmade bags, purses, and leather goods",
        sort_order: 3,
        subsegments: [
          { name: "Tote Bags", slug: "tote_bags", description: "Canvas and fabric tote bags", sort_order: 1 },
          { name: "Crossbody Bags", slug: "crossbody_bags", description: "Crossbody and shoulder bags", sort_order: 2 },
          { name: "Wallets", slug: "wallets", description: "Leather and fabric wallets", sort_order: 3 },
          { name: "Backpacks", slug: "backpacks", description: "Custom backpacks and daypacks", sort_order: 4 },
          { name: "Clutches", slug: "clutches", description: "Evening bags and clutches", sort_order: 5 }
        ]
      }
    ]
  },

  // SEGMENT 3: Home & Living (Level 0)
  {
    name: "Home & Living",
    slug: "home_living",
    description: "Home decor, furniture, and living essentials",
    sort_order: 3,
    subcategories: [
      {
        name: "Home Decor",
        slug: "home_decor",
        description: "Decorative items for the home",
        sort_order: 1,
        subsegments: [
          { name: "Wall Art", slug: "wall_art", description: "Wall hangings and decorations", sort_order: 1 },
          { name: "Candles", slug: "candles", description: "Handmade candles and wax products", sort_order: 2 },
          { name: "Vases", slug: "vases", description: "Ceramic and decorative vases", sort_order: 3 },
          { name: "Pillows", slug: "pillows", description: "Decorative throw pillows", sort_order: 4 },
          { name: "Mirrors", slug: "mirrors", description: "Decorative mirrors and frames", sort_order: 5 }
        ]
      },
      {
        name: "Furniture",
        slug: "furniture",
        description: "Handmade furniture and furnishings",
        sort_order: 2,
        subsegments: [
          { name: "Tables", slug: "tables", description: "Custom tables and desks", sort_order: 1 },
          { name: "Chairs", slug: "chairs", description: "Handmade chairs and seating", sort_order: 2 },
          { name: "Shelves", slug: "shelves", description: "Custom shelves and storage", sort_order: 3 },
          { name: "Cabinets", slug: "cabinets", description: "Custom cabinets and hutches", sort_order: 4 },
          { name: "Outdoor Furniture", slug: "outdoor_furniture", description: "Garden and patio furniture", sort_order: 5 }
        ]
      },
      {
        name: "Kitchen & Dining",
        slug: "kitchen_dining",
        description: "Kitchen essentials and dining items",
        sort_order: 3,
        subsegments: [
          { name: "Tableware", slug: "tableware", description: "Plates, bowls, and serving dishes", sort_order: 1 },
          { name: "Cutlery", slug: "cutlery", description: "Custom knives and utensils", sort_order: 2 },
          { name: "Kitchen Tools", slug: "kitchen_tools", description: "Handmade kitchen gadgets", sort_order: 3 },
          { name: "Aprons", slug: "aprons", description: "Custom kitchen aprons", sort_order: 4 },
          { name: "Coasters", slug: "coasters", description: "Decorative drink coasters", sort_order: 5 }
        ]
      }
    ]
  },

  // SEGMENT 4: Beauty & Wellness (Level 0)
  {
    name: "Beauty & Wellness",
    slug: "beauty_wellness",
    description: "Natural beauty products and wellness items",
    sort_order: 4,
    subcategories: [
      {
        name: "Skincare",
        slug: "skincare",
        description: "Natural skincare products and treatments",
        sort_order: 1,
        subsegments: [
          { name: "Face Masks", slug: "face_masks", description: "Natural face masks and treatments", sort_order: 1 },
          { name: "Soaps", slug: "soaps", description: "Handmade soaps and cleansers", sort_order: 2 },
          { name: "Lip Balm", slug: "lip_balm", description: "Natural lip balms and treatments", sort_order: 3 },
          { name: "Body Scrubs", slug: "body_scrubs", description: "Natural body scrubs and exfoliants", sort_order: 4 },
          { name: "Face Oils", slug: "face_oils", description: "Essential oil blends for skin", sort_order: 5 }
        ]
      },
      {
        name: "Hair Care",
        slug: "hair_care",
        description: "Natural hair care products",
        sort_order: 2,
        subsegments: [
          { name: "Shampoos", slug: "shampoos", description: "Natural shampoos and cleansers", sort_order: 1 },
          { name: "Conditioners", slug: "conditioners", description: "Natural conditioners and treatments", sort_order: 2 },
          { name: "Hair Oils", slug: "hair_oils", description: "Essential oil hair treatments", sort_order: 3 },
          { name: "Hair Accessories", slug: "hair_accessories", description: "Handmade hair clips and ties", sort_order: 4 },
          { name: "Scalp Treatments", slug: "scalp_treatments", description: "Natural scalp care products", sort_order: 5 }
        ]
      },
      {
        name: "Wellness Products",
        slug: "wellness_products",
        description: "Wellness and self-care items",
        sort_order: 3,
        subsegments: [
          { name: "Aromatherapy", slug: "aromatherapy", description: "Essential oil diffusers and blends", sort_order: 1 },
          { name: "Meditation Items", slug: "meditation_items", description: "Meditation cushions and accessories", sort_order: 2 },
          { name: "Herbal Remedies", slug: "herbal_remedies", description: "Natural herbal teas and remedies", sort_order: 3 },
          { name: "Bath Products", slug: "bath_products", description: "Bath salts, bombs, and soaks", sort_order: 4 },
          { name: "Massage Tools", slug: "massage_tools", description: "Handmade massage tools and accessories", sort_order: 5 }
        ]
      }
    ]
  },

  // SEGMENT 5: Food & Beverages (Level 0)
  {
    name: "Food & Beverages",
    slug: "food_beverages",
    description: "Artisanal foods and specialty beverages",
    sort_order: 5,
    subcategories: [
      {
        name: "Baked Goods",
        slug: "baked_goods",
        description: "Artisanal breads, pastries, and desserts",
        sort_order: 1,
        subsegments: [
          { name: "Bread", slug: "bread", description: "Artisanal breads and loaves", sort_order: 1 },
          { name: "Pastries", slug: "pastries", description: "Croissants, danishes, and sweet pastries", sort_order: 2 },
          { name: "Cookies", slug: "cookies", description: "Handmade cookies and biscuits", sort_order: 3 },
          { name: "Cakes", slug: "cakes", description: "Custom cakes and desserts", sort_order: 4 },
          { name: "Pies", slug: "pies", description: "Fruit pies and savory pies", sort_order: 5 }
        ]
      },
      {
        name: "Beverages",
        slug: "beverages",
        description: "Specialty drinks and beverages",
        sort_order: 2,
        subsegments: [
          { name: "Coffee", slug: "coffee", description: "Artisanal coffee blends", sort_order: 1 },
          { name: "Tea", slug: "tea", description: "Specialty teas and infusions", sort_order: 2 },
          { name: "Hot Chocolate", slug: "hot_chocolate", description: "Artisanal hot chocolate mixes", sort_order: 3 },
          { name: "Herbal Drinks", slug: "herbal_drinks", description: "Herbal teas and health drinks", sort_order: 4 },
          { name: "Spiced Drinks", slug: "spiced_drinks", description: "Mulled wines and spiced beverages", sort_order: 5 }
        ]
      },
      {
        name: "Confectionery",
        slug: "confectionery",
        description: "Handmade chocolates and sweets",
        sort_order: 3,
        subsegments: [
          { name: "Chocolates", slug: "chocolates", description: "Handmade chocolates and truffles", sort_order: 1 },
          { name: "Caramels", slug: "caramels", description: "Artisanal caramels and toffees", sort_order: 2 },
          { name: "Jellies", slug: "jellies", description: "Fruit jellies and preserves", sort_order: 3 },
          { name: "Nougat", slug: "nougat", description: "Traditional nougat and taffy", sort_order: 4 },
          { name: "Marshmallows", slug: "marshmallows", description: "Artisanal marshmallows", sort_order: 5 }
        ]
      }
    ]
  },

  // SEGMENT 6: Services & Digital (Level 0)
  {
    name: "Services & Digital",
    slug: "services_digital",
    description: "Professional services and digital products",
    sort_order: 6,
    subcategories: [
      {
        name: "Digital Products",
        slug: "digital_products",
        description: "Digital downloads and virtual products",
        sort_order: 1,
        subsegments: [
          { name: "Printables", slug: "printables", description: "Digital printables and templates", sort_order: 1 },
          { name: "Patterns", slug: "patterns", description: "Sewing and craft patterns", sort_order: 2 },
          { name: "Fonts", slug: "fonts", description: "Custom typography and fonts", sort_order: 3 },
          { name: "Graphics", slug: "graphics", description: "Digital graphics and illustrations", sort_order: 4 },
          { name: "Tutorials", slug: "tutorials", description: "Video tutorials and guides", sort_order: 5 }
        ]
      },
      {
        name: "Consulting Services",
        slug: "consulting_services",
        description: "Professional consulting and advisory services",
        sort_order: 2,
        subsegments: [
          { name: "Business Consulting", slug: "business_consulting", description: "Business strategy and planning", sort_order: 1 },
          { name: "Creative Consulting", slug: "creative_consulting", description: "Creative direction and design consulting", sort_order: 2 },
          { name: "Technical Consulting", slug: "technical_consulting", description: "Technical advisory services", sort_order: 3 },
          { name: "Marketing Consulting", slug: "marketing_consulting", description: "Marketing strategy and branding", sort_order: 4 },
          { name: "Financial Consulting", slug: "financial_consulting", description: "Financial planning and advice", sort_order: 5 }
        ]
      },
      {
        name: "Custom Orders",
        slug: "custom_orders",
        description: "Custom-made products and bespoke services",
        sort_order: 3,
        subsegments: [
          { name: "Commissioned Art", slug: "commissioned_art", description: "Custom artwork commissions", sort_order: 1 },
          { name: "Custom Clothing", slug: "custom_clothing", description: "Made-to-measure clothing", sort_order: 2 },
          { name: "Personalized Gifts", slug: "personalized_gifts", description: "Custom personalized items", sort_order: 3 },
          { name: "Bespoke Furniture", slug: "bespoke_furniture", description: "Custom furniture design", sort_order: 4 },
          { name: "Special Projects", slug: "special_projects", description: "Unique custom projects", sort_order: 5 }
        ]
      }
    ]
  }
];

// ================================
// SEEDING FUNCTION
// ================================
async function seedCategories() {
  console.log("🚀 Starting comprehensive category seeding...");

  try {
    // Clear existing categories first
    console.log("🧹 Clearing existing categories...");
    const { error: deleteError } = await supabase
      .from("categories")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000"); // Delete all

    if (deleteError) {
      console.error("❌ Error clearing categories:", deleteError);
      return;
    }

    // Insert segments (Level 0)
    console.log("📂 Inserting segments (Level 0)...");
    for (const segment of CATEGORY_DATA) {
      const { data: segmentData, error: segmentError } = await supabase
        .from("categories")
        .insert({
          name: segment.name,
          slug: segment.slug,
          description: segment.description,
          level: 0, // Explicitly set level for root categories
          sort_order: segment.sort_order,
          is_active: true
        })
        .select("id")
        .single();

      if (segmentError) {
        console.error(`❌ Error inserting segment ${segment.name}:`, segmentError);
        continue;
      }

      const segmentId = segmentData.id;
      console.log(`  ✅ Inserted segment: ${segment.name} (ID: ${segmentId})`);

      // Insert categories (Level 1)
      for (const category of segment.subcategories) {
        const { data: categoryData, error: categoryError } = await supabase
          .from("categories")
          .insert({
            name: category.name,
            slug: category.slug,
            description: category.description,
            parent_id: segmentId,
            sort_order: category.sort_order,
            is_active: true
          })
          .select("id")
          .single();

        if (categoryError) {
          console.error(`❌ Error inserting category ${category.name}:`, categoryError);
          continue;
        }

        const categoryId = categoryData.id;
        console.log(`    ✅ Inserted category: ${category.name} (ID: ${categoryId})`);

        // Insert subcategories (Level 2)
        for (const subsegment of category.subsegments) {
          const { error: subsegmentError } = await supabase
            .from("categories")
            .insert({
              name: subsegment.name,
              slug: subsegment.slug,
              description: subsegment.description,
              parent_id: categoryId,
              sort_order: subsegment.sort_order,
              is_active: true
            });

          if (subsegmentError) {
            console.error(`❌ Error inserting subsegment ${subsegment.name}:`, subsegmentError);
          } else {
            console.log(`      ✅ Inserted subsegment: ${subsegment.name}`);
          }
        }
      }
    }

    console.log("\n🎉 Category seeding completed successfully!");
    console.log("📊 Summary:");
    console.log("  - 6 Segments (Level 0)");
    console.log("  - 18 Categories (Level 1)");
    console.log("  - 90 Subsegments (Level 2)");
    console.log("  - Total: 114 categories");

  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }

  process.exit(0);
}

// ================================
// MAIN
// ================================
seedCategories().catch((err) => {
  console.error("❌ Script crashed:", err);
  process.exit(1);
});