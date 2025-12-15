import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321'
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
})

async function testCategoryLinks() {
  try {
    console.log('🧪 Testing category navigation links...')

    // Test root categories
    const { data: rootCategories, error: rootError } = await supabase
      .from('categories')
      .select('id, name, slug, path')
      .eq('level', 1)
      .eq('is_active', true)
      .limit(3)

    if (rootError) {
      console.error('Root categories error:', rootError)
      return
    }

    console.log('📂 Root categories found:')
    rootCategories?.forEach(cat => {
      const expectedUrl = `/categories/${cat.slug}`
      console.log(`  - ${cat.name}: ${expectedUrl}`)
    })

    // Test subcategories for first category
    if (rootCategories && rootCategories.length > 0) {
      const firstCategory = rootCategories[0]
      console.log(`\n🔍 Testing subcategories for: ${firstCategory.name}`)

      const { data: subcategories, error: subError } = await supabase
        .from('categories')
        .select('id, name, slug, path')
        .eq('parent_id', firstCategory.id)
        .eq('is_active', true)

      if (subError) {
        console.error('Subcategories error:', subError)
      } else {
        console.log(`  Subcategories found: ${subcategories?.length || 0}`)
        subcategories?.forEach(sub => {
          const expectedUrl = `/categories/${firstCategory.slug}/${sub.slug}`
          console.log(`    - ${sub.name}: ${expectedUrl}`)
        })
      }
    }

    // Test URL construction function
    console.log('\n🔗 Testing URL construction:')
    const testPaths = [
      'arts_crafts',
      'arts_crafts.painting_drawing',
      'electronics.mobile_accessories'
    ]

    testPaths.forEach(path => {
      const url = `/categories/${path.split('.').join('/')}`
      console.log(`  ${path} → ${url}`)
    })

    console.log('✅ Category links test complete!')

  } catch (error) {
    console.error('❌ Test failed:', error)
  }
}

testCategoryLinks()