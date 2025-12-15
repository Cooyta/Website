import { createClient } from '@supabase/supabase-js'
import { faker } from '@faker-js/faker'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321'
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
})

// Simple demo data seeding
async function seedDemoData() {
  console.log('🌱 Starting demo data seeding...')

  try {
    // Use raw SQL to temporarily disable RLS for seeding
    console.log('🔓 Temporarily disabling RLS for seeding...')

    // Disable RLS for profiles and products tables
    await supabase.rpc('exec_sql', {
      sql: 'ALTER TABLE profiles DISABLE ROW LEVEL SECURITY; ALTER TABLE products DISABLE ROW LEVEL SECURITY;'
    })

    // Create a demo user first
    const demoUser = {
      id: faker.string.uuid(),
      username: 'demouser',
      display_name: 'Demo User',
      bio: 'Welcome to the Bor AI-Powered Marketplace demo!',
      avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      user_type: 'seller',
      role: 'seller',
      seller_verified: true,
      seller_rating: 4.8,
      seller_level: 3,
      email_verified: true,
      phone_verified: true,
    }

    // Insert demo user directly (RLS disabled)
    const { data: userData, error: userError } = await supabase
      .from('profiles')
      .insert(demoUser)
      .select()

    if (userError) {
      console.error('User insert error:', userError)
    } else {
      console.log('✅ Demo user created')
    }

    // Create some demo products
    const demoProducts = [
      {
        id: faker.string.uuid(),
        seller_id: demoUser.id,
        title: 'Handcrafted Ceramic Vase',
        description: 'Beautiful handcrafted ceramic vase made with local clay. Perfect for home decoration.',
        price: 89.99,
        currency: 'USD',
        category_path: 'art_crafts.painting_drawing.acrylic_paints.professional_acrylics',
        condition: 'handmade',
        status: 'active',
        stock_quantity: 5,
        images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500&h=500&fit=crop'],
        tags: ['ceramic', 'handcrafted', 'home decor', 'vase'],
      },
      {
        id: faker.string.uuid(),
        seller_id: demoUser.id,
        title: 'Vintage Leather Wallet',
        description: 'Genuine leather wallet with RFID protection. Handcrafted with premium materials.',
        price: 45.00,
        currency: 'USD',
        category_path: 'jewelry_accessories.necklaces.silver_jewelry.sterling_silver',
        condition: 'new',
        status: 'active',
        stock_quantity: 10,
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=500&fit=crop'],
        tags: ['leather', 'wallet', 'rfid', 'accessories'],
      },
      {
        id: faker.string.uuid(),
        seller_id: demoUser.id,
        title: 'Organic Cotton T-Shirt',
        description: 'Comfortable organic cotton t-shirt. Ethically produced and eco-friendly.',
        price: 29.99,
        currency: 'USD',
        category_path: 'clothing_shoes.womens_clothing.dresses.summer_dresses',
        condition: 'new',
        status: 'active',
        stock_quantity: 20,
        images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=500&fit=crop'],
        tags: ['organic', 'cotton', 't-shirt', 'sustainable'],
      }
    ]

    for (const product of demoProducts) {
      const { error: productError } = await supabase
        .from('products')
        .insert(product)

      if (productError) {
        console.error('Product insert error:', productError)
      } else {
        console.log(`✅ Product created: ${product.title}`)
      }
    }

    console.log('🎉 Demo data seeding completed!')

  } catch (error) {
    console.error('Seeding failed:', error)
  }
}

seedDemoData()