#!/usr/bin/env node

// Comprehensive Bor Platform Seeding Script
// This script creates 30 diverse user accounts across 10 segments
// with 10-20 posts each following the specified distribution

import { createClient } from '@supabase/supabase-js'
import { faker } from '@faker-js/faker'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL || 'http://127.0.0.1:54321'
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE || process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
})

// Comprehensive user data for each segment
const SEED_DATA = {
  segments: [
    {
      name: 'Fashion & Apparel',
      accounts: [
        {
          username: 'EcoFashionStudio',
          display_name: 'Eco Fashion Studio',
          email: 'eco@findora.com',
          bio: 'Sustainable fashion designer creating eco-friendly clothing from organic materials. Passionate about ethical fashion and reducing textile waste.',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
          products: ['Organic Cotton T-Shirts', 'Bamboo Yoga Wear', 'Recycled Denim Jeans', 'Hemp Handbags'],
          services: ['Custom Sustainable Wardrobe', 'Eco Fashion Consulting']
        },
        {
          username: 'UrbanStreetArt',
          display_name: 'Urban Street Art',
          email: 'urban@findora.com',
          bio: 'Streetwear artist blending urban culture with contemporary design. Custom graphics, limited edition drops, and street culture inspiration.',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
          products: ['Graphic Streetwear', 'Custom Sneakers', 'Urban Accessories', 'Limited Edition Hoodies'],
          services: ['Custom Graphic Design', 'Brand Collaboration']
        },
        {
          username: 'LuxuryAccessories',
          display_name: 'Luxury Accessories Co',
          email: 'luxury@findora.com',
          bio: 'High-end fashion accessories crafted from premium materials. Handmade leather goods, fine jewelry, and exclusive designer pieces.',
          avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
          products: ['Designer Handbags', 'Fine Jewelry', 'Silk Scarves', 'Premium Wallets'],
          services: ['Custom Jewelry Design', 'Personal Styling']
        }
      ]
    },
    {
      name: 'Home & Garden',
      accounts: [
        {
          username: 'ArtisanWoodworks',
          display_name: 'Artisan Woodworks',
          email: 'wood@findora.com',
          bio: 'Master woodworker creating bespoke furniture and home decor. Each piece tells a story, crafted with traditional techniques and modern design.',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
          products: ['Custom Dining Tables', 'Handcrafted Chairs', 'Wooden Sculptures', 'Decorative Shelves'],
          services: ['Custom Furniture Design', 'Woodworking Workshops']
        },
        {
          username: 'GardenDesignPro',
          display_name: 'Garden Design Pro',
          email: 'garden@findora.com',
          bio: 'Landscape designer specializing in sustainable gardens and outdoor spaces. Creating beautiful, functional outdoor environments.',
          avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
          products: ['Garden Tools Set', 'Plant Containers', 'Outdoor Furniture', 'Garden Decor'],
          services: ['Landscape Design', 'Garden Maintenance']
        },
        {
          username: 'HomeArtStudio',
          display_name: 'Home Art Studio',
          email: 'homeart@findora.com',
          bio: 'Creating custom wall art and home textiles. From canvas paintings to custom curtains, bringing personality to every home.',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
          products: ['Custom Canvas Art', 'Handwoven Rugs', 'Decorative Pillows', 'Wall Murals'],
          services: ['Interior Design Consultation', 'Custom Art Commissions']
        }
      ]
    },
    {
      name: 'Electronics & Tech',
      accounts: [
        {
          username: 'GadgetMods',
          display_name: 'Gadget Mods',
          email: 'gadgets@findora.com',
          bio: 'Tech enthusiast specializing in custom PC builds and electronic modifications. Performance upgrades and unique tech solutions.',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
          products: ['Custom Gaming PCs', 'RGB Lighting Kits', 'Performance SSDs', 'Cooling Systems'],
          services: ['PC Building Service', 'Tech Support']
        },
        {
          username: 'SmartHomeHub',
          display_name: 'Smart Home Hub',
          email: 'smarthome@findora.com',
          bio: 'IoT specialist creating smart home solutions. Custom automation systems, smart devices, and home integration services.',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face',
          products: ['Smart Home Controllers', 'Custom Sensors', 'Automation Kits', 'IoT Devices'],
          services: ['Smart Home Installation', 'Automation Consulting']
        },
        {
          username: 'AudioCrafters',
          display_name: 'Audio Crafters',
          email: 'audio@findora.com',
          bio: 'Audio engineer crafting custom headphones and sound systems. Premium audio equipment and personalized sound experiences.',
          avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=150&h=150&fit=crop&crop=face',
          products: ['Custom Headphones', 'Studio Monitors', 'Audio Cables', 'Sound Systems'],
          services: ['Audio Equipment Repair', 'Sound System Design']
        }
      ]
    },
    {
      name: 'Art & Collectibles',
      accounts: [
        {
          username: 'ModernArtGallery',
          display_name: 'Modern Art Gallery',
          email: 'modernart@findora.com',
          bio: 'Contemporary artist creating digital and traditional art. Exploring themes of technology, nature, and human connection.',
          avatar: 'https://images.unsplash.com/photo-1541101767792-f9b2b1c4f127?w=150&h=150&fit=crop&crop=face',
          products: ['Digital Art Prints', 'Original Paintings', 'NFT Collections', 'Art Prints'],
          services: ['Custom Art Commissions', 'Art Consultation']
        },
        {
          username: 'SculptureStudio',
          display_name: 'Sculpture Studio',
          email: 'sculpture@findora.com',
          bio: 'Sculptor working with metal, wood, and stone. Creating public art, commissions, and gallery pieces.',
          avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
          products: ['Metal Sculptures', 'Wood Carvings', 'Stone Art', 'Bronze Castings'],
          services: ['Custom Sculptures', 'Art Restoration']
        },
        {
          username: 'VintageTreasures',
          display_name: 'Vintage Treasures',
          email: 'vintage@findora.com',
          bio: 'Collector and dealer of rare books, coins, and historical artifacts. Preserving history one piece at a time.',
          avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
          products: ['Rare Books', 'Antique Coins', 'Historical Documents', 'Vintage Photographs'],
          services: ['Appraisal Services', 'Collection Management']
        }
      ]
    },
    {
      name: 'Sports & Outdoors',
      accounts: [
        {
          username: 'CustomGearCo',
          display_name: 'Custom Gear Co',
          email: 'customgear@findora.com',
          bio: 'Creating personalized sports equipment and apparel. Custom fit, performance optimized, and uniquely yours.',
          avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face',
          products: ['Custom Running Shoes', 'Personalized Jerseys', 'Sports Accessories', 'Training Equipment'],
          services: ['Custom Gear Design', 'Performance Consulting']
        },
        {
          username: 'AdventureOutfitters',
          display_name: 'Adventure Outfitters',
          email: 'adventure@findora.com',
          bio: 'Outdoor adventure specialists providing gear for hiking, camping, and survival. Quality equipment for serious outdoorsmen.',
          avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
          products: ['Camping Gear', 'Hiking Boots', 'Survival Kits', 'Outdoor Clothing'],
          services: ['Adventure Guiding', 'Gear Rental']
        },
        {
          username: 'FitnessForge',
          display_name: 'Fitness Forge',
          email: 'fitness@findora.com',
          bio: 'Designing custom fitness equipment and training programs. Building strength, one custom piece at a time.',
          avatar: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=150&h=150&fit=crop&crop=face',
          products: ['Custom Dumbbells', 'Home Gym Equipment', 'Training Accessories', 'Fitness Apparel'],
          services: ['Personal Training', 'Fitness Equipment Design']
        }
      ]
    },
    {
      name: 'Books & Media',
      accounts: [
        {
          username: 'IndieAuthorHub',
          display_name: 'Indie Author Hub',
          email: 'indieauthor@findora.com',
          bio: 'Independent author publishing fiction, non-fiction, and poetry. Stories that inspire, educate, and entertain.',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
          products: ['Fiction Novels', 'Self-Help Books', 'Poetry Collections', 'Audiobooks'],
          services: ['Ghostwriting', 'Book Editing']
        },
        {
          username: 'VinylVault',
          display_name: 'Vinyl Vault',
          email: 'vinyl@findora.com',
          bio: 'Curator of rare vinyl records and music memorabilia. Preserving the sound of music history.',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
          products: ['Rare Vinyl Records', 'Vintage Turntables', 'Music Memorabilia', 'Collectible Albums'],
          services: ['Record Cleaning', 'Audio Restoration']
        },
        {
          username: 'FilmGearPro',
          display_name: 'Film Gear Pro',
          email: 'filmgear@findora.com',
          bio: 'Professional film equipment rental and sales. Cameras, lights, audio gear for filmmakers and content creators.',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
          products: ['Professional Cameras', 'Lighting Equipment', 'Audio Gear', 'Stabilizers'],
          services: ['Equipment Rental', 'Film Production Support']
        }
      ]
    },
    {
      name: 'Health & Beauty',
      accounts: [
        {
          username: 'NaturalGlow',
          display_name: 'Natural Glow',
          email: 'naturalglow@findora.com',
          bio: 'Creating natural, organic beauty products. Clean ingredients, sustainable packaging, and effective results.',
          avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
          products: ['Organic Skincare', 'Natural Makeup', 'Essential Oils', 'Wellness Supplements'],
          services: ['Skincare Consultations', 'Beauty Treatments']
        },
        {
          username: 'WellnessWarrior',
          display_name: 'Wellness Warrior',
          email: 'wellness@findora.com',
          bio: 'Fitness trainer and wellness coach helping people achieve their health goals. Personalized training and nutrition plans.',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
          products: ['Fitness Accessories', 'Nutrition Supplements', 'Workout Apparel', 'Recovery Tools'],
          services: ['Personal Training', 'Nutrition Coaching']
        },
        {
          username: 'AromaTherapy',
          display_name: 'Aroma Therapy Co',
          email: 'aromatherapy@findora.com',
          bio: 'Essential oil expert creating therapeutic blends and wellness products. Natural healing through aromatherapy.',
          avatar: 'https://images.unsplash.com/photo-1594824804732-ca8db723f8fa?w=150&h=150&fit=crop&crop=face',
          products: ['Essential Oil Blends', 'Diffusers', 'Aromatherapy Kits', 'Wellness Products'],
          services: ['Aromatherapy Sessions', 'Custom Blends']
        }
      ]
    },
    {
      name: 'Automotive',
      accounts: [
        {
          username: 'CustomCarMods',
          display_name: 'Custom Car Mods',
          email: 'carmods@findora.com',
          bio: 'Automotive customization specialist. Performance upgrades, aesthetic modifications, and unique vehicle transformations.',
          avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face',
          products: ['Performance Parts', 'Custom Wheels', 'Exhaust Systems', 'Body Kits'],
          services: ['Vehicle Customization', 'Performance Tuning']
        },
        {
          username: 'ClassicCarCare',
          display_name: 'Classic Car Care',
          email: 'classiccars@findora.com',
          bio: 'Specializing in classic car restoration and maintenance. Preserving automotive history with expert craftsmanship.',
          avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
          products: ['Restoration Parts', 'Vintage Accessories', 'Car Care Products', 'Collectible Parts'],
          services: ['Classic Car Restoration', 'Maintenance Services']
        },
        {
          username: 'AutoStyleDesign',
          display_name: 'Auto Style Design',
          email: 'autostyle@findora.com',
          bio: 'Creating custom automotive interiors and accessories. Luxury interiors, custom upholstery, and premium accessories.',
          avatar: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=150&h=150&fit=crop&crop=face',
          products: ['Custom Seat Covers', 'Dashboard Accessories', 'Floor Mats', 'Interior Lighting'],
          services: ['Interior Customization', 'Upholstery Services']
        }
      ]
    },
    {
      name: 'Toys & Games',
      accounts: [
        {
          username: 'STEMplay',
          display_name: 'STEM Play',
          email: 'stemplay@findora.com',
          bio: 'Educational toy designer creating STEM learning tools. Making science, technology, engineering, and math fun for kids.',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
          products: ['STEM Building Kits', 'Coding Toys', 'Science Experiment Kits', 'Educational Games'],
          services: ['STEM Curriculum Design', 'Educational Consulting']
        },
        {
          username: 'BoardGameForge',
          display_name: 'Board Game Forge',
          email: 'boardgames@findora.com',
          bio: 'Independent board game designer creating unique gaming experiences. From strategy games to party games for all ages.',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
          products: ['Strategy Board Games', 'Party Games', 'Card Games', 'Family Games'],
          services: ['Game Design Services', 'Custom Game Creation']
        },
        {
          username: 'FigureForge',
          display_name: 'Figure Forge',
          email: 'figures@findora.com',
          bio: 'Custom action figure and model designer. Creating detailed collectibles and personalized figurines.',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
          products: ['Custom Action Figures', 'Model Kits', 'Collectible Statues', '3D Printed Models'],
          services: ['Custom Figure Design', '3D Modeling Services']
        }
      ]
    },
    {
      name: 'Food & Beverage',
      accounts: [
        {
          username: 'ArtisanBakes',
          display_name: 'Artisan Bakes',
          email: 'artisanbakes@findora.com',
          bio: 'Master baker creating artisanal breads and pastries. Traditional techniques meet modern flavors in every loaf.',
          avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
          products: ['Artisanal Bread', 'French Pastries', 'Specialty Cakes', 'Baking Kits'],
          services: ['Custom Cake Design', 'Baking Classes']
        },
        {
          username: 'CraftBrewCo',
          display_name: 'Craft Brew Co',
          email: 'craftbrew@findora.com',
          bio: 'Craft beer brewery creating unique brews and beer experiences. Small batch, innovative flavors, community focused.',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
          products: ['Craft Beer Packs', 'Brewing Kits', 'Beer Glasses', 'Brewery Merchandise'],
          services: ['Brewery Tours', 'Beer Tasting Events']
        },
        {
          username: 'GourmetImports',
          display_name: 'Gourmet Imports',
          email: 'gourmet@findora.com',
          bio: 'Curator of specialty foods from around the world. Authentic ingredients, rare delicacies, and culinary adventures.',
          avatar: 'https://images.unsplash.com/photo-1594824804732-ca8db723f8fa?w=150&h=150&fit=crop&crop=face',
          products: ['Imported Spices', 'Artisanal Cheeses', 'Rare Teas', 'Gourmet Ingredients'],
          services: ['Culinary Consulting', 'Food Sourcing']
        }
      ]
    }
  ]
};

async function cleanDatabase() {
  console.log('🧹 Cleaning database...');

  // Delete all posts
  const { error: postsError } = await supabase
    .from('posts')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (postsError) console.error('Error deleting posts:', postsError);

  // Delete all products
  const { error: productsError } = await supabase
    .from('products')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (productsError) console.error('Error deleting products:', productsError);

  // Delete all auctions
  const { error: auctionsError } = await supabase
    .from('auctions')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (auctionsError) console.error('Error deleting auctions:', auctionsError);

  // Delete all services
  const { error: servicesError } = await supabase
    .from('services')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (servicesError) console.error('Error deleting services:', servicesError);

  // Delete all follows
  const { error: followsError } = await supabase
    .from('follows')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (followsError) console.error('Error deleting follows:', followsError);

  // Delete all notifications
  const { error: notificationsError } = await supabase
    .from('notifications')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (notificationsError) console.error('Error deleting notifications:', notificationsError)

  // Delete all order items and orders
  const { error: orderItemsError } = await supabase
    .from('order_items')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')

  if (orderItemsError) console.error('Error deleting order items:', orderItemsError)

  const { error: ordersError } = await supabase
    .from('orders')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')

  if (ordersError) console.error('Error deleting orders:', ordersError)

  // Delete all payments
  const { error: paymentsError } = await supabase
    .from('payments')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')

  if (paymentsError) console.error('Error deleting payments:', paymentsError)

  // Delete all non-admin users
  const { error: usersError } = await supabase
    .from('users_profile')
    .delete()
    .neq('role', 'admin')

  if (usersError) console.error('Error deleting users:', usersError)

  console.log('✅ Database cleaned')
}

async function createUsers() {
  console.log('👥 Creating users...')

  const createdUsers = []

  for (const segment of SEED_DATA.segments) {
    for (const account of segment.accounts) {
      try {
        // Create auth user
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: account.email,
          password: 'password123!',
          options: {
            data: {
              username: account.username,
              display_name: account.display_name,
            }
          }
        })

        if (authError && !authError.message.includes('already registered')) {
          console.error(`Error creating user ${account.username}:`, authError)
          continue
        }

        // Create profile
        const userId = authData?.user?.id
        if (userId) {
          const { error: profileError } = await supabase
            .from('users_profile')
            .upsert({
              id: userId,
              username: account.username,
              display_name: account.display_name,
              bio: account.bio,
              avatar_url: account.avatar,
              role: 'seller',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })

          if (profileError) {
            console.error(`Error creating profile for ${account.username}:`, profileError)
          } else {
            createdUsers.push({ ...account, id: userId, role: 'seller' })
            console.log(`✅ Created user: ${account.username}`)
          }
        }
      } catch (error) {
        console.error(`Error creating user ${account.username}:`, error)
      }
    }
  }

  return createdUsers
}

async function createPosts(users) {
  console.log('📝 Creating posts...');

  const posts = [];

  for (const user of users) {
    const postCount = Math.floor(Math.random() * 11) + 10; // 10-20 posts

    for (let i = 0; i < postCount; i++) {
      const postType = getRandomPostType();

      try {
        let postData;

        switch (postType) {
          case 'product':
            postData = await createProductPost(user, i);
            break;
          case 'auction':
            postData = await createAuctionPost(user, i);
            break;
          case 'service':
            postData = await createServicePost(user, i);
            break;
          case 'vlog':
            postData = await createVlogPost(user, i);
            break;
        }

        if (postData) {
          posts.push(postData);
          console.log(`✅ Created ${postType} post for ${user.username}: ${postData.title || postData.content?.substring(0, 50)}`);
        }
      } catch (error) {
        console.error(`Error creating post for ${user.username}:`, error);
      }
    }
  }

  return posts;
}

function getRandomPostType() {
  const rand = Math.random();
  if (rand < 0.6) return 'product';      // 60%
  if (rand < 0.8) return 'auction';      // 20%
  if (rand < 0.9) return 'service';      // 10%
  return 'vlog';                         // 10%
}

async function createProductPost(user, index) {
  const products = user.products || [];
  const productName = products[index % products.length] || `Custom Product ${index + 1}`;

  // Generate realistic pricing based on category
  const basePrice = getBasePrice(user.username);
  const price = Math.round((basePrice + Math.random() * basePrice * 0.5) * 100) / 100;
  const inStock = Math.random() < 0.8; // 80% in stock

  // Create product first
  const { data: product, error: productError } = await supabase
    .from('products')
    .insert({
      seller_id: user.id,
      title: productName,
      description: `Handcrafted ${productName.toLowerCase()} made with premium materials. Perfect for ${getProductDescription(user.username)}. ${inStock ? 'In stock and ready to ship!' : 'Made to order - please allow 2-3 weeks for creation.'}`,
      price: price,
      images: generateProductImages(productName),
      category_path: getCategoryPath(user.username),
      material: getMaterial(user.username),
      condition: 'new',
      stock_quantity: inStock ? Math.floor(Math.random() * 50) + 1 : 0,
      shipping_cost: Math.round(price * 0.1 * 100) / 100,
      status: 'active'
    })
    .select()
    .single();

  if (productError) throw productError;

  // Create post
  const { data: post, error: postError } = await supabase
    .from('posts')
    .insert({
      user_id: user.id,
      type: 'product',
      content: `Just listed: ${productName}! ${product.description}`,
      images: product.images.slice(0, 3),
      tags: generateTags(user.username),
      visibility: 'public'
    })
    .select()
    .single();

  if (postError) throw postError;

  return { ...post, product };
}

async function createAuctionPost(user, index) {
  const products = user.products || [];
  const productName = `Rare ${products[index % products.length] || `Collectible ${index + 1}`}`;

  const basePrice = getBasePrice(user.username) * 2; // Auctions are higher value
  const startPrice = Math.round((basePrice * 0.5 + Math.random() * basePrice * 0.5) * 100) / 100;

  // Create product first
  const { data: product, error: productError } = await supabase
    .from('products')
    .insert({
      seller_id: user.id,
      title: productName,
      description: `Rare ${productName.toLowerCase()} up for auction! This unique piece features ${getProductDescription(user.username)}. Highest bidder wins!`,
      price: startPrice,
      images: generateProductImages(productName),
      category_path: getCategoryPath(user.username),
      material: getMaterial(user.username),
      condition: 'new',
      stock_quantity: 1,
      shipping_cost: Math.round(startPrice * 0.15 * 100) / 100,
      status: 'active'
    })
    .select()
    .single();

  if (productError) throw productError;

  // Create auction
  const endTime = new Date();
  endTime.setDate(endTime.getDate() + Math.floor(Math.random() * 7) + 1); // 1-7 days

  const { data: auction, error: auctionError } = await supabase
    .from('auctions')
    .insert({
      product_id: product.id,
      seller_id: user.id,
      start_price: startPrice,
      current_price: startPrice,
      min_increment: Math.round(startPrice * 0.1 * 100) / 100,
      start_time: new Date().toISOString(),
      end_time: endTime.toISOString(),
      status: 'active'
    })
    .select()
    .single();

  if (auctionError) throw auctionError;

  // Create post
  const { data: post, error: postError } = await supabase
    .from('posts')
    .insert({
      user_id: user.id,
      type: 'auction',
      content: `🏆 AUCTION: ${productName}! Starting bid: $${startPrice}. Ends ${endTime.toLocaleDateString()}. Bid now!`,
      images: product.images.slice(0, 3),
      tags: ['auction', ...generateTags(user.username)],
      visibility: 'public'
    })
    .select()
    .single();

  if (postError) throw postError;

  return { ...post, product, auction };
}

async function createServicePost(user, index) {
  const services = user.services || [];
  const serviceName = services[index % services.length] || `Professional Service ${index + 1}`;

  const basePrice = getServicePrice(user.username);
  const price = Math.round((basePrice + Math.random() * basePrice * 0.3) * 100) / 100;

  // Create service
  const { data: service, error: serviceError } = await supabase
    .from('services')
    .insert({
      seller_id: user.id,
      title: serviceName,
      description: `Professional ${serviceName.toLowerCase()} service. ${getServiceDescription(user.username)}. Satisfaction guaranteed!`,
      price: price,
      images: generateServiceImages(serviceName),
      tags: generateTags(user.username),
      delivery_time_days: Math.floor(Math.random() * 14) + 1,
      revision_count: Math.floor(Math.random() * 3) + 1,
      category_path: getCategoryPath(user.username)
    })
    .select()
    .single();

  if (serviceError) throw serviceError;

  // Create post
  const { data: post, error: postError } = await supabase
    .from('posts')
    .insert({
      user_id: user.id,
      type: 'service',
      content: `💼 Offering: ${serviceName}! Professional service starting at $${price}. ${service.description}`,
      images: service.images.slice(0, 2),
      tags: ['service', ...generateTags(user.username)],
      visibility: 'public'
    })
    .select()
    .single();

  if (postError) throw postError;

  return { ...post, service };
}

async function createVlogPost(user, index) {
  const topics = [
    'Behind the scenes of my latest creation',
    'Tips and tricks for aspiring creators',
    'My creative process explained',
    'Answering your frequently asked questions',
    'Showcasing my workshop/studio',
    'New techniques I\'ve learned',
    'Customer testimonials and stories',
    'Upcoming projects and collaborations'
  ];

  const topic = topics[index % topics.length];
  const hasPrice = Math.random() < 0.3; // 30% have pricing

  const { data: post, error: postError } = await supabase
    .from('posts')
    .insert({
      user_id: user.id,
      type: 'vlog',
      content: `🎥 ${topic}! ${hasPrice ? `DM for custom orders starting at $${getBasePrice(user.username)}.` : 'Follow for more creative content!'}\n\n#${user.username} #artisan #creative #${getHashtag(user.username)}`,
      images: generateVlogImages(topic),
      tags: ['vlog', 'behind-the-scenes', ...generateTags(user.username)],
      visibility: 'public'
    })
    .select()
    .single();

  if (postError) throw postError;

  return post;
}

// Helper functions
function getBasePrice(username) {
  const priceMap = {
    'EcoFashionStudio': 45, 'UrbanStreetArt': 85, 'LuxuryAccessories': 150,
    'ArtisanWoodworks': 200, 'GardenDesignPro': 75, 'HomeArtStudio': 120,
    'GadgetMods': 300, 'SmartHomeHub': 180, 'AudioCrafters': 250,
    'ModernArtGallery': 400, 'SculptureStudio': 600, 'VintageTreasures': 150,
    'CustomGearCo': 90, 'AdventureOutfitters': 65, 'FitnessForge': 150,
    'IndieAuthorHub': 15, 'VinylVault': 75, 'FilmGearPro': 200,
    'NaturalGlow': 35, 'WellnessWarrior': 50, 'AromaTherapy': 40,
    'CustomCarMods': 500, 'ClassicCarCare': 300, 'AutoStyleDesign': 200,
    'STEMplay': 25, 'BoardGameForge': 45, 'FigureForge': 80,
    'ArtisanBakes': 12, 'CraftBrewCo': 25, 'GourmetImports': 30
  };
  return priceMap[username] || 50;
}

function getServicePrice(username) {
  const priceMap = {
    'EcoFashionStudio': 150, 'UrbanStreetArt': 200, 'LuxuryAccessories': 300,
    'ArtisanWoodworks': 400, 'GardenDesignPro': 120, 'HomeArtStudio': 180,
    'GadgetMods': 100, 'SmartHomeHub': 250, 'AudioCrafters': 150,
    'ModernArtGallery': 500, 'SculptureStudio': 800, 'VintageTreasures': 100,
    'CustomGearCo': 120, 'AdventureOutfitters': 80, 'FitnessForge': 80,
    'IndieAuthorHub': 200, 'VinylVault': 50, 'FilmGearPro': 150,
    'NaturalGlow': 100, 'WellnessWarrior': 60, 'AromaTherapy': 80,
    'CustomCarMods': 300, 'ClassicCarCare': 200, 'AutoStyleDesign': 250,
    'STEMplay': 75, 'BoardGameForge': 150, 'FigureForge': 120,
    'ArtisanBakes': 50, 'CraftBrewCo': 30, 'GourmetImports': 75
  };
  return priceMap[username] || 100;
}

function generateProductImages(_productName: string): string[] {
  const baseImages = [
    `https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop&q=80`,
    `https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=400&h=400&fit=crop&q=80`,
    `https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop&q=80`,
    `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&q=80`
  ];
  return baseImages.slice(0, Math.floor(Math.random() * 2) + 3); // 3-4 images
}

function generateServiceImages(_serviceName: string): string[] {
  return [
    `https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=400&fit=crop&q=80`,
    `https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=400&fit=crop&q=80`
  ];
}

function generateVlogImages(_topic: string): string[] {
  return [
    `https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400&h=400&fit=crop&q=80`,
    `https://images.unsplash.com/photo-1493612276216-ee3925520721?w=400&h=400&fit=crop&q=80`
  ];
}

function getCategoryPath(username) {
  const categoryMap = {
    'EcoFashionStudio': ['Fashion', 'Apparel', 'Sustainable'],
    'UrbanStreetArt': ['Fashion', 'Apparel', 'Streetwear'],
    'LuxuryAccessories': ['Fashion', 'Accessories', 'Luxury'],
    'ArtisanWoodworks': ['Home', 'Garden', 'Furniture'],
    'GardenDesignPro': ['Home', 'Garden', 'Landscaping'],
    'HomeArtStudio': ['Home', 'Decor', 'Art'],
    'GadgetMods': ['Electronics', 'Tech', 'Custom'],
    'SmartHomeHub': ['Electronics', 'Tech', 'Smart Home'],
    'AudioCrafters': ['Electronics', 'Tech', 'Audio'],
    'ModernArtGallery': ['Art', 'Collectibles', 'Contemporary'],
    'SculptureStudio': ['Art', 'Collectibles', 'Sculpture'],
    'VintageTreasures': ['Art', 'Collectibles', 'Vintage'],
    'CustomGearCo': ['Sports', 'Outdoors', 'Custom'],
    'AdventureOutfitters': ['Sports', 'Outdoors', 'Gear'],
    'FitnessForge': ['Sports', 'Outdoors', 'Fitness'],
    'IndieAuthorHub': ['Books', 'Media', 'Literature'],
    'VinylVault': ['Books', 'Media', 'Music'],
    'FilmGearPro': ['Books', 'Media', 'Film'],
    'NaturalGlow': ['Health', 'Beauty', 'Skincare'],
    'WellnessWarrior': ['Health', 'Beauty', 'Fitness'],
    'AromaTherapy': ['Health', 'Beauty', 'Wellness'],
    'CustomCarMods': ['Automotive', 'Custom', 'Performance'],
    'ClassicCarCare': ['Automotive', 'Restoration', 'Vintage'],
    'AutoStyleDesign': ['Automotive', 'Interior', 'Custom'],
    'STEMplay': ['Toys', 'Games', 'Educational'],
    'BoardGameForge': ['Toys', 'Games', 'Board Games'],
    'FigureForge': ['Toys', 'Games', 'Collectibles'],
    'ArtisanBakes': ['Food', 'Beverage', 'Bakery'],
    'CraftBrewCo': ['Food', 'Beverage', 'Beer'],
    'GourmetImports': ['Food', 'Beverage', 'Specialty']
  };
  return categoryMap[username] || ['General'];
}

function getMaterial(username) {
  const materialMap = {
    'EcoFashionStudio': 'Organic Cotton',
    'UrbanStreetArt': 'Cotton Blend',
    'LuxuryAccessories': 'Leather',
    'ArtisanWoodworks': 'Hardwood',
    'GardenDesignPro': 'Various',
    'HomeArtStudio': 'Canvas',
    'GadgetMods': 'Various',
    'SmartHomeHub': 'Electronic',
    'AudioCrafters': 'Various',
    'ModernArtGallery': 'Canvas',
    'SculptureStudio': 'Bronze',
    'VintageTreasures': 'Various',
    'CustomGearCo': 'Synthetic',
    'AdventureOutfitters': 'Nylon',
    'FitnessForge': 'Steel',
    'IndieAuthorHub': 'Paper',
    'VinylVault': 'Vinyl',
    'FilmGearPro': 'Various',
    'NaturalGlow': 'Natural',
    'WellnessWarrior': 'Various',
    'AromaTherapy': 'Glass',
    'CustomCarMods': 'Various',
    'ClassicCarCare': 'Various',
    'AutoStyleDesign': 'Leather',
    'STEMplay': 'Plastic',
    'BoardGameForge': 'Cardboard',
    'FigureForge': 'Plastic',
    'ArtisanBakes': 'Various',
    'CraftBrewCo': 'Glass',
    'GourmetImports': 'Various'
  };
  return materialMap[username] || 'Various';
}

function getProductDescription(username) {
  const descMap = {
    'EcoFashionStudio': 'eco-conscious fashion lovers',
    'UrbanStreetArt': 'streetwear enthusiasts',
    'LuxuryAccessories': 'discerning fashionistas',
    'ArtisanWoodworks': 'home decor enthusiasts',
    'GardenDesignPro': 'garden lovers',
    'HomeArtStudio': 'art collectors',
    'GadgetMods': 'tech enthusiasts',
    'SmartHomeHub': 'smart home users',
    'AudioCrafters': 'audio aficionados',
    'ModernArtGallery': 'art lovers',
    'SculptureStudio': 'sculpture collectors',
    'VintageTreasures': 'history buffs',
    'CustomGearCo': 'athletes and fitness enthusiasts',
    'AdventureOutfitters': 'outdoor adventurers',
    'FitnessForge': 'fitness professionals',
    'IndieAuthorHub': 'book lovers',
    'VinylVault': 'music collectors',
    'FilmGearPro': 'filmmakers and content creators',
    'NaturalGlow': 'beauty enthusiasts',
    'WellnessWarrior': 'health-conscious individuals',
    'AromaTherapy': 'wellness seekers',
    'CustomCarMods': 'car enthusiasts',
    'ClassicCarCare': 'classic car owners',
    'AutoStyleDesign': 'automotive luxury buyers',
    'STEMplay': 'young learners and parents',
    'BoardGameForge': 'board game enthusiasts',
    'FigureForge': 'collectors and gamers',
    'ArtisanBakes': 'food lovers',
    'CraftBrewCo': 'craft beer enthusiasts',
    'GourmetImports': 'culinary adventurers'
  };
  return descMap[username] || 'quality-conscious buyers';
}

function getServiceDescription(username) {
  const descMap = {
    'EcoFashionStudio': 'Sustainable fashion design and eco-friendly wardrobe consulting',
    'UrbanStreetArt': 'Custom graphic design and brand collaboration',
    'LuxuryAccessories': 'Personal styling and custom jewelry design',
    'ArtisanWoodworks': 'Custom furniture design and woodworking workshops',
    'GardenDesignPro': 'Landscape design and garden maintenance services',
    'HomeArtStudio': 'Custom interior design and art consultation',
    'GadgetMods': 'Custom PC building and tech support services',
    'SmartHomeHub': 'Smart home installation and automation consulting',
    'AudioCrafters': 'Audio equipment repair and custom sound system design',
    'ModernArtGallery': 'Custom art commissions and art consultation',
    'SculptureStudio': 'Custom sculpture creation and art restoration',
    'VintageTreasures': 'Antique appraisal and collection management',
    'CustomGearCo': 'Custom sports gear design and performance consulting',
    'AdventureOutfitters': 'Adventure guiding and gear rental services',
    'FitnessForge': 'Personal training and custom fitness equipment design',
    'IndieAuthorHub': 'Ghostwriting and book editing services',
    'VinylVault': 'Record cleaning and audio restoration services',
    'FilmGearPro': 'Equipment rental and film production support',
    'NaturalGlow': 'Skincare consultations and beauty treatments',
    'WellnessWarrior': 'Personal training and nutrition coaching',
    'AromaTherapy': 'Aromatherapy sessions and custom essential oil blends',
    'CustomCarMods': 'Vehicle customization and performance tuning',
    'ClassicCarCare': 'Classic car restoration and maintenance',
    'AutoStyleDesign': 'Custom automotive interior design and upholstery',
    'STEMplay': 'STEM curriculum design and educational consulting',
    'BoardGameForge': 'Custom board game design and creation',
    'FigureForge': 'Custom action figure design and 3D modeling',
    'ArtisanBakes': 'Custom cake design and baking classes',
    'CraftBrewCo': 'Brewery tours and beer tasting events',
    'GourmetImports': 'Culinary consulting and specialty food sourcing'
  };
  return descMap[username] || 'Professional service delivery';
}

function getHashtag(username) {
  const hashtagMap = {
    'EcoFashionStudio': 'SustainableFashion',
    'UrbanStreetArt': 'Streetwear',
    'LuxuryAccessories': 'LuxuryFashion',
    'ArtisanWoodworks': 'Woodworking',
    'GardenDesignPro': 'Gardening',
    'HomeArtStudio': 'HomeDecor',
    'GadgetMods': 'TechMods',
    'SmartHomeHub': 'SmartHome',
    'AudioCrafters': 'AudioEngineering',
    'ModernArtGallery': 'ContemporaryArt',
    'SculptureStudio': 'Sculpture',
    'VintageTreasures': 'Antiques',
    'CustomGearCo': 'CustomGear',
    'AdventureOutfitters': 'OutdoorAdventure',
    'FitnessForge': 'Fitness',
    'IndieAuthorHub': 'IndieAuthor',
    'VinylVault': 'VinylRecords',
    'FilmGearPro': 'Filmmaking',
    'NaturalGlow': 'NaturalBeauty',
    'WellnessWarrior': 'Wellness',
    'AromaTherapy': 'Aromatherapy',
    'CustomCarMods': 'CarMods',
    'ClassicCarCare': 'ClassicCars',
    'AutoStyleDesign': 'AutoStyle',
    'STEMplay': 'STEM',
    'BoardGameForge': 'BoardGames',
    'FigureForge': 'Collectibles',
    'ArtisanBakes': 'ArtisanBakery',
    'CraftBrewCo': 'CraftBeer',
    'GourmetImports': 'GourmetFood'
  };
  return hashtagMap[username] || 'Artisan';
}

function generateTags(username) {
  const baseTags = ['artisan', 'handmade', 'custom'];
  const specificTags = {
    'EcoFashionStudio': ['sustainable', 'eco-friendly', 'organic'],
    'UrbanStreetArt': ['streetwear', 'urban', 'graphic-design'],
    'LuxuryAccessories': ['luxury', 'fashion', 'accessories'],
    'ArtisanWoodworks': ['woodworking', 'furniture', 'craftsmanship'],
    'GardenDesignPro': ['gardening', 'landscaping', 'outdoor'],
    'HomeArtStudio': ['art', 'decor', 'interior-design'],
    'GadgetMods': ['technology', 'custom-pc', 'gaming'],
    'SmartHomeHub': ['smart-home', 'iot', 'automation'],
    'AudioCrafters': ['audio', 'music', 'sound-design'],
    'ModernArtGallery': ['art', 'contemporary', 'gallery'],
    'SculptureStudio': ['sculpture', 'metalwork', 'art'],
    'VintageTreasures': ['antiques', 'vintage', 'collectibles'],
    'CustomGearCo': ['sports', 'custom-gear', 'athletic'],
    'AdventureOutfitters': ['outdoor', 'adventure', 'gear'],
    'FitnessForge': ['fitness', 'equipment', 'training'],
    'IndieAuthorHub': ['books', 'writing', 'literature'],
    'VinylVault': ['music', 'vinyl', 'records'],
    'FilmGearPro': ['film', 'cinematography', 'production'],
    'NaturalGlow': ['skincare', 'natural', 'beauty'],
    'WellnessWarrior': ['wellness', 'fitness', 'health'],
    'AromaTherapy': ['aromatherapy', 'essential-oils', 'wellness'],
    'CustomCarMods': ['automotive', 'customization', 'performance'],
    'ClassicCarCare': ['classic-cars', 'restoration', 'automotive'],
    'AutoStyleDesign': ['automotive', 'interior', 'luxury'],
    'STEMplay': ['education', 'stem', 'learning'],
    'BoardGameForge': ['games', 'board-games', 'entertainment'],
    'FigureForge': ['collectibles', 'figures', 'gaming'],
    'ArtisanBakes': ['bakery', 'food', 'artisan'],
    'CraftBrewCo': ['beer', 'craft-brewing', 'alcohol'],
    'GourmetImports': ['food', 'gourmet', 'imports']
  };
  return [...baseTags, ...(specificTags[username] || [])];
}

// Create social interactions (follows, likes, comments)
async function createSocialInteractions(users, posts) {
  console.log('💬 Creating social interactions...');
  
  let followsCount = 0
  let likesCount = 0
  let commentsCount = 0

  // Create follows (each user follows 3-8 random users)
  for (const user of users) {
    const followCount = Math.floor(Math.random() * 6) + 3
    const usersToFollow = users
      .filter(u => u.id !== user.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, followCount)

    for (const followedUser of usersToFollow) {
      const { error } = await supabase
        .from('follows')
        .insert({
          follower_id: user.id,
          followed_id: followedUser.id,
        })
        .select()
        .single()

      if (!error) followsCount++
    }
  }

  // Create likes (each post gets 0-20 random likes)
  for (const post of posts) {
    const likeCount = Math.floor(Math.random() * 21)
    const usersToLike = users
      .filter(u => u.id !== post.user_id)
      .sort(() => Math.random() - 0.5)
      .slice(0, likeCount)

    for (const user of usersToLike) {
      const { error } = await supabase
        .from('post_likes')
        .insert({
          post_id: post.id,
          user_id: user.id,
        })

      if (!error) likesCount++
    }
  }

  // Create comments (30% of posts get 1-5 comments)
  for (const post of posts) {
    if (Math.random() < 0.3) {
      const commentCount = Math.floor(Math.random() * 5) + 1
      const usersToComment = users
        .filter(u => u.id !== post.user_id)
        .sort(() => Math.random() - 0.5)
        .slice(0, commentCount)

      for (const user of usersToComment) {
        const { error } = await supabase
          .from('post_comments')
          .insert({
            post_id: post.id,
            user_id: user.id,
            content: faker.lorem.sentence({ min: 5, max: 20 }),
          })

        if (!error) commentsCount++
      }
    }
  }

  console.log(`✅ Created ${followsCount} follows, ${likesCount} likes, ${commentsCount} comments`)
  return { followsCount, likesCount, commentsCount }
}

// Create sample orders (for testing)
async function createSampleOrders(users) {
  console.log('🛒 Creating sample orders...')
  
  let ordersCount = 0

  // Get some products
  const { data: products } = await supabase
    .from('products')
    .select('id, user_id, price, title')
    .eq('status', 'active')
    .limit(50)

  if (!products || products.length === 0) {
    console.log('⚠️  No products found, skipping orders')
    return 0
  }

  // Create 10-20 sample orders
  const orderCount = Math.floor(Math.random() * 11) + 10
  const buyers = users.filter(u => u.role !== 'seller' || Math.random() < 0.3)

  for (let i = 0; i < orderCount && buyers.length > 0; i++) {
    const buyer = buyers[Math.floor(Math.random() * buyers.length)]
    const product = products[Math.floor(Math.random() * products.length)]
    
    if (!product || !buyer) continue

    const quantity = Math.floor(Math.random() * 3) + 1
    const total = product.price * quantity

    // Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: buyer.id,
        total_amount: total,
        currency: 'USD',
        shipping_amount: total * 0.1,
        tax_amount: total * 0.08,
        status: Math.random() < 0.7 ? 'paid' : 'pending',
        shipping_address: {
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          address: faker.location.streetAddress(),
          city: faker.location.city(),
          state: faker.location.state(),
          zipCode: faker.location.zipCode(),
          country: 'US',
        },
      })
      .select()
      .single()

    if (orderError) continue

    // Create order items
    await supabase
      .from('order_items')
      .insert({
        order_id: order.id,
        product_id: product.id,
        quantity: quantity,
        unit_price: product.price,
        currency: 'USD',
      })

    // Create payment if order is paid
    if (order.status === 'paid') {
      await supabase
        .from('payments')
        .insert({
          order_id: order.id,
          buyer_id: buyer.id,
          amount: total,
          currency: 'USD',
          provider: 'stripe',
          status: 'captured',
        })
    }

    ordersCount++
  }

  console.log(`✅ Created ${ordersCount} sample orders`)
  return ordersCount
}

// Main seeding function
async function seedDatabase() {
  try {
    console.log('🌱 Starting comprehensive Bor seeding...')

    // Clean database
    await cleanDatabase()

    // Create users
    const users = await createUsers()
    console.log(`✅ Created ${users.length} users`)

    // Create posts (which also creates products, auctions, services)
    const posts = await createPosts(users)
    console.log(`✅ Created ${posts.length} posts`)

    // Create social interactions
    await createSocialInteractions(users, posts)

    // Create sample orders
    await createSampleOrders(users)

    // Update analytics
    await supabase.rpc('update_daily_stats')
    console.log('✅ Updated analytics')

    console.log('🎉 Database seeding completed successfully!')
    console.log(`📊 Summary:`)
    console.log(`   - Users: ${users.length} (30 total across 10 segments)`)
    console.log(`   - Posts: ${posts.length} (300-600 total)`)
    console.log(`   - Segments: 10`)
    console.log(`   - Accounts per segment: 3`)
    console.log(`   - Post distribution: 60% products, 20% auctions, 10% services, 10% vlogs`)

  } catch (error) {
    console.error('❌ Error during seeding:', error)
    throw error
  }
}

// Export for use in other scripts
export { seedDatabase, cleanDatabase, createUsers, createPosts, createSocialInteractions, createSampleOrders }

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase().catch(console.error);
}