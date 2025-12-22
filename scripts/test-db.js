// scripts/test-db.js
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
});

async function testDatabase() {
  try {
    console.log('🔍 Testing database connection and checking categories...');

    // Check categories
    const { data: categories, error: catError } = await supabase
      .from('categories')
      .select('id, name, level, path')
      .eq('is_active', true)
      .order('level', { ascending: true })
      .limit(20);

    if (catError) {
      console.error('❌ Categories query failed:', catError);
    } else {
      console.log(`✅ Found ${categories?.length || 0} categories:`);
      categories?.forEach(cat => {
        console.log(`  - ${cat.name} (Level ${cat.level})`);
      });
    }

    // Check segments (should be level 0)
    const { data: segments, error: segError } = await supabase
      .from('categories')
      .select('id, name, level, parent_id')
      .is('parent_id', null)
      .eq('is_active', true);

    if (segError) {
      console.error('❌ Segments query failed:', segError);
    } else {
      console.log(`✅ Found ${segments?.length || 0} segments (should be level 0):`);
      segments?.forEach(seg => console.log(`  - ${seg.name} (Level ${seg.level}, parent: ${seg.parent_id})`));
    }

    // Check a few specific categories to verify hierarchy
    const { data: sample, error: sampleError } = await supabase
      .from('categories')
      .select('name, level, parent_id, path')
      .eq('is_active', true)
      .in('name', ['Art & Crafts', 'Paintings & Drawings', 'Oil Paintings'])
      .order('level', { ascending: true });

    if (sampleError) {
      console.error('❌ Sample query failed:', sampleError);
    } else {
      console.log('Sample hierarchy check:');
      sample?.forEach(cat => console.log(`  ${cat.name}: Level ${cat.level}, Path: ${cat.path}, Parent: ${cat.parent_id}`));
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testDatabase();