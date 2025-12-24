// Comprehensive Category and Entity Seeder
// Run with: node --env-file=.env src/scripts/seed-categories.js

import { createClient } from '@supabase/supabase-js'
import { faker } from '@faker-js/faker'

// Load from environment
const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase URL or key.')
  console.error('Set VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env')
  console.error('')
  console.error('Example .env:')
  console.error('VITE_SUPABASE_URL=http://127.0.0.1:54321')
  console.error('SUPABASE_SERVICE_ROLE_KEY=your-service-role-key')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

console.log('Connected to:', supabaseUrl)

// ===============================
// CATEGORY MAPPINGS
// ===============================

const PRODUCT_CATEGORIES = [
  { path: 'electronics', name: 'Electronics' },
  { path: 'electronics.smartphones', name: 'Smartphones' },
  { path: 'electronics.laptops-computers', name: 'Laptops & Computers' },
  { path: 'electronics.audio-headphones', name: 'Audio & Headphones' },
  { path: 'fashion-apparel', name: 'Fashion & Apparel' },
  { path: 'fashion-apparel.men', name: 'Men' },
  { path: 'fashion-apparel.women', name: 'Women' },
  { path: 'fashion-apparel.shoes', name: 'Shoes' },
  { path: 'home-living', name: 'Home & Living' },
  { path: 'home-living.furniture', name: 'Furniture' },
  { path: 'home-living.decor', name: 'Decor' },
  { path: 'gaming', name: 'Gaming' },
  { path: 'gaming.consoles', name: 'Consoles' },
  { path: 'gaming.gaming-accessories', name: 'Gaming Accessories' },
  { path: 'collectibles', name: 'Collectibles' },
  { path: 'collectibles.trading-cards', name: 'Trading Cards' },
  { path: 'beauty-health', name: 'Beauty & Health' },
  { path: 'beauty-health.skincare', name: 'Skincare' },
]

const SERVICE_CATEGORIES = [
  { path: 'design-branding', name: 'Design & Branding' },
  { path: 'design-branding.logo-design', name: 'Logo Design' },
  { path: 'design-branding.ui-ux-design', name: 'UI/UX Design' },
  { path: 'programming-tech', name: 'Programming & Tech' },
  { path: 'programming-tech.web-development', name: 'Web Development' },
  { path: 'programming-tech.mobile-apps', name: 'Mobile Apps' },
  { path: 'marketing-seo', name: 'Marketing & SEO' },
  { path: 'marketing-seo.social-media', name: 'Social Media' },
  { path: 'video-animation', name: 'Video & Animation' },
  { path: 'video-animation.video-editing', name: 'Video Editing' },
]

const CONTENT_CATEGORIES = [
  { path: 'reviews', name: 'Reviews' },
  { path: 'tutorials', name: 'Tutorials' },
  { path: 'unboxing', name: 'Unboxing' },
  { path: 'tips-hacks', name: 'Tips & Hacks' },
  { path: 'comparisons', name: 'Comparisons' },
]

// ===============================
// TAG SUGGESTIONS BY CATEGORY
// ===============================

const TAG_SUGGESTIONS = {
  electronics: ['tech-gadget', 'wireless', 'smart-home', 'portable', 'rechargeable'],
  'fashion-apparel': ['streetwear', 'casual', 'formal', 'athleisure', 'vintage'],
  'home-living': ['minimalist', 'modern', 'rustic', 'eco-friendly', 'handmade'],
  gaming: ['gaming', 'rgb', 'ergonomic', 'pro-gaming', 'wireless'],
  collectibles: ['limited-edition', 'vintage', 'rare', 'signed', 'mint-condition'],
  'beauty-health': ['organic', 'natural', 'vegan', 'cruelty-free', 'premium'],
  services: ['fast-delivery', 'top-rated', 'verified', 'unlimited-revisions', 'quick-response'],
  content: ['tutorial', 'review', 'unboxing', 'comparison', 'first-look'],
}

const COMMON_TAGS = [
  'bestseller', 'new-arrival', 'sale', 'free-shipping', 'handmade',
  'eco-friendly', 'premium', 'budget-friendly', 'customizable', 'gift-ready'
]

// ===============================
// PRODUCT TEMPLATES
// ===============================

const PRODUCT_TEMPLATES = {
  'electronics.smartphones': [
    { title: 'Premium Smartphone Pro Max', price: [699, 1299] },
    { title: 'Budget Android Phone', price: [199, 399] },
    { title: 'Compact 5G Phone', price: [449, 649] },
  ],
  'electronics.laptops-computers': [
    { title: 'Gaming Laptop RTX Edition', price: [1299, 2499] },
    { title: 'Ultra-thin Business Laptop', price: [899, 1599] },
    { title: 'Desktop PC Custom Build', price: [799, 1999] },
  ],
  'electronics.audio-headphones': [
    { title: 'Wireless Noise-Canceling Headphones', price: [199, 399] },
    { title: 'Studio Monitor Headphones', price: [149, 299] },
    { title: 'True Wireless Earbuds', price: [79, 199] },
  ],
  'fashion-apparel.men': [
    { title: 'Premium Cotton T-Shirt', price: [29, 59] },
    { title: 'Slim Fit Chinos', price: [49, 89] },
    { title: 'Leather Jacket', price: [199, 399] },
  ],
  'fashion-apparel.women': [
    { title: 'Floral Summer Dress', price: [49, 99] },
    { title: 'High-Waist Jeans', price: [59, 99] },
    { title: 'Cashmere Sweater', price: [129, 249] },
  ],
  'home-living.furniture': [
    { title: 'Minimalist Desk', price: [199, 499] },
    { title: 'Ergonomic Office Chair', price: [249, 599] },
    { title: 'Mid-Century Sofa', price: [799, 1499] },
  ],
  'gaming.gaming-accessories': [
    { title: 'RGB Mechanical Keyboard', price: [99, 199] },
    { title: 'Gaming Mouse 16000 DPI', price: [49, 99] },
    { title: 'Gaming Headset 7.1 Surround', price: [79, 149] },
  ],
  'collectibles.trading-cards': [
    { title: 'Rare Holographic Card', price: [49, 299] },
    { title: 'Sealed Booster Box', price: [99, 199] },
    { title: 'Graded Mint Card', price: [199, 999] },
  ],
}

// ===============================
// SERVICE TEMPLATES
// ===============================

const SERVICE_TEMPLATES = {
  'design-branding.logo-design': [
    { title: 'Professional Logo Design', price: [99, 299], delivery: [3, 7] },
    { title: 'Brand Identity Package', price: [299, 599], delivery: [7, 14] },
  ],
  'design-branding.ui-ux-design': [
    { title: 'Mobile App UI Design', price: [499, 999], delivery: [7, 14] },
    { title: 'Website UI/UX Redesign', price: [599, 1499], delivery: [14, 21] },
  ],
  'programming-tech.web-development': [
    { title: 'Custom WordPress Website', price: [499, 1499], delivery: [7, 21] },
    { title: 'React/Next.js Web App', price: [999, 2999], delivery: [14, 30] },
  ],
  'programming-tech.mobile-apps': [
    { title: 'iOS App Development', price: [1999, 4999], delivery: [30, 60] },
    { title: 'Cross-Platform App', price: [2499, 5999], delivery: [30, 45] },
  ],
  'marketing-seo.social-media': [
    { title: 'Social Media Management', price: [299, 699], delivery: [30, 30] },
    { title: 'Instagram Growth Package', price: [199, 499], delivery: [30, 30] },
  ],
  'video-animation.video-editing': [
    { title: 'YouTube Video Editing', price: [49, 149], delivery: [2, 5] },
    { title: 'Professional Commercial Edit', price: [199, 499], delivery: [5, 10] },
  ],
}

// ===============================
// HELPER FUNCTIONS
// ===============================

function getRandomPrice([min, max]) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(2))
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function getRandomTags(categoryPath) {
  const basePath = categoryPath.split('.')[0]
  const categoryTags = TAG_SUGGESTIONS[basePath] || TAG_SUGGESTIONS.services
  const selectedCategoryTags = faker.helpers.arrayElements(categoryTags, getRandomInt(2, 4))
  const selectedCommonTags = faker.helpers.arrayElements(COMMON_TAGS, getRandomInt(1, 3))
  return [...new Set([...selectedCategoryTags, ...selectedCommonTags])]
}

function generateProductDescription(title, category) {
  const features = [
    'Premium quality materials',
    'Fast shipping available',
    'Satisfaction guaranteed',
    'Limited time offer',
    'Top-rated by customers',
    '1-year warranty included',
    'Easy returns',
    'Gift wrapping available',
  ]
  const selectedFeatures = faker.helpers.arrayElements(features, 3)
  
  return `${faker.commerce.productDescription()}\n\n` +
    `✓ ${selectedFeatures.join('\n✓ ')}\n\n` +
    `Shop with confidence - we're a verified seller with excellent ratings!`
}

function generateServiceDescription(title) {
  return `${faker.company.catchPhrase()}\n\n` +
    `What you'll get:\n` +
    `• ${faker.lorem.sentence()}\n` +
    `• ${faker.lorem.sentence()}\n` +
    `• ${faker.lorem.sentence()}\n\n` +
    `I have ${getRandomInt(3, 10)}+ years of experience and have completed ${getRandomInt(50, 500)}+ projects.`
}

// ===============================
// SEEDING FUNCTIONS
// ===============================

async function getOrCreateUsers(count = 10) {
  console.log('Fetching existing users...')
  const { data: existing, error } = await supabase
    .from('profiles')
    .select('id')
    .limit(count)

  if (error) {
    console.error('Error fetching users:', error.message)
    return []
  }

  if (existing && existing.length >= 1) {
    console.log(`Found ${existing.length} users`)
    return existing.map(p => p.id)
  }

  console.log('No users found. Please create users first via the app.')
  return []
}

async function seedProducts(userIds) {
  if (userIds.length === 0) {
    console.log('Skipping products - no users available')
    return 0
  }
  
  console.log('Seeding products...')
  
  const products = []
  
  for (const [categoryPath, templates] of Object.entries(PRODUCT_TEMPLATES)) {
    for (const template of templates) {
      for (let i = 0; i < getRandomInt(2, 4); i++) {
        const sellerId = faker.helpers.arrayElement(userIds)
        const price = getRandomPrice(template.price)
        
        products.push({
          seller_id: sellerId,
          title: `${template.title} ${faker.commerce.productAdjective()}`,
          description: generateProductDescription(template.title, categoryPath),
          price,
          currency: 'USD',
          category_path: categoryPath,
          stock_quantity: getRandomInt(5, 100),
          is_available: true,
          type: 'physical',
          condition: faker.helpers.arrayElement(['new', 'used', 'refurbished', 'handmade']),
          images: [faker.image.urlLoremFlickr({ category: 'product' })],
          tags: getRandomTags(categoryPath),
          status: 'active',
          seo_title: `Buy ${template.title} | Best Prices`,
          seo_description: `Shop ${template.title} at competitive prices. Free shipping available.`,
        })
      }
    }
  }

  const { error } = await supabase.from('products').insert(products)
  if (error) {
    console.error('Error seeding products:', error.message)
    return 0
  }
  
  console.log(`✓ Seeded ${products.length} products`)
  return products.length
}

async function seedServices(userIds) {
  if (userIds.length === 0) {
    console.log('Skipping services - no users available')
    return 0
  }
  
  console.log('Seeding services...')
  
  const services = []
  
  for (const [categoryPath, templates] of Object.entries(SERVICE_TEMPLATES)) {
    for (const template of templates) {
      for (let i = 0; i < getRandomInt(2, 3); i++) {
        const sellerId = faker.helpers.arrayElement(userIds)
        
        services.push({
          seller_id: sellerId,
          title: `${template.title} - ${faker.company.buzzAdjective()}`,
          description: generateServiceDescription(template.title),
          category_path: categoryPath,
          starting_price: getRandomPrice(template.price),
          currency: 'USD',
          delivery_days: getRandomInt(template.delivery[0], template.delivery[1]),
          revisions_included: getRandomInt(1, 5),
          features: [
            faker.lorem.sentence(),
            faker.lorem.sentence(),
            faker.lorem.sentence(),
          ],
          requirements: [
            'Project brief',
            'Reference materials',
            'Timeline expectations',
          ],
          images: [faker.image.urlLoremFlickr({ category: 'business' })],
          status: 'active',
        })
      }
    }
  }

  const { error } = await supabase.from('services').insert(services)
  if (error) {
    console.error('Error seeding services:', error.message)
    return 0
  }
  
  console.log(`✓ Seeded ${services.length} services`)
  return services.length
}

async function seedPosts(userIds) {
  if (userIds.length === 0) {
    console.log('Skipping posts - no users available')
    return 0
  }
  
  console.log('Seeding content posts...')
  
  const posts = []
  
  for (const category of CONTENT_CATEGORIES) {
    for (let i = 0; i < getRandomInt(3, 6); i++) {
      const userId = faker.helpers.arrayElement(userIds)
      
      posts.push({
        user_id: userId,
        content: faker.lorem.paragraphs(2),
        images: [faker.image.urlLoremFlickr({ category: 'technology' })],
        type: faker.helpers.arrayElement(['post', 'review', 'promotion']),
        visibility: 'public',
        tags: getRandomTags('content'),
      })
    }
  }

  const { error } = await supabase.from('posts').insert(posts)
  if (error) {
    console.error('Error seeding posts:', error.message)
    return 0
  }
  
  console.log(`✓ Seeded ${posts.length} posts`)
  return posts.length
}

async function seedAuctions(userIds) {
  console.log('Seeding auctions...')
  
  // First get some products to auction
  const { data: products, error: fetchError } = await supabase
    .from('products')
    .select('id, seller_id, price')
    .eq('status', 'active')
    .limit(20)

  if (fetchError || !products || products.length === 0) {
    console.log('No products found for auctions')
    return 0
  }

  const auctions = products.slice(0, 8).map(product => {
    const startTime = faker.date.soon({ days: 1 })
    const endTime = new Date(startTime.getTime() + getRandomInt(3, 7) * 24 * 60 * 60 * 1000)
    
    return {
      product_id: product.id,
      seller_id: product.seller_id,
      starting_price: product.price * 0.5,
      current_price: product.price * 0.5,
      min_increment: Math.max(1, product.price * 0.05),
      currency: 'USD',
      start_time: startTime.toISOString(),
      end_time: endTime.toISOString(),
      status: 'active',
    }
  })

  const { error } = await supabase.from('auctions').insert(auctions)
  if (error) {
    console.error('Error seeding auctions:', error.message)
    return 0
  }
  
  console.log(`✓ Seeded ${auctions.length} auctions`)
  return auctions.length
}

// ===============================
// MAIN SEED FUNCTION
// ===============================

async function main() {
  console.log('')
  console.log('========================================')
  console.log('Starting comprehensive seed...')
  console.log('========================================')
  console.log('')
  
  // Get users
  const userIds = await getOrCreateUsers(10)
  
  if (userIds.length === 0) {
    console.log('')
    console.log('⚠️  No users found.')
    console.log('Please create at least one user account via the app first.')
    console.log('')
    return
  }

  // Seed all entities
  const productCount = await seedProducts(userIds)
  const serviceCount = await seedServices(userIds)
  const postCount = await seedPosts(userIds)
  const auctionCount = await seedAuctions(userIds)

  console.log('')
  console.log('========================================')
  console.log('✓ Seed Complete!')
  console.log('========================================')
  console.log(`Products: ${productCount}`)
  console.log(`Services: ${serviceCount}`)
  console.log(`Posts:    ${postCount}`)
  console.log(`Auctions: ${auctionCount}`)
  console.log('')
}

main().catch(err => {
  console.error('Seed failed:', err.message)
  process.exit(1)
})

