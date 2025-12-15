import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321'
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
})

async function checkCategories() {
  try {
    console.log('🔍 Checking categories structure...')

    // Check all categories with their full structure
    const { data: categories, error } = await supabase
      .from('categories')
      .select('*')
      .order('level', { ascending: true })
      .order('sort_order', { ascending: true })

    if (error) {
      console.error('Error fetching categories:', error)
      return
    }

    console.log(`📂 Total Categories: ${categories?.length || 0}`)

    if (categories) {
      // Group by level
      const byLevel = categories.reduce((acc, cat) => {
        if (!acc[cat.level]) acc[cat.level] = []
        acc[cat.level].push(cat)
        return acc
      }, {} as Record<number, { id: string; name: string; level: number; path?: string; parent_id?: string }[]>)

      console.log('\n📊 Categories by Level:')
      Object.keys(byLevel).sort().forEach(level => {
        console.log(`Level ${level}: ${byLevel[Number(level)].length} categories`)
        byLevel[Number(level)].forEach(cat => {
          console.log(`  - ${cat.name} (id: ${cat.id}, path: ${cat.path || 'null'}, parent: ${cat.parent_id || 'null'})`)
        })
      })
    }

    console.log('✅ Categories check complete!')

  } catch (error) {
    console.error('❌ Categories check failed:', error)
  }
}

checkCategories()