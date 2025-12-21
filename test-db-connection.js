// Quick database connectivity test
import { supabase } from './src/integrations/supabase/client.ts';

async function testDatabaseConnection() {
  try {
    console.log('Testing database connection...');

    // Test 1: Get current session
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    console.log('Session test:', sessionData ? 'SUCCESS' : 'FAILED', sessionError);

    // Test 2: Simple query to profiles table
    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('id, username, display_name')
      .limit(1);

    console.log('Profiles query test:', profilesData ? 'SUCCESS' : 'FAILED', profilesError);

    // Test 3: Check categories table
    const { data: categoriesData, error: categoriesError } = await supabase
      .from('categories')
      .select('id, name')
      .limit(1);

    console.log('Categories query test:', categoriesData ? 'SUCCESS' : 'FAILED', categoriesError);

    // Test 4: Check products table
    const { data: productsData, error: productsError } = await supabase
      .from('products')
      .select('id, title, price')
      .limit(1);

    console.log('Products query test:', productsData ? 'SUCCESS' : 'FAILED', productsError);

    console.log('Database connectivity test completed.');

  } catch (error) {
    console.error('Database connectivity test failed:', error);
  }
}

testDatabaseConnection();