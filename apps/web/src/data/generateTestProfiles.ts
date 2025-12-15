import { categoryTree, CategoryItem, CategoryTree } from './categoryTree';

// Helper function to get all nested subcategories
function getAllSubcategories(
  items: CategoryItem[],
  parentPath: string[] = []
): Array<{ path: string[]; name: string }> {
  const result: Array<{ path: string[]; name: string }> = [];
  
  for (const item of items) {
    const currentPath = [...parentPath, item.name];
    
    // Add current item if it has no subcategories (leaf node)
    if (!item.subcategories || item.subcategories.length === 0) {
      result.push({ path: currentPath, name: item.name });
    } else {
      // Recursively get subcategories
      result.push(...getAllSubcategories(item.subcategories, currentPath));
    }
  }
  
  return result;
}

// Generate all subcategories from the category tree
export function getAllCategoryPaths(): Array<{ 
  marketSegment: string; 
  category: string; 
  subcategory: string; 
  fullPath: string[];
}> {
  const result: Array<{ 
    marketSegment: string; 
    category: string; 
    subcategory: string; 
    fullPath: string[];
  }> = [];
  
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

// Generate random names for profiles
const firstNames = [
  'Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Quinn',
  'Sage', 'River', 'Phoenix', 'Blake', 'Cameron', 'Dakota', 'Emery', 'Finley',
  'Harper', 'Hayden', 'Indigo', 'Jaden', 'Kai', 'Logan', 'Mason', 'Noah',
  'Olivia', 'Parker', 'Quinn', 'Reese', 'Sage', 'Skylar', 'Tatum', 'Willow'
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Wilson', 'Anderson', 'Thomas', 'Taylor',
  'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White', 'Harris', 'Sanchez',
  'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King'
];

const businessSuffixes = [
  'Studio', 'Works', 'Crafts', 'Designs', 'Creations', 'Artisan', 'Boutique',
  'Collective', 'Atelier', 'Lab', 'Hub', 'Supply', 'Solutions', 'Pro', 'Elite'
];

function generateRandomName(): string {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  return `${firstName} ${lastName}`;
}

function generateBusinessName(subcategory: string): string {
  const suffix = businessSuffixes[Math.floor(Math.random() * businessSuffixes.length)];
  const prefix = subcategory.split(' ')[0] || subcategory;
  return `${prefix} ${suffix}`;
}

function generateUsername(name: string, index: number): string {
  const base = name.toLowerCase().replace(/\s+/g, '');
  return `${base}${index}${Math.floor(Math.random() * 1000)}`;
}

// Post content templates based on post type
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

export interface TestProfile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string;
  bio: string;
  location: string;
  category_path: string[];
  subcategory_name: string;
  seller_type: 'independent_artisan' | 'professional_brand' | 'hybrid_seller' | 'reseller';
  business_name: string;
  description: string;
  rating: number;
  total_sales: number;
  response_time: string;
  verified: boolean;
}

export interface TestPost {
  user_id: string;
  type: 'text' | 'image' | 'video' | 'product_review' | 'status_update' | 'purchase_share';
  content: string;
  image_urls?: string[];
  visibility: 'public' | 'followers' | 'followers_of_followers';
}

export function generateTestProfiles(): {
  profiles: TestProfile[];
  posts: TestPost[];
} {
  const allPaths = getAllCategoryPaths();
  const profiles: TestProfile[] = [];
  const posts: TestPost[] = [];
  
  // Seller type distribution
  const sellerTypes: Array<'independent_artisan' | 'professional_brand' | 'hybrid_seller' | 'reseller'> = [
    'independent_artisan',
    'professional_brand',
    'hybrid_seller',
    'reseller'
  ];
  
  const locations = [
    'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX',
    'Phoenix, AZ', 'Philadelphia, PA', 'San Antonio, TX', 'San Diego, CA',
    'Dallas, TX', 'San Jose, CA', 'Austin, TX', 'Jacksonville, FL',
    'San Francisco, CA', 'Columbus, OH', 'Fort Worth, TX', 'Charlotte, NC'
  ];
  
  const responseTimes = ['1h', '2h', '4h', '6h', '12h', '24h', '48h'];
  
  let profileIdCounter = 1;
  
  for (const pathInfo of allPaths) {
    // Generate 5-10 profiles per subcategory
    const profileCount = 5 + Math.floor(Math.random() * 6); // 5-10
    
    for (let i = 0; i < profileCount; i++) {
      const name = generateRandomName();
      const username = generateUsername(name, i);
      const businessName = generateBusinessName(pathInfo.subcategory);
      const sellerType = sellerTypes[Math.floor(Math.random() * sellerTypes.length)];
      
      // Generate bio based on subcategory
      const bio = `Specializing in ${pathInfo.subcategory.toLowerCase()}. Passionate about quality and customer satisfaction.`;
      
      // Generate description
      const description = `We offer premium ${pathInfo.subcategory.toLowerCase()} with a focus on quality and innovation. Our products are carefully crafted to meet the highest standards.`;
      
      const profile: TestProfile = {
        id: `test-profile-${profileIdCounter++}`,
        username,
        display_name: name,
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        bio,
        location: locations[Math.floor(Math.random() * locations.length)],
        category_path: pathInfo.fullPath,
        subcategory_name: pathInfo.subcategory,
        seller_type: sellerType,
        business_name: businessName,
        description,
        rating: 3.5 + Math.random() * 1.5, // 3.5-5.0
        total_sales: Math.floor(Math.random() * 10000) + 10,
        response_time: responseTimes[Math.floor(Math.random() * responseTimes.length)],
        verified: Math.random() > 0.6 // 40% verified
      };
      
      profiles.push(profile);
      
      // Generate 4-7 posts per profile
      const postCount = 4 + Math.floor(Math.random() * 4); // 4-7
      const postTypes: Array<'text' | 'image' | 'product_review' | 'status_update' | 'purchase_share'> = [
        'text', 'image', 'product_review', 'status_update', 'purchase_share'
      ];
      
      for (let j = 0; j < postCount; j++) {
        const postType = postTypes[Math.floor(Math.random() * postTypes.length)];
        const templates = postTemplates[postType] || postTemplates.text;
        const content = templates[Math.floor(Math.random() * templates.length)];
        
        const post: TestPost = {
          user_id: profile.id,
          type: postType,
          content,
          visibility: Math.random() > 0.8 ? 'followers' : 'public', // 80% public
        };
        
        // Add images for image posts
        if (postType === 'image' || postType === 'product_review') {
          const imageCount = 1 + Math.floor(Math.random() * 3); // 1-3 images
          post.image_urls = Array.from({ length: imageCount }, () => 
            imageUrls[Math.floor(Math.random() * imageUrls.length)]
          );
        }
        
        posts.push(post);
      }
    }
  }
  
  return { profiles, posts };
}

// Export function to get SQL insert statements
export function generateSQLInserts(): string {
  const { profiles, posts } = generateTestProfiles();
  const sql: string[] = [];
  
  // Note: These are test profiles that need to be linked to actual auth.users
  // In production, you would need to create auth users first, then profiles
  
  sql.push('-- Test Profiles and Posts Data');
  sql.push('-- Note: This requires auth.users to exist first');
  sql.push('');
  
  // Generate profile inserts (assuming profiles table structure)
  sql.push('-- Insert Test Profiles');
  for (const profile of profiles) {
    sql.push(`INSERT INTO public.profiles (id, username, display_name, avatar_url, bio, location, created_at) VALUES`);
    sql.push(`  ('${profile.id}', '${profile.username}', '${profile.display_name}', '${profile.avatar_url}', '${profile.bio.replace(/'/g, "''")}', '${profile.location}', now());`);
  }
  
  sql.push('');
  sql.push('-- Insert Seller Profiles');
  for (const profile of profiles) {
    const categoryPathArray = profile.category_path.map(p => `'${p.replace(/'/g, "''")}'`).join(', ');
    sql.push(`INSERT INTO public.seller_profiles (profile_id, seller_type, category_path, subcategory_name, business_name, description, rating, total_sales, response_time, verified, created_at) VALUES`);
    sql.push(`  ('${profile.id}', '${profile.seller_type}', ARRAY[${categoryPathArray}], '${profile.subcategory_name.replace(/'/g, "''")}', '${profile.business_name.replace(/'/g, "''")}', '${profile.description.replace(/'/g, "''")}', ${profile.rating.toFixed(2)}, ${profile.total_sales}, '${profile.response_time}', ${profile.verified}, now());`);
  }
  
  sql.push('');
  sql.push('-- Insert Posts');
  for (const post of posts) {
    const imageUrlsArray = post.image_urls 
      ? post.image_urls.map(url => `'${url}'`).join(', ')
      : '';
    const imageUrlsSQL = imageUrlsArray ? `ARRAY[${imageUrlsArray}]` : `ARRAY[]::TEXT[]`;
    
    sql.push(`INSERT INTO public.posts (user_id, type, content, image_urls, visibility, created_at) VALUES`);
    sql.push(`  ('${post.user_id}', '${post.type}', '${post.content.replace(/'/g, "''")}', ${imageUrlsSQL}, '${post.visibility}', now() - (random() * interval '30 days'));`);
  }
  
  return sql.join('\n');
}

