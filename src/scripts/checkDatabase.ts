import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321'
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
})

async function checkDatabase() {
  try {
    console.log('🔍 Checking database contents...')

    // Check categories
    const { data: categories, error: catError } = await supabase
      .from('categories')
      .select('*')
      .limit(5)

    if (catError) {
      console.error('Categories error:', catError)
    } else {
      console.log(`📂 Categories: ${categories?.length || 0} found`)
      if (categories?.length) {
        console.log('Sample categories:', categories.map(c => c.name))
      }
    }

    // Check products
    const { data: products, error: prodError } = await supabase
      .from('products')
      .select('*')
      .limit(5)

    if (prodError) {
      console.error('Products error:', prodError)
    } else {
      console.log(`📦 Products: ${products?.length || 0} found`)
    }

    // Check profiles
    const { data: profiles, error: profError } = await supabase
      .from('profiles')
      .select('*')
      .limit(5)

    if (profError) {
      console.error('Profiles error:', profError)
    } else {
      console.log(`👥 Profiles: ${profiles?.length || 0} found`)
    }

    console.log('✅ Database check complete!')

  } catch (error) {
    console.error('❌ Database check failed:', error)
  }
}

checkDatabase()