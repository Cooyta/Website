import { createClient } from '@supabase/supabase-js'
import { faker } from '@faker-js/faker'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321'
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
})

// Sample category data for seeding
const SAMPLE_CATEGORIES = [
  { path: 'art_crafts.painting_drawing.acrylic_paints.professional_acrylics', name: 'Professional Acrylics' },
  { path: 'art_crafts.painting_drawing.oil_paints.professional_oils', name: 'Professional Oils' },
  { path: 'art_crafts.sculpture.clay_sculpture.polymer_clay', name: 'Polymer Clay' },
  { path: 'art_crafts.textile_arts.embroidery.hand_embroidery', name: 'Hand Embroidery' },
  { path: 'jewelry_accessories.necklaces.silver_jewelry.sterling_silver', name: 'Sterling Silver' },
  { path: 'jewelry_accessories.earrings.gemstone_jewelry.diamond_studs', name: 'Diamond Studs' },
  { path: 'clothing_shoes.womens_clothing.dresses.summer_dresses', name: 'Summer Dresses' },
  { path: 'home_living.decor.wall_art.canvas_art', name: 'Canvas Art' },
  { path: 'electronics_gadgets.mobile_accessories.phone_cases.custom_cases', name: 'Custom Cases' },
]

// Generate sample users
function generateUsers(count = 10) {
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
function generateProducts(users, categories, count = 20) {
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

// Main seeding function
async function seedDatabase() {
  try {
    console.log('🌱 Starting comprehensive database seeding...')

    // Generate data
    console.log('📊 Generating sample data...')
    const users = generateUsers(10)
    const products = generateProducts(users, SAMPLE_CATEGORIES, 20)

    console.log(`📈 Generated: ${users.length} users, ${products.length} products`)

    // Insert users (skip auth users creation for now)
    console.log('👥 Inserting users...')
    let userCount = 0
    for (const user of users) {
      try {
        const { error } = await supabase
          .from('profiles')
          .insert(user)
        if (error) {
          console.error('User insert error:', error.message)
        } else {
          userCount++
        }
      } catch (err) {
        console.error('User creation failed:', err)
      }
    }
    console.log(`✅ Inserted ${userCount} users`)

    // Insert products
    console.log('📦 Inserting products...')
    let productCount = 0
    for (const product of products) {
      try {
        const { error } = await supabase
          .from('products')
          .insert(product)
        if (error) {
          console.error('Product insert error:', error.message)
        } else {
          productCount++
        }
      } catch (err) {
        console.error('Product creation failed:', err)
      }
    }
    console.log(`✅ Inserted ${productCount} products`)

    console.log('✅ Database seeding completed!')

  } catch (error) {
    console.error('❌ Seeding failed:', error)
  }
}

seedDatabase()