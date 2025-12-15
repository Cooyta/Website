// src/integrations/supabase/client.ts

import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/supabase/types";

// Vite environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl) {
  console.error("❌ Missing VITE_SUPABASE_URL in .env");
}

if (!supabaseAnonKey) {
  console.error("❌ Missing VITE_SUPABASE_ANON_KEY in .env");
}

// Strictly typed Supabase client for frontend
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
