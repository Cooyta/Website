import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321'
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
})

async function testCategoriesHook() {
  try {
    console.log('🧪 Testing categories hook functionality...')

    // Test root categories
    const { data: rootCategories, error: rootError } = await supabase
      .from('categories')
      .select('*')
      .eq('level', 1)
      .eq('is_active', true)
      .order('sort_order', { ascending: true })

    if (rootError) {
      console.error('Root categories error:', rootError)
      return
    }

    console.log(`📂 Root categories: ${rootCategories?.length || 0}`)
    rootCategories?.forEach(cat => {
      console.log(`  - ${cat.name} (${cat.path})`)
    })

    // Test children for first category
    if (rootCategories && rootCategories.length > 0) {
      const firstCategory = rootCategories[0]
      console.log(`\n🔍 Testing children for: ${firstCategory.name}`)

      const { data: children, error: childrenError } = await supabase
        .from('categories')
        .select('*')
        .eq('parent_id', firstCategory.id)
        .eq('is_active', true)
        .order('sort_order', { ascending: true })

      if (childrenError) {
        console.error('Children error:', childrenError)
      } else {
        console.log(`  Children: ${children?.length || 0}`)
        children?.forEach(child => {
          console.log(`    - ${child.name} (${child.path})`)
        })
      }
    }

    console.log('✅ Categories hook test complete!')

  } catch (error) {
    console.error('❌ Test failed:', error)
  }
}

testCategoriesHook()