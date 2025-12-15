import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321'
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
})

async function fixCategories() {
  try {
    console.log('🔧 Fixing categories hierarchical structure...')

    // Get all current categories
    const { data: categories, error: fetchError } = await supabase
      .from('categories')
      .select('*')

    if (fetchError) {
      console.error('Error fetching categories:', fetchError)
      return
    }

    console.log(`Found ${categories?.length || 0} categories`)

    // Update level 1 categories with proper paths
    const pathMappings: Record<string, string> = {
      'Electronics': 'electronics',
      'Fashion': 'fashion',
      'Home & Garden': 'home_garden',
      'Sports & Outdoors': 'sports_outdoors',
      'Books & Media': 'books_media',
      'Toys & Hobbies': 'toys_hobbies',
      'Beauty & Health': 'beauty_health',
      'Automotive': 'automotive',
      'Arts & Crafts': 'arts_crafts',
      'Food & Groceries': 'food_groceries'
    }

    for (const category of categories || []) {
      const path = pathMappings[category.name] || category.name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')

      const { error: updateError } = await supabase
        .from('categories')
        .update({
          path: path,
          level: 1,
          parent_id: null
        })
        .eq('id', category.id)

      if (updateError) {
        console.error(`Error updating ${category.name}:`, updateError)
      } else {
        console.log(`✅ Updated ${category.name} with path: ${path}`)
      }
    }

    // Add some subcategories
    const subcategories = [
      { name: 'Painting & Drawing', parentName: 'Arts & Crafts', slug: 'painting_drawing' },
      { name: 'Sculpture', parentName: 'Arts & Crafts', slug: 'sculpture' },
      { name: 'Mobile Accessories', parentName: 'Electronics', slug: 'mobile_accessories' },
      { name: 'Computer Accessories', parentName: 'Electronics', slug: 'computer_accessories' },
      { name: 'Women\'s Clothing', parentName: 'Fashion', slug: 'womens_clothing' },
      { name: 'Men\'s Clothing', parentName: 'Fashion', slug: 'mens_clothing' },
      { name: 'Furniture', parentName: 'Home & Garden', slug: 'furniture' },
      { name: 'Decor', parentName: 'Home & Garden', slug: 'decor' }
    ]

    for (const sub of subcategories) {
      // Find parent
      const parent = categories?.find(c => c.name === sub.parentName)
      if (!parent) continue

      const parentPath = pathMappings[parent.name] || parent.name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
      const subPath = `${parentPath}.${sub.slug}`

      const { error: insertError } = await supabase
        .from('categories')
        .insert({
          name: sub.name,
          slug: sub.slug,
          path: subPath,
          level: 2,
          parent_id: parent.id,
          sort_order: 1,
          is_active: true
        })

      if (insertError && !insertError.message.includes('duplicate key')) {
        console.error(`Error adding ${sub.name}:`, insertError)
      } else {
        console.log(`✅ Added subcategory: ${sub.name} (${subPath})`)
      }
    }

    console.log('✅ Categories hierarchy fix complete!')

  } catch (error) {
    console.error('❌ Categories fix failed:', error)
  }
}

fixCategories()