// Quick test - check if Supabase is working
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

console.log('🔍 Supabase Config Check:');
console.log('URL:', url);
console.log('URL valid:', url && url.includes('supabase.co'));
console.log('Key exists:', !!key);
console.log('Key length:', key ? key.length : 0);

if (!url || !key) {
  console.error('❌ Missing credentials - check .env file');
} else if (!url.includes('supabase.co')) {
  console.error('❌ Invalid URL format');
} else if (key.length < 100) {
  console.error('❌ Key too short - likely incomplete');
} else {
  console.log('✅ Config looks good - test connection...');
}