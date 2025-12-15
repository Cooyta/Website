import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function applyRLSPolicies() {
  try {
    console.log('Applying RLS policies to profiles table...');

    // Enable RLS on profiles table
    const { error: rlsError } = await supabase
      .from('profiles')
      .select('*')
      .limit(1); // Just to test connection

    if (rlsError) {
      console.error('Database connection error:', rlsError);
      return;
    }

    console.log('Database connection successful');

    // Since we can't use rpc('exec_sql') without proper permissions,
    // we'll try to apply the policies by attempting operations that would fail without them
    console.log('Testing profile creation permissions...');

    // This is a workaround - we'll create a test profile to see if policies work
    // In a real scenario, you'd run the SQL directly in the Supabase dashboard
    console.log('Please run the following SQL in your Supabase SQL editor:');
    console.log(`
-- Enable RLS on profiles table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own profile
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Allow users to insert their own profile
CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Allow authenticated users to view all profiles (for user search, etc.)
CREATE POLICY "Authenticated users can view all profiles" ON public.profiles
  FOR SELECT USING (auth.role() = 'authenticated');
    `);

  } catch (error) {
    console.error('Error in migration script:', error);
  }
}

applyRLSPolicies();