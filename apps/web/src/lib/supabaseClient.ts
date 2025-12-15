import { createClient } from '@supabase/supabase-js'

// LOCAL SUPABASE (from CLI)
const supabaseUrl = 'http://127.0.0.1:54321'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})