#!/usr/bin/env node

// Comprehensive Bor Platform Seeding Script v2
// Updated for new comprehensive schema with 4-layer categorization

import { createClient } from '@supabase/supabase-js'
import { faker } from '@faker-js/faker'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL || 'http://127.0.0.1:54321'
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE || process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
})

// Sample category data for seeding
const SAMPLE_CATEGORIES = [
  // Art & Crafts
  { path: 'art_crafts.painting_drawing.acrylic_paints.professional_acrylics', name: 'Professional Acrylics' },
  { path: 'art_crafts.painting_drawing.oil_paints.professional_oils', name: 'Professional Oils' },
  { path: 'art_crafts.sculpture.clay_sculpture.polymer_clay', name: 'Polymer Clay' },
  { path: 'art_crafts.textile_arts.embroidery.hand_embroidery', name: 'Hand Embroidery' },

  // Jewelry & Accessories
  { path: 'jewelry_accessories.necklaces.silver_jewelry.sterling_silver', name: 'Sterling Silver' },
  { path: 'jewelry_accessories.earrings.gemstone_jewelry.diamond_studs', name: 'Diamond Studs' },
  { path: 'jewelry_accessories.bracelets.beaded_jewelry.crystal_beads', name: 'Crystal Beads' },

  // Clothing & Shoes
  { path: 'clothing_shoes.womens_clothing.dresses.summer_dresses', name: 'Summer Dresses' },
  { path: 'clothing_shoes.mens_clothing.shirts.casual_shirts', name: 'Casual Shirts' },
  { path: 'clothing_shoes.shoes.sneakers.running_shoes', name: 'Running Shoes' },

  // Home & Living
  { path: 'home_living.decor.wall_art.canvas_art', name: 'Canvas Art' },
  { path: 'home_living.furniture.tables.dining_tables', name: 'Dining Tables' },
  { path: 'home_living.bedding.quilts.handmade_quilts', name: 'Handmade Quilts' },

  // Electronics & Gadgets
  { path: 'electronics_gadgets.mobile_accessories.phone_cases.custom_cases', name: 'Custom Cases' },
  { path: 'electronics_gadgets.audio_equipment.headphones.wireless_headphones', name: 'Wireless Headphones' },

  // Beauty & Personal Care
  { path: 'beauty_personal_care.skincare.natural_soaps.artisanal_soaps', name: 'Artisanal Soaps' },
  { path: 'beauty_personal_care.hair_care.shampoos.natural_shampoos', name: 'Natural Shampoos' },
]

// Generate sample users
function generateUsers(count = 50) {
  const users = []
  for (let i = 0; i < count; i++) {
    const isSeller = faker.datatype.boolean()
    users.push({
      id: faker.string.uuid(),
      username: faker.internet.username(),
      display_name: faker.person.fullName(),
      bio: faker.lorem.sentences(2),
      location: faker.location.city() + ', ' + faker.location.country(),
      website: faker.datatype.boolean() ? faker.internet.url() : null,
      avatar_url: faker.image.avatar(),
      user_type: isSeller ? 'seller' : 'buyer',
      role: isSeller ? 'seller' : 'user',
      seller_verified: isSeller && faker.datatype.boolean(),
      seller_rating: isSeller ? faker.number.float({ min: 3.0, max: 5.0 }) : 0,
      seller_level: isSeller ? faker.number.int({ min: 1, max: 5 }) : 1,
      email_verified: faker.datatype.boolean(),
      phone_verified: faker.datatype.boolean(),
    })
  }
  return users
}

// Generate sample products
function generateProducts(users, categories, count = 200) {
  const products = []
  const sellerUsers = users.filter(u => u.user_type === 'seller')

  for (let i = 0; i < count; i++) {
    const seller = faker.helpers.arrayElement(sellerUsers)
    const category = faker.helpers.arrayElement(categories)

    products.push({
      seller_id: (seller as unknown).id,
      title: faker.commerce.productName(),
      description: faker.lorem.paragraphs(2),
      price: faker.number.float({ min: 5, max: 500 }),
      currency: 'USD',
      category_path: (category as unknown).path,
      stock_quantity: faker.number.int({ min: 1, max: 100 }),
      is_available: faker.datatype.boolean(),
      type: faker.helpers.arrayElement(['physical', 'digital', 'service']),
      condition: faker.helpers.arrayElement(['new', 'used', 'refurbished', 'handmade']),
      material: faker.helpers.arrayElement(['Wood', 'Metal', 'Fabric', 'Ceramic', 'Glass', 'Plastic', null]),
      weight: faker.datatype.boolean() ? faker.number.float({ min: 0.1, max: 10 }) : null,
      dimensions: faker.datatype.boolean() ? {
        length: faker.number.float({ min: 1, max: 50 }),
        width: faker.number.float({ min: 1, max: 50 }),
        height: faker.number.float({ min: 1, max: 50 }),
        unit: 'cm'
      } : null,
      images: Array.from({ length: faker.number.int({ min: 1, max: 5 }) }, () => faker.image.url()),
      videos: faker.datatype.boolean() ? [faker.internet.url()] : [],
      attributes: {
        color: faker.color.human(),
        size: faker.helpers.arrayElement(['S', 'M', 'L', 'XL', null]),
        brand: faker.company.name()
      },
      tags: faker.helpers.arrayElements(['handmade', 'vintage', 'custom', 'premium', 'eco-friendly', 'limited-edition'], faker.number.int({ min: 1, max: 3 })),
      status: faker.helpers.arrayElement(['draft', 'active', 'paused']),
    })
  }
  return products
}

// Generate sample posts
function generatePosts(users, products, count = 150) {
  const posts = []

  for (let i = 0; i < count; i++) {
    const user = faker.helpers.arrayElement(users)
    const hasProduct = faker.datatype.boolean()
    const product = hasProduct ? faker.helpers.arrayElement(products) : null

    posts.push({
      user_id: (user as unknown).id,
      content: faker.lorem.paragraphs(faker.number.int({ min: 1, max: 3 })),
      images: faker.datatype.boolean() ? Array.from({ length: faker.number.int({ min: 1, max: 3 }) }, () => faker.image.url()) : [],
      type: faker.helpers.arrayElement(['post', 'review', 'promotion', 'announcement']),
      visibility: faker.helpers.arrayElement(['public', 'followers', 'private']),
      product_id: (product as unknown)?.id || null,
      location: faker.datatype.boolean() ? faker.location.city() : null,
      tags: faker.helpers.arrayElements(['art', 'crafts', 'handmade', 'vintage', 'sale', 'new-arrival'], faker.number.int({ min: 0, max: 3 })),
    })
  }
  return posts
}

// Generate sample reviews
function generateReviews(users, products, count = 100) {
  const reviews = []

  for (let i = 0; i < count; i++) {
    const user = faker.helpers.arrayElement(users.filter(u => u.user_type === 'buyer'))
    const product = faker.helpers.arrayElement(products)

    reviews.push({
      user_id: (user as unknown).id,
      product_id: (product as unknown).id,
      rating: faker.number.int({ min: 1, max: 5 }),
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(faker.number.int({ min: 1, max: 2 })),
      pros: faker.helpers.arrayElements(['Great quality', 'Fast shipping', 'Beautiful design', 'Good value'], faker.number.int({ min: 0, max: 2 })),
      cons: faker.helpers.arrayElements(['Slight defect', 'Late delivery', 'Not as described'], faker.number.int({ min: 0, max: 1 })),
      verified_purchase: faker.datatype.boolean(),
    })
  }
  return reviews
}

// Main seeding function
async function seedDatabase() {
  try {
    console.log('🌱 Starting comprehensive database seeding...')

    // Generate data
    console.log('📊 Generating sample data...')
    const users = generateUsers(50)
    const products = generateProducts(users, SAMPLE_CATEGORIES, 200)
    const posts = generatePosts(users, products, 150)
    const reviews = generateReviews(users, products, 100)

    console.log(`📈 Generated: ${users.length} users, ${products.length} products, ${posts.length} posts, ${reviews.length} reviews`)

    // Insert users (skip auth users creation for now)
    console.log('👥 Inserting users...')
    for (const user of users) {
      try {
        const { error } = await supabase
          .from('profiles')
          .insert(user)
        if (error) console.error('User insert error:', error)
      } catch (err) {
        console.error('User creation failed:', err)
      }
    }

    // Insert products
    console.log('📦 Inserting products...')
    for (const product of products) {
      try {
        const { error } = await supabase
          .from('products')
          .insert(product)
        if (error) console.error('Product insert error:', error)
      } catch (err) {
        console.error('Product creation failed:', err)
      }
    }

    // Insert posts
    console.log('📝 Inserting posts...')
    for (const post of posts) {
      try {
        const { error } = await supabase
          .from('posts')
          .insert(post)
        if (error) console.error('Post insert error:', error)
      } catch (err) {
        console.error('Post creation failed:', err)
      }
    }

    // Insert reviews
    console.log('⭐ Inserting reviews...')
    for (const review of reviews) {
      try {
        const { error } = await supabase
          .from('reviews')
          .insert(review)
        if (error) console.error('Review insert error:', error)
      } catch (err) {
        console.error('Review creation failed:', err)
      }
    }

    console.log('✅ Database seeding completed!')
    console.log('🎯 Next steps:')
    console.log('1. Run trending score calculations')
    console.log('2. Generate user interactions')
    console.log('3. Create sample orders and conversations')

  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

// Run seeding
seedDatabase()