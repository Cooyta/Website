// Quick check script to verify database connection and data
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://rsewyunntptjidqcvcag.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJzZXd5dW5udHB0amlkcWN2Y2FnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMyOTU3NTQsImV4cCI6MjA3ODg3MTc1NH0.yudtHGw4hRYfE1VjOJnsRt7OgLcodOxTIa-4wUKe4ow';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function checkDatabase() {
  console.log('🔍 Checking database connection and data...');

  try {
    // Check categories
    const { data: categories, error: catError } = await supabase
      .from('categories')
      .select('id, name, level')
      .limit(5);

    if (catError) {
      console.error('❌ Categories error:', catError);
    } else {
      console.log('✅ Categories found:', categories?.length || 0);
      console.log('Sample categories:', categories);
    }

    // Check profiles
    const { data: profiles, error: profError } = await supabase
      .from('profiles')
      .select('id, username')
      .limit(3);

    if (profError) {
      console.error('❌ Profiles error:', profError);
    } else {
      console.log('✅ Profiles found:', profiles?.length || 0);
    }

    // Check products
    const { data: products, error: prodError } = await supabase
      .from('products')
      .select('id, title, status')
      .limit(3);

    if (prodError) {
      console.error('❌ Products error:', prodError);
    } else {
      console.log('✅ Products found:', products?.length || 0);
    }

  } catch (error) {
    console.error('❌ Database check failed:', error);
  }
}

checkDatabase();