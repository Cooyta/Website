// src/integrations/supabase/client.ts

import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/supabase/types";

// Vite environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// Validate environment variables
const isMissingConfig = !supabaseUrl || !supabaseAnonKey;

if (isMissingConfig) {
  console.error("❌ Supabase configuration missing. Check your environment variables:");
  if (!supabaseUrl) console.error("  - VITE_SUPABASE_URL is not set");
  if (!supabaseAnonKey) console.error("  - VITE_SUPABASE_ANON_KEY is not set");
}

// Create client with fallback to prevent crashes
// In production, the app should gracefully handle missing config
let supabaseClient: SupabaseClient<Database>;

try {
  supabaseClient = createClient<Database>(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder-key',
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
      // Add connection timeout
      db: {
        schema: 'public',
      },
    }
  );
} catch (error) {
  console.error("❌ Failed to create Supabase client:", error);
  // Create a minimal client that will fail gracefully
  supabaseClient = createClient<Database>(
    'https://placeholder.supabase.co',
    'placeholder-key'
  );
}

// Export the client
export const supabase = supabaseClient;

// Export a helper to check if Supabase is properly configured
export const isSupabaseConfigured = !isMissingConfig;

// Connection health check
export async function checkSupabaseConnection(): Promise<{
  connected: boolean;
  latency?: number;
  error?: string;
}> {
  if (isMissingConfig) {
    return { connected: false, error: 'Supabase configuration missing' };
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
