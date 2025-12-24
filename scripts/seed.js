// scripts/seed.js
import dotenv from 'dotenv'
import { readFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// ================================
// LOAD ENV
// ================================
try {
  dotenv.config({ path: '.env' })
} catch {
  try {
    dotenv.config({ path: join(__dirname, '..', '.env') })
  } catch {
    try {
      const envContent = readFileSync(join(__dirname, '..', '.env'), 'utf8')
      envContent.split('\n').forEach((line) => {
        const [key, ...valueParts] = line.split('=')
        if (!key || valueParts.length === 0) return
        const value = valueParts.join('=').trim()
        if (value) process.env[key.trim()] = value.replace(/^["']|["']$/g, '')
      })
    } catch (e) {
      console.error('Could not load .env:', e.message)
    }
  }
}

import { createClient } from '@supabase/supabase-js'
import { faker } from '@faker-js/faker'

// ================================
// VALIDATE ENV
// ================================
if (!process.env.SUPABASE_URL) {
  console.error('Missing SUPABASE_URL')
  process.exit(1)
}
if (!process.env.SUPABASE_SERVICE_ROLE) {
  console.error('Missing SUPABASE_SERVICE_ROLE')
  process.exit(1)
}

// ================================
// INIT SUPABASE CLIENT
// ================================
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE,
  { auth: { persistSession: false } }
)

// ================================
// CONSTANTS
// ================================
const TABLE_PROFILES = 'profiles'
const TABLE_PRODUCTS = 'products'
const TABLE_POSTS = 'posts'
const TABLE_CATEGORIES = 'categories'

const USER_TYPES = [
  { type: 'buyer', weight: 0.4 },
  { type: 'seller', weight: 0.5 },
  { type: 'admin', weight: 0.1 },
]

const PRODUCT_TYPES = ['physical', 'digital', 'service']
const PRODUCT_CONDITIONS = ['new', 'used', 'refurbished', 'handmade']
const POST_TYPES = ['post', 'review', 'promotion', 'announcement']

// ================================
// HELPER FUNCTIONS
// ================================
function pickUserType() {
  const r = Math.random()
  let acc = 0
  for (const t of USER_TYPES) {
    acc += t.weight
    if (r <= acc) return t.type
  }
  return 'buyer'
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// ================================
// FETCH CATEGORIES
// ================================
async function fetchCategories() {
  const { data, error } = await supabase
    .from(TABLE_CATEGORIES)
    .select('path, level')
    .eq('is_active', true)
    .gte('level', 2)
  
  if (error) {
    console.error('Failed to fetch categories:', error.message)
    return []
  }
  
  return data || []
}

// ================================
// CREATE PROFILE WITH PRODUCTS
// ================================
async function createProfileWithProducts(categories) {
  const userType = pickUserType()
  const username = faker.internet
    .username()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
  const email = `${username}@demo.com`
  const displayName = faker.person.fullName()
  const bio = faker.lorem.sentences(2)

  // Create auth user
  const password = faker.internet.password({ length: 12 })
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    user_metadata: { username, display_name: displayName },
  })

  if (authError) {
    console.error(`Auth user error (${username}):`, authError.message)
    return null
  }

  const profileId = authData.user.id

  // Create profile row
  const { error: profileErr } = await supabase.from(TABLE_PROFILES).insert({
    id: profileId,
    username,
    display_name: displayName,
    bio,
    avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
    user_type: userType,
    role: userType === 'admin' ? 'admin' : 'user',
  })

  if (profileErr) {
    console.error(`Profile error (${username}):`, profileErr.message)
    return null
  }

  // Create products for sellers
  if (userType === 'seller' && categories.length > 0) {
    const productsToCreate = randomInt(2, 8)
    
    for (let i = 0; i < productsToCreate; i++) {
      const category = faker.helpers.arrayElement(categories)
      const productType = faker.helpers.arrayElement(PRODUCT_TYPES)
      const condition = faker.helpers.arrayElement(PRODUCT_CONDITIONS)
      
      const { error: productError } = await supabase.from(TABLE_PRODUCTS).insert({
        seller_id: profileId,
        title: faker.commerce.productName(),
        description: faker.commerce.productDescription(),
        price: Number(faker.commerce.price({ min: 10, max: 500 })),
        currency: 'USD',
        type: productType,
        condition: condition,
        category_path: category.path,
        images: [faker.image.url()],
        stock_quantity: productType === 'service' ? 0 : randomInt(1, 100),
        is_available: true,
        status: 'active',
        tags: faker.helpers.arrayElements(['trending', 'new', 'sale', 'featured'], randomInt(0, 2)),
      })

      if (productError) {
        console.error(`Product error for ${username}:`, productError.message)
      }
    }
  }

  // Create posts
  const postsToCreate = randomInt(1, 4)
  for (let i = 0; i < postsToCreate; i++) {
    const postType = faker.helpers.arrayElement(POST_TYPES)
    
    const { error: postError } = await supabase.from(TABLE_POSTS).insert({
      user_id: profileId,
      content: faker.lorem.paragraph(),
      images: Array.from({ length: randomInt(0, 3) }, () => faker.image.url()),
      type: postType,
      visibility: 'public',
    })

    if (postError) {
      console.error(`Post error for ${username}:`, postError.message)
    }
  }

  return profileId
}

// ================================
// ADD INTERACTIONS
// ================================
async function addInteractions(profileIds) {
  // Follows - use correct column name: following_id
  for (const id of profileIds) {
    const followCount = randomInt(3, 10)
    const others = profileIds
      .filter((x) => x !== id)
      .sort(() => 0.5 - Math.random())
      .slice(0, followCount)

    for (const target of others) {
      await supabase.from('follows').upsert({
        follower_id: id,
        following_id: target, // Fixed: was 'followed_id'
      }, { onConflict: 'follower_id,following_id' })
    }
  }

  // Fetch posts
  const { data: posts } = await supabase.from(TABLE_POSTS).select('id, user_id')
  if (!posts) return

  // Likes
  for (const post of posts) {
    const likeCount = randomInt(0, 8)
    const likers = profileIds
      .filter((id) => id !== post.user_id)
      .sort(() => 0.5 - Math.random())
      .slice(0, likeCount)

    for (const liker of likers) {
      await supabase.from('post_likes').upsert({
        post_id: post.id,
        user_id: liker,
      }, { onConflict: 'post_id,user_id' })
    }
  }

  // Comments
  for (const post of posts) {
    const commentCount = randomInt(0, 3)
    for (let i = 0; i < commentCount; i++) {
      const commenter = faker.helpers.arrayElement(
        profileIds.filter((id) => id !== post.user_id)
      )
      if (commenter) {
        await supabase.from('post_comments').insert({
          post_id: post.id,
          user_id: commenter,
          content: faker.lorem.sentences(1),
        })
      }
    }
  }
}

// ================================
// MAIN
// ================================
async function main() {
  const totalProfiles = 50
  const created = []

  // Fetch existing categories
  const categories = await fetchCategories()
  
  if (categories.length === 0) {
    console.error('No categories found. Please run category seed first.')
    process.exit(1)
  }

  for (let i = 0; i < totalProfiles; i++) {
    const id = await createProfileWithProducts(categories)
    if (id) created.push(id)
    
    if ((i + 1) % 10 === 0) {
      console.info(`Progress: ${i + 1}/${totalProfiles} profiles created`)
    }
  }

  await addInteractions(created)

  console.info(`Seeding completed: ${created.length} profiles created`)
  process.exit(0)
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
