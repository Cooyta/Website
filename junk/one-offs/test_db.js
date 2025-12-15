import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

const __dirname = path.dirname(new URL(import.meta.url).pathname);

// Load env
try {
  dotenv.config({ path: '.env' });
} catch (e) {
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      const [key, ...valueParts] = line.split('=');
      if (key && valueParts.length > 0) {
        const value = valueParts.join('=').trim();
        if (value) process.env[key.trim()] = value.replace(/^["']|["']$/g, '');
      }
    });
  }
}

const supabase = createClient(
  process.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321',
  process.env.SUPABASE_SERVICE_ROLE || 'sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz'
);

async function insertTestProfile() {
  console.log('Inserting test profile...');
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: '00000000-0000-0000-0000-000000000000',
      username: 'testuser',
      display_name: 'Test User'
    });

  if (error) {
    console.error('Error inserting profile:', error);
  } else {
    console.log('Inserted profile:', data);
  }
}

async function insertTestPost() {
  console.log('Inserting test post...');
  const { data, error } = await supabase
    .from('posts')
    .insert({
      user_id: '00000000-0000-0000-0000-000000000000',
      content: 'Test post for homepage',
      visibility: 'public'
    });

  if (error) {
    console.error('Error inserting post:', error);
  } else {
    console.log('Inserted post:', data);
  }
}

async function checkPosts() {
  console.log('Checking posts...');
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .limit(5);

  if (error) {
    console.error('Error fetching posts:', error);
  } else {
    console.log('Posts:', data);
  }
}

async function main() {
  await insertTestProfile();
  await insertTestPost();
  await checkPosts();
}

main();