import { supabase } from '../lib/supabaseClient';

// Comprehensive data seeding script for Findora platform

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

export { SEED_DATA };