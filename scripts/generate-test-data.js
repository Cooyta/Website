// This script generates test data for profiles and posts
// Run with: node scripts/generate-test-data.js > test-data.sql

// Import the category tree (simplified version for Node.js)
const categoryTree = [
  {
    name: "Professional / Commercial",
    categories: [
      {
        name: "Technology & Electronics",
        subcategories: [
          { name: "Laptops", subcategories: [{ name: "Gaming Laptops" }, { name: "Business Laptops" }, { name: "Chromebooks" }] },
          { name: "Desktops", subcategories: [{ name: "Pre-built Desktops" }, { name: "Custom PCs" }, { name: "Workstations" }] },
          { name: "Components", subcategories: [{ name: "CPUs" }, { name: "GPUs" }, { name: "Motherboards" }] },
          { name: "Peripherals", subcategories: [{ name: "Monitors" }, { name: "Keyboards" }, { name: "Mice" }] },
          { name: "Mobile Phones", subcategories: [{ name: "Android Phones" }, { name: "iOS Phones" }] },
          { name: "Gaming Consoles", subcategories: [{ name: "PlayStation" }, { name: "Xbox" }, { name: "Nintendo" }] },
          { name: "VR Headsets" },
          { name: "Smart Home & IoT" },
          { name: "Wearable Technology" },
        ],
      },
      {
        name: "Fashion & Accessories",
        subcategories: [
          { name: "Men's Clothing" },
          { name: "Women's Clothing" },
          { name: "Kids & Baby Clothing" },
          { name: "Jewelry & Watches" },
          { name: "Shoes & Footwear" },
          { name: "Bags & Accessories" },
        ],
      },
      {
        name: "Home, Furniture & Garden",
        subcategories: [
          { name: "Living Room Furniture" },
          { name: "Bedroom Furniture" },
          { name: "Office & Workspace" },
          { name: "Home Décor & Lighting" },
          { name: "Garden & Outdoor" },
          { name: "Kitchen & Dining" },
        ],
      },
      {
        name: "Beauty, Health & Personal Care",
        subcategories: [
          { name: "Makeup & Cosmetics" },
          { name: "Skincare & Haircare" },
          { name: "Fragrances & Deodorants" },
          { name: "Health Supplements" },
          { name: "Medical Equipment" },
        ],
      },
    ],
  },
  {
    name: "Handmade & Artisan",
    categories: [
      {
        name: "Arts, Crafts & Handmade",
        subcategories: [
          { name: "Digital Art & 3D Printing" },
          { name: "Handmade Pottery & Sculpture" },
          { name: "Custom Paintings & Murals" },
          { name: "Handmade Jewelry" },
          { name: "Custom Fashion" },
        ],
      },
      {
        name: "Food & Beverages",
        subcategories: [
          { name: "Homemade Jams & Honey" },
          { name: "Custom-Baked Goods" },
          { name: "Organic Herbal Teas" },
          { name: "Specialty Foods" },
        ],
      },
    ],
  },
  {
    name: "Industrial & Heavy-Duty",
    categories: [
      {
        name: "Automotive & Industrial",
        subcategories: [
          { name: "Car Electronics" },
          { name: "Car Parts & Accessories" },
          { name: "Tires & Wheels" },
          { name: "Heavy Machinery" },
          { name: "Power Tools" },
          { name: "Construction Equipment" },
        ],
      },
    ],
  },
  {
    name: "Hybrid Products",
    categories: [
      {
        name: "Customizable Goods",
        subcategories: [
          { name: "Custom Tech Products" },
          { name: "Personalized Fashion" },
          { name: "Custom Furniture" },
          { name: "Made-to-Order Items" },
        ],
      },
    ],
  },
  {
    name: "Books, Media & Entertainment",
    categories: [
      {
        name: "Books & Magazines",
        subcategories: [
          { name: "Bestsellers & Novels" },
          { name: "Educational & Textbooks" },
          { name: "Self-Published Books" },
        ],
      },
      {
        name: "Music & Movies",
        subcategories: [
          { name: "Vinyl Records & CDs" },
          { name: "Digital Movies & Streaming" },
        ],
      },
    ],
  },
  {
    name: "Toys, Hobbies & Collectibles",
    categories: [
      {
        name: "Toys & Games",
        subcategories: [
          { name: "Action Figures" },
          { name: "Board Games & Puzzles" },
          { name: "Educational Toys" },
          { name: "Building Sets" },
        ],
      },
      {
        name: "Collectibles",
        subcategories: [
          { name: "Comic Books" },
          { name: "Sports Memorabilia" },
          { name: "Limited Edition Items" },
          { name: "Vintage Toys" },
        ],
      },
    ],
  },
  {
    name: "Services & Digital Products",
    categories: [
      {
        name: "Freelance Services",
        subcategories: [
          { name: "Graphic Design" },
          { name: "Writing & Content" },
          { name: "Web Development" },
          { name: "Consulting" },
        ],
      },
      {
        name: "Digital Products",
        subcategories: [
          { name: "E-books" },
          { name: "Digital Art" },
          { name: "Templates" },
          { name: "Software" },
        ],
      },
    ],
  },
];

function getAllSubcategories(items, parentPath = []) {
  const result = [];
  
  for (const item of items) {
    const currentPath = [...parentPath, item.name];
    
    if (!item.subcategories || item.subcategories.length === 0) {
      result.push({ path: currentPath, name: item.name });
    } else {
      result.push(...getAllSubcategories(item.subcategories, currentPath));
    }
  }
  
  return result;
}

function getAllCategoryPaths() {
  const result = [];
  
  for (const tree of categoryTree) {
    for (const category of tree.categories) {
      const subcategories = getAllSubcategories(
        category.subcategories || [],
        [tree.name, category.name]
      );
      
      for (const sub of subcategories) {
        result.push({
          marketSegment: tree.name,
          category: category.name,
          subcategory: sub.name,
          fullPath: sub.path
        });
      }
    }
  }
  
  return result;
}

const firstNames = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Quinn', 'Sage', 'River', 'Phoenix', 'Blake', 'Cameron', 'Dakota', 'Emery', 'Finley', 'Harper', 'Hayden', 'Indigo', 'Jaden', 'Kai', 'Logan', 'Mason', 'Noah', 'Olivia', 'Parker', 'Quinn', 'Reese', 'Sage', 'Skylar', 'Tatum', 'Willow'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King'];
const businessSuffixes = ['Studio', 'Works', 'Crafts', 'Designs', 'Creations', 'Artisan', 'Boutique', 'Collective', 'Atelier', 'Lab', 'Hub', 'Supply', 'Solutions', 'Pro', 'Elite'];

function generateRandomName() {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  return `${firstName} ${lastName}`;
}

function generateBusinessName(subcategory) {
  const suffix = businessSuffixes[Math.floor(Math.random() * businessSuffixes.length)];
  const prefix = subcategory.split(' ')[0] || subcategory;
  return `${prefix} ${suffix}`;
}

function generateUsername(name, index) {
  const base = name.toLowerCase().replace(/\s+/g, '');
  return `${base}${index}${Math.floor(Math.random() * 1000)}`;
}

const postTemplates = {
  text: [
    "Just finished working on a new project! Excited to share it with everyone.",
    "Love seeing all the amazing work in this community. Keep it up!",
    "New collection dropping soon! Stay tuned for updates.",
    "Thank you to everyone who supported my latest release. Means the world!",
    "Working on something special. Can't wait to show you all!",
    "The creativity in this space never ceases to amaze me.",
    "Just got some amazing feedback. Time to iterate and improve!"
  ],
  product_review: [
    "Just tried this amazing product and had to share! Highly recommend.",
    "This item exceeded all my expectations. Worth every penny!",
    "Quality is outstanding. Will definitely be purchasing again.",
    "Great value for money. Fast shipping and excellent customer service.",
    "Love this product! It's become a staple in my daily routine.",
    "Impressed with the craftsmanship. Attention to detail is incredible.",
    "This product solved a problem I didn't even know I had!"
  ],
  status_update: [
    "New workshop opening next month! Can't wait to welcome everyone.",
    "Expanding our product line based on your feedback. Thank you!",
    "Hiring! Looking for talented individuals to join our team.",
    "Big announcement coming soon. Follow for updates!",
    "Celebrating a milestone today. Grateful for this journey.",
    "Taking a short break to recharge. Back soon with fresh ideas!",
    "Excited to announce our partnership with amazing creators."
  ],
  purchase_share: [
    "Just made an amazing purchase! Check out what I got.",
    "New addition to my collection. So happy with this find!",
    "Supporting local artisans. Love discovering unique pieces.",
    "This purchase was worth the wait. Quality is exceptional.",
    "Found the perfect item I've been searching for!",
    "Impulse buy that turned out to be one of my best decisions.",
    "Supporting small businesses never felt so good!"
  ]
};

const imageUrls = [
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1522204523234-8729aa6e3d5f?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=800&h=600&fit=crop'
];

const locations = ['New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Phoenix, AZ', 'Philadelphia, PA', 'San Antonio, TX', 'San Diego, CA', 'Dallas, TX', 'San Jose, CA', 'Austin, TX', 'Jacksonville, FL', 'San Francisco, CA', 'Columbus, OH', 'Fort Worth, TX', 'Charlotte, NC'];
const responseTimes = ['1h', '2h', '4h', '6h', '12h', '24h', '48h'];
const sellerTypes = ['independent_artisan', 'professional_brand', 'hybrid_seller', 'reseller'];

function escapeSQL(str) {
  return str.replace(/'/g, "''");
}

function generateTestData() {
  const allPaths = getAllCategoryPaths();
  const profiles = [];
  const posts = [];
  
  let profileIdCounter = 1;
  
  console.log('-- Test Profiles and Posts Data');
  console.log('-- Generated automatically for testing purposes');
  console.log('-- Note: These profiles need to be linked to auth.users in production');
  console.log('');
  console.log('-- ============================================');
  console.log('-- INSERT TEST PROFILES');
  console.log('-- ============================================');
  console.log('');
  
  for (const pathInfo of allPaths) {
    const profileCount = 5 + Math.floor(Math.random() * 6); // 5-10
    
    for (let i = 0; i < profileCount; i++) {
      const name = generateRandomName();
      const username = generateUsername(name, i);
      const businessName = generateBusinessName(pathInfo.subcategory);
      const sellerType = sellerTypes[Math.floor(Math.random() * sellerTypes.length)];
      const profileId = `test-profile-${profileIdCounter++}`;
      
      const bio = `Specializing in ${pathInfo.subcategory.toLowerCase()}. Passionate about quality and customer satisfaction.`;
      const description = `We offer premium ${pathInfo.subcategory.toLowerCase()} with a focus on quality and innovation. Our products are carefully crafted to meet the highest standards.`;
      const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;
      const location = locations[Math.floor(Math.random() * locations.length)];
      const categoryPathArray = pathInfo.fullPath.map(p => `'${escapeSQL(p)}'`).join(', ');
      const rating = (3.5 + Math.random() * 1.5).toFixed(2);
      const totalSales = Math.floor(Math.random() * 10000) + 10;
      const responseTime = responseTimes[Math.floor(Math.random() * responseTimes.length)];
      const verified = Math.random() > 0.6;
      
      // Insert profile
      console.log(`INSERT INTO public.profiles (id, username, display_name, avatar_url, bio, location, created_at) VALUES`);
      console.log(`  ('${profileId}', '${username}', '${escapeSQL(name)}', '${avatarUrl}', '${escapeSQL(bio)}', '${location}', now() - (random() * interval '365 days'));`);
      console.log('');
      
      // Insert seller profile
      console.log(`INSERT INTO public.seller_profiles (profile_id, seller_type, category_path, subcategory_name, business_name, description, rating, total_sales, response_time, verified, created_at) VALUES`);
      console.log(`  ('${profileId}', '${sellerType}', ARRAY[${categoryPathArray}], '${escapeSQL(pathInfo.subcategory)}', '${escapeSQL(businessName)}', '${escapeSQL(description)}', ${rating}, ${totalSales}, '${responseTime}', ${verified}, now() - (random() * interval '365 days'));`);
      console.log('');
      
      // Generate posts - 5 to 15 posts per account
      const postCount = 5 + Math.floor(Math.random() * 11); // 5-15
      const postTypes = ['text', 'image', 'product_review', 'status_update', 'purchase_share'];
      const saleTypes = ['fixed_price', 'auction', 'representation', 'service'];
      const conditions = ['new', 'used', 'refurbished', 'like_new'];
      const materials = ['Wood', 'Metal', 'Leather', 'Organic', 'Plastic', 'Fabric', 'Ceramic', 'Glass', 'Stone', 'Composite'];
      
      for (let j = 0; j < postCount; j++) {
        const postType = postTypes[Math.floor(Math.random() * postTypes.length)];
        const templates = postTemplates[postType] || postTemplates.text;
        const content = templates[Math.floor(Math.random() * templates.length)];
        const visibility = Math.random() > 0.8 ? 'followers' : 'public';
        
        // Determine if this post is a sellable item (70% chance)
        const isSellable = Math.random() > 0.3;
        const saleType = isSellable ? saleTypes[Math.floor(Math.random() * saleTypes.length)] : null;
        
        let imageUrlsSQL = 'ARRAY[]::TEXT[]';
        if (postType === 'image' || postType === 'product_review' || isSellable) {
          const imageCount = 1 + Math.floor(Math.random() * 3);
          const imageArray = Array.from({ length: imageCount }, () => 
            imageUrls[Math.floor(Math.random() * imageUrls.length)]
          );
          imageUrlsSQL = `ARRAY[${imageArray.map(url => `'${url}'`).join(', ')}]`;
        }
        
        // Generate product details for sellable items
        let priceSQL = 'NULL';
        let descriptionSQL = 'NULL';
        let saleTypeSQL = 'NULL';
        let auctionEndDateSQL = 'NULL';
        let currentBidSQL = 'NULL';
        let minBidSQL = 'NULL';
        let stockQuantitySQL = 'NULL';
        let materialSQL = 'NULL';
        let conditionSQL = 'NULL';
        let shippingCostSQL = 'NULL';
        let estimatedDeliverySQL = 'NULL';
        let tagsSQL = 'ARRAY[]::TEXT[]';
        let categoryPathSQL = 'NULL';
        
        if (isSellable && saleType) {
          const basePrice = Math.floor(Math.random() * 1000) + 10; // $10-$1010
          const price = saleType === 'auction' 
            ? Math.floor(basePrice * 0.7) // Starting bid is 70% of base
            : basePrice;
          
          priceSQL = price.toFixed(2);
          descriptionSQL = `'${escapeSQL(`Premium ${pathInfo.subcategory.toLowerCase()} with exceptional quality. ${description}`)}'`;
          saleTypeSQL = `'${saleType}'`;
          
          if (saleType === 'auction') {
            const daysUntilEnd = 1 + Math.floor(Math.random() * 7); // 1-7 days
            auctionEndDateSQL = `now() + interval '${daysUntilEnd} days'`;
            currentBidSQL = (price * (1 + Math.random() * 0.3)).toFixed(2); // Current bid 0-30% above starting
            minBidSQL = (price * 0.05).toFixed(2); // 5% minimum increment
          } else if (saleType === 'fixed_price') {
            stockQuantitySQL = (Math.floor(Math.random() * 50) + 1).toString();
            shippingCostSQL = (Math.random() * 20 + 5).toFixed(2); // $5-$25
            estimatedDeliverySQL = `'${Math.floor(Math.random() * 7) + 3}-${Math.floor(Math.random() * 7) + 7} business days'`;
          }
          
          // Add material and condition for physical products
          if (saleType !== 'service') {
            materialSQL = `'${materials[Math.floor(Math.random() * materials.length)]}'`;
            conditionSQL = `'${conditions[Math.floor(Math.random() * conditions.length)]}'`;
          }
          
          // Generate tags
          const tagOptions = [pathInfo.subcategory, pathInfo.category, 'handmade', 'quality', 'unique', 'premium', 'artisan', 'custom'];
          const selectedTags = tagOptions
            .sort(() => Math.random() - 0.5)
            .slice(0, Math.floor(Math.random() * 4) + 2); // 2-5 tags
          tagsSQL = `ARRAY[${selectedTags.map(t => `'${escapeSQL(t)}'`).join(', ')}]`;
          
          // Category path
          categoryPathSQL = `ARRAY[${categoryPathArray}]`;
        }
        
        const daysAgo = Math.floor(Math.random() * 30);
        const likesCount = Math.floor(Math.random() * 100);
        const commentsCount = Math.floor(Math.random() * 20);
        const sharesCount = Math.floor(Math.random() * 10);
        
        console.log(`INSERT INTO public.posts (`);
        console.log(`  user_id, type, content, description, image_urls, visibility,`);
        if (isSellable) {
          console.log(`  price, sale_type, auction_end_date, current_bid, min_bid, stock_quantity,`);
          console.log(`  material, condition, shipping_cost, estimated_delivery, tags, category_path,`);
        }
        console.log(`  likes_count, comments_count, shares_count, created_at`);
        console.log(`) VALUES (`);
        console.log(`  '${profileId}', '${postType}', '${escapeSQL(content)}', ${descriptionSQL}, ${imageUrlsSQL}, '${visibility}',`);
        if (isSellable) {
          console.log(`  ${priceSQL}, ${saleTypeSQL}, ${auctionEndDateSQL}, ${currentBidSQL}, ${minBidSQL}, ${stockQuantitySQL},`);
          console.log(`  ${materialSQL}, ${conditionSQL}, ${shippingCostSQL}, ${estimatedDeliverySQL}, ${tagsSQL}, ${categoryPathSQL},`);
        }
        console.log(`  ${likesCount}, ${commentsCount}, ${sharesCount}, now() - interval '${daysAgo} days'`);
        console.log(`);`);
        console.log('');
      }
    }
  }
  
  console.log('-- ============================================');
  console.log('-- END OF TEST DATA');
  console.log('-- ============================================');
}

generateTestData();

