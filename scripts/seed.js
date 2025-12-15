// scripts/seed.js
import dotenv from "dotenv";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ================================
// LOAD ENV
// ================================
try {
  dotenv.config({ path: ".env" });
} catch {
  try {
    dotenv.config({ path: join(__dirname, "..", ".env") });
  } catch {
    try {
      const envContent = readFileSync(join(__dirname, "..", ".env"), "utf8");
      envContent.split("\n").forEach((line) => {
        const [key, ...valueParts] = line.split("=");
        if (!key || valueParts.length === 0) return;
        const value = valueParts.join("=").trim();
        if (value) process.env[key.trim()] = value.replace(/^["']|["']$/g, "");
      });
    } catch (e) {
      console.error("❌ Could not load .env:", e.message);
    }
  }
}

import { createClient } from "@supabase/supabase-js";
import { faker } from "@faker-js/faker";

// ================================
// DEBUG ENV
// ================================
console.log("DEBUG: Loaded ENV variables:");
console.log("SUPABASE_URL =", process.env.SUPABASE_URL);
console.log(
  "SUPABASE_SERVICE_ROLE prefix =",
  process.env.SUPABASE_SERVICE_ROLE
    ? process.env.SUPABASE_SERVICE_ROLE.slice(0, 15) + "..."
    : "MISSING"
);

if (!process.env.SUPABASE_URL) {
  console.error("❌ Missing SUPABASE_URL");
  process.exit(1);
}
if (!process.env.SUPABASE_SERVICE_ROLE) {
  console.error("❌ Missing SUPABASE_SERVICE_ROLE");
  process.exit(1);
}

// ================================
// INIT
// ================================
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE,
  { auth: { persistSession: false } }
);

const TABLE_PROFILES = "profiles";
const TABLE_PRODUCTS = "products";
const TABLE_POSTS = "posts";
const TABLE_CATEGORIES = "categories";

const USER_TYPES = [
  { type: "personal", weight: 0.1 },
  { type: "artisan", weight: 0.2 },
  { type: "factory", weight: 0.1 },
  { type: "supermarket", weight: 0.1 },
  { type: "distributor", weight: 0.1 },
  { type: "reseller", weight: 0.1 },
  { type: "service_provider", weight: 0.2 },
  { type: "brand", weight: 0.1 },
];

const SEGMENTS = [
  "tech_electronics",
  "fashion",
  "home_garden",
  "beauty_health",
  "books_media",
  "toys_hobbies",
  "food_groceries",
  "automotive_industrial",
  "arts_crafts",
  "services_digital",
];

function pickUserType() {
  const r = Math.random();
  let acc = 0;
  for (const t of USER_TYPES) {
    acc += t.weight;
    if (r <= acc) return t.type;
  }
  return "personal";
}

function pickSegment() {
  return faker.helpers.arrayElement(SEGMENTS);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ================================
// CREATE PROFILE + PRODUCTS
// ================================
async function createProfileWithProducts() {
  const userType = pickUserType();
  const segment = pickSegment();

  const username = faker.internet
    .username()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "");
  const email = `${username}@demo.com`;

  const displayName = faker.person.fullName();
  const bio = faker.lorem.sentences(2);
  const avatarUrl = faker.image.avatar();

  // CREATE AUTH USER
  const password = faker.internet.password({ length: 12 });
  const { data: authData, error: authError } =
    await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { username, display_name: displayName },
    });

  if (authError) {
    console.error(`❌ Auth user error (${username}):`, authError.message);
    return null;
  }

  const profileId = authData.user.id;

  // CREATE PROFILE ROW
  const { error: profileErr } = await supabase.from(TABLE_PROFILES).insert({
    id: profileId,
    username,
    display_name: displayName,
    bio,
    avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
    user_type: userType,
    segment,
  });

  if (profileErr) {
    console.error(`❌ Profile error (${username}):`, profileErr.message);
    return null;
  }

  console.log(`\n✅ Created profile: ${username} (${userType}, ${segment})`);
  console.log(`   📧 Email: ${email} / Password: ${password}`);

  // CREATE PRODUCTS (1–5)
  const productsToCreate = randomInt(1, 5);

  for (let i = 0; i < productsToCreate; i++) {
    const title = faker.commerce.productName();
    const description = faker.commerce.productDescription();
    const price = Number(faker.commerce.price({ min: 10, max: 500 }));
    const type = faker.helpers.arrayElement([
      "product",
      "service",
      "auction",
      "custom_order",
    ]);

    const stockQuantity =
      type === "service" ? 0 : randomInt(1, 100);

    const isAvailable = faker.datatype.boolean();

    const { error: productError } = await supabase
      .from(TABLE_PRODUCTS)
      .insert({
        user_id: profileId,
        seller_id: profileId,
        title,
        description,
        price,
        currency: "USD",
        type,
        images: [faker.image.url()],
        stock_quantity:
          stockQuantity === null ? null : stockQuantity,
        is_available: isAvailable,
         category: segment,
      });

    if (productError) {
      console.error(
        `❌ Product error for ${username}:`,
        productError.message
      );
    }
  }

  console.log(`   → Created ${productsToCreate} products for ${username}`);

  // CREATE POSTS (2–5)
  const postsToCreate = randomInt(2, 5);
  for (let i = 0; i < postsToCreate; i++) {
    const type = faker.helpers.arrayElement([
      "text",
      "product_promo",
      "service_promo",
      "blog",
      "skill_showcase",
    ]);

    // Random language for top 5: English, Mandarin, Spanish, Hindi, Arabic
    const languages = ['en', 'zh_CN', 'es', 'hi', 'ar'];
    const lang = faker.helpers.arrayElement(languages);
    faker.locale = lang;

    let content;
    if (type === 'product_promo') {
      content = `${faker.commerce.productName()} - ${faker.commerce.productDescription()} for $${faker.commerce.price()}`;
    } else {
      content = faker.company.buzzPhrase();
    }

    // Reset to English
    faker.locale = 'en';

    const { error: postError } = await supabase
      .from(TABLE_POSTS)
      .insert({
         user_id: profileId,
        content,
        images: Array.from({length: randomInt(1,3)}, () => faker.image.url()),
        type,
        visibility: "public",
      });

    if (postError) {
      console.error(
        `❌ Post error for ${username}:`,
        postError.message
      );
    }
  }

  console.log(`   → Created ${postsToCreate} posts for ${username}`);

  return profileId;
}

// ================================
// INTERACTIONS
// ================================
async function addInteractions(profileIds) {
  console.log("\n🔗 Adding interactions...");

  // Follows
  for (const id of profileIds) {
    const followCount = randomInt(5, 15);
    const others = profileIds
      .filter((x) => x !== id)
      .sort(() => 0.5 - Math.random())
      .slice(0, followCount);

    for (const target of others) {
      await supabase.from("follows").insert({
        follower_id: id,
        followed_id: target,
      });
    }
  }

  console.log("   → Added follows");

  // Fetch posts
  const { data: posts } = await supabase
    .from(TABLE_POSTS)
    .select("id, user_id");

  if (!posts) return;

  // Likes
  for (const post of posts) {
    const likeCount = randomInt(0, 10);
    const likers = profileIds
      .filter((id) => id !== post.user_id)
      .sort(() => 0.5 - Math.random())
      .slice(0, likeCount);

    for (const liker of likers) {
      await supabase.from("post_likes").insert({
        post_id: post.id,
        user_id: liker,
      });
    }
  }

  console.log("   → Added likes");

  // Comments
  for (const post of posts) {
    const commentCount = randomInt(0, 5);
    for (let i = 0; i < commentCount; i++) {
      const commenter = faker.helpers.arrayElement(
        profileIds.filter((id) => id !== post.user_id)
      );
      await supabase.from("post_comments").insert({
        post_id: post.id,
        user_id: commenter,
        content: faker.lorem.sentences(1),
      });
    }
  }

  console.log("   → Added comments");
}

// ================================
// MAIN
// ================================
async function main() {
  console.log("🚀 Starting seeding...");

  const totalProfiles = 100;
  const created = [];

  for (let i = 0; i < totalProfiles; i++) {
    const id = await createProfileWithProducts();
    if (id) created.push(id);
  }

  console.log(`\n✅ Created ${created.length} profiles`);

  // Insert categories
  const categories = [
    { name: "Electronics" },
    { name: "Clothing" },
    { name: "Home & Garden" },
    { name: "Books" },
    { name: "Sports" },
    { name: "Toys" },
    { name: "Automotive" },
    { name: "Art & Crafts" },
  ];

  for (const cat of categories) {
    await supabase.from(TABLE_CATEGORIES).upsert(cat, {
      onConflict: "name",
    });
  }

  console.log(`\n✅ Inserted ${categories.length} categories`);

  await addInteractions(created);

  console.log("\n🎉 DONE — Seeding completed successfully!");
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed crashed:", err);
  process.exit(1);
});
