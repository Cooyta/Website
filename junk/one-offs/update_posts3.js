// update posts with languages and multiple images
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { faker } from "@faker-js/faker";

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE
);

async function updatePosts() {
  const { data: posts } = await supabase.from('posts').select('id, type');
  for (const post of posts) {
    // Random language
    const languages = ['en', 'zh_CN', 'es', 'hi', 'ar'];
    const lang = faker.helpers.arrayElement(languages);
    faker.locale = lang;

    let content;
    if (post.type === 'product_promo') {
      content = `${faker.commerce.productName()} - ${faker.commerce.productDescription()} for $${faker.commerce.price()}`;
    } else {
      content = faker.company.buzzPhrase();
    }

    faker.locale = 'en';

    await supabase.from('posts').update({
      content,
      images: Array.from({length: faker.number.int({min:1, max:3})}, () => faker.image.url())
    }).eq('id', post.id);
  }
  console.log('Updated posts');
}

updatePosts();