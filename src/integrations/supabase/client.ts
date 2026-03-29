import { createClient, SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/supabase/types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

const missingConfigParts = [
  !supabaseUrl ? 'VITE_SUPABASE_URL' : null,
  !supabaseAnonKey ? 'VITE_SUPABASE_ANON_KEY' : null,
].filter(Boolean) as string[]

const missingConfigMessage = missingConfigParts.length > 0
  ? `Supabase configuration missing: ${missingConfigParts.join(', ')}`
  : null

if (missingConfigMessage) {
  console.error(`❌ ${missingConfigMessage}`)
}

export const isSupabaseConfigured = !missingConfigMessage

const createConfiguredClient = () => createClient<Database>(
  supabaseUrl as string,
  supabaseAnonKey as string,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
    global: {
      headers: {
        'x-client-info': 'bor-marketplace',
      },
    },
    db: {
      schema: 'public',
    },
  }
)

export const supabase: SupabaseClient<Database> = isSupabaseConfigured
  ? createConfiguredClient()
  : new Proxy({} as SupabaseClient<Database>, {
      get() {
        throw new Error(missingConfigMessage as string)
      },
    })

// Connection health check
export async function checkSupabaseConnection(): Promise<{
  connected: boolean;
  latency?: number;
  error?: string;
}> {
  if (!isSupabaseConfigured) {
    return { connected: false, error: missingConfigMessage ?? 'Supabase configuration missing' };
  }
  
  const start = Date.now();
  try {
    const { error } = await supabase.from('profiles').select('count', { count: 'exact', head: true });
    const latency = Date.now() - start;
    
    if (error) {
      return { connected: false, latency, error: error.message };
    }
    
    return { connected: true, latency };
  } catch (error) {
    return { 
      connected: false, 
      latency: Date.now() - start,
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}
