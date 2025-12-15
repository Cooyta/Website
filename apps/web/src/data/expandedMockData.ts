import { VerificationBadge } from '@/contexts/UserContext';

export interface ExpandedSeller {
  id: number;
  name: string;
  username: string;
  avatar: string;
  rating: number;
  followers: number;
  verified: boolean;
  badges: VerificationBadge[];
  bio: string;
  joinedDate: string;
  totalSales: number;
  responseTime: string;
  isFollowed: boolean;
  location: string;
  distance: number;
  sellerType: 'selling' | 'industrial' | 'auction' | 'blog';
  theme: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export interface ExpandedProduct {
  id: number;
  title: string;
  price: number;
  image: string;
  seller: string;
  sellerId: number;
  category: string;
  subcategory: string;
  subSubcategory?: string;
  material: string;
  brand: string;
  condition: 'new' | 'used' | 'refurbished';
  sellerType: 'artisan' | 'professional' | 'hybrid' | 'reseller';
  rating: number;
  reviews: number;
  description: string;
  inStock: boolean;
  saleType: 'selling' | 'auction' | 'negotiable';
  auctionEndDate?: Date;
  discount: number;
  qtySold: number;
  type: string;
  quality: string;
  distance: number;
  tags: string[];
  postVisibility: 'public' | 'followers' | 'followers-of-followers';
  watchers?: number;
}

// Helper function to get account type based on distribution
const getAccountTypeForIndex = (index: number, total: number): 'selling' | 'industrial' | 'auction' | 'blog' => {
  // 60% selling, 10% industrial, 10% auction, 20% blog
  const position = index / total;
  if (position < 0.6) return 'selling';
  if (position < 0.7) return 'industrial';
  if (position < 0.8) return 'auction';
  return 'blog';
};

// Generate 200 sellers across all categories
export const expandedSellers: ExpandedSeller[] = [
  // Technology Sellers (30)
  ...Array.from({ length: 30 }, (_, i) => ({
    id: i + 1,
    name: `Tech ${['Pro', 'Innovate', 'Solutions', 'Hub', 'World', 'Zone', 'Studio', 'Lab', 'Gear', 'Supply'][i % 10]} ${Math.floor(i / 10) + 1}`,
    username: `@tech${i + 1}`,
    avatar: `https://images.unsplash.com/photo-${1500000000000 + i * 1000000}?w=100&h=100&fit=crop`,
    rating: 4.3 + Math.random() * 0.7,
    followers: Math.floor(Math.random() * 5000) + 100,
    verified: Math.random() > 0.5,
    badges: Math.random() > 0.5 ? (['verified', 'industry'] as VerificationBadge[]) : (['verified'] as VerificationBadge[]),
    bio: getAccountTypeForIndex(i, 30) === 'selling' ? 'Quality technology products at competitive prices' :
         getAccountTypeForIndex(i, 30) === 'industrial' ? 'Industrial technology solutions and equipment' :
         getAccountTypeForIndex(i, 30) === 'auction' ? 'Exciting technology auctions and rare finds' :
         'Technology insights and custom tech solutions',
    joinedDate: `${2018 + Math.floor(Math.random() * 6)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}`,
    totalSales: Math.floor(Math.random() * 10000) + 500,
    responseTime: `${Math.floor(Math.random() * 24) + 1}h`,
    isFollowed: Math.random() > 0.7,
    location: ['San Francisco, CA', 'Seattle, WA', 'Austin, TX', 'New York, NY'][Math.floor(Math.random() * 4)],
    distance: Math.floor(Math.random() * 500) + 1,
    sellerType: getAccountTypeForIndex(i, 30),
    theme: {
      primary: 'hsl(220, 90%, 50%)',
      secondary: 'hsl(220, 20%, 90%)',
      accent: 'hsl(220, 80%, 60%)'
    }
  })),
  
  // Fashion Sellers (40)
  ...Array.from({ length: 40 }, (_, i) => ({
    id: i + 31,
    name: `Fashion ${['Boutique', 'Style', 'Trends', 'Couture', 'Designs', 'Atelier', 'House', 'Studio', 'Collection', 'Label'][i % 10]} ${Math.floor(i / 10) + 1}`,
    username: `@fashion${i + 1}`,
    avatar: `https://images.unsplash.com/photo-${1510000000000 + i * 1000000}?w=100&h=100&fit=crop`,
    rating: 4.4 + Math.random() * 0.6,
    followers: Math.floor(Math.random() * 8000) + 200,
    verified: Math.random() > 0.4,
    badges: Math.random() > 0.6 ? (['verified', 'artisan', 'eco-friendly'] as VerificationBadge[]) : (['verified'] as VerificationBadge[]),
    bio: getAccountTypeForIndex(i, 40) === 'selling' ? 'Quality fashion products at competitive prices' :
         getAccountTypeForIndex(i, 40) === 'industrial' ? 'Fashion manufacturing and bulk supplies' :
         getAccountTypeForIndex(i, 40) === 'auction' ? 'Exclusive fashion auctions and rare pieces' :
         'Fashion inspiration and custom design services',
    joinedDate: `${2017 + Math.floor(Math.random() * 7)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}`,
    totalSales: Math.floor(Math.random() * 15000) + 300,
    responseTime: `${Math.floor(Math.random() * 12) + 1}h`,
    isFollowed: Math.random() > 0.6,
    location: ['Los Angeles, CA', 'New York, NY', 'Miami, FL', 'Chicago, IL'][Math.floor(Math.random() * 4)],
    distance: Math.floor(Math.random() * 500) + 1,
    sellerType: getAccountTypeForIndex(i, 40),
    theme: {
      primary: 'hsl(340, 80%, 55%)',
      secondary: 'hsl(340, 30%, 95%)',
      accent: 'hsl(340, 70%, 65%)'
    }
  })),
  
  // Home & Furniture Sellers (30)
  ...Array.from({ length: 30 }, (_, i) => ({
    id: i + 71,
    name: `Home ${['Decor', 'Living', 'Furniture', 'Essentials', 'Designs', 'Craft', 'Studio', 'Works', 'Interiors', 'Space'][i % 10]} ${Math.floor(i / 10) + 1}`,
    username: `@home${i + 1}`,
    avatar: `https://images.unsplash.com/photo-${1520000000000 + i * 1000000}?w=100&h=100&fit=crop`,
    rating: 4.5 + Math.random() * 0.5,
    followers: Math.floor(Math.random() * 6000) + 150,
    verified: Math.random() > 0.5,
    badges: Math.random() > 0.5 ? (['verified', 'artisan'] as VerificationBadge[]) : (['eco-friendly'] as VerificationBadge[]),
    bio: getAccountTypeForIndex(i, 30) === 'selling' ? 'Quality home and furniture products' :
         getAccountTypeForIndex(i, 30) === 'industrial' ? 'Industrial furniture and home supplies' :
         getAccountTypeForIndex(i, 30) === 'auction' ? 'Exclusive home decor auctions' :
         'Home design inspiration and custom furniture',
    joinedDate: `${2016 + Math.floor(Math.random() * 8)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}`,
    totalSales: Math.floor(Math.random() * 8000) + 400,
    responseTime: `${Math.floor(Math.random() * 48) + 1}h`,
    isFollowed: Math.random() > 0.7,
    location: ['Portland, OR', 'Denver, CO', 'Nashville, TN', 'Boston, MA'][Math.floor(Math.random() * 4)],
    distance: Math.floor(Math.random() * 500) + 1,
    sellerType: getAccountTypeForIndex(i, 30),
    theme: {
      primary: 'hsl(30, 60%, 50%)',
      secondary: 'hsl(30, 40%, 95%)',
      accent: 'hsl(30, 70%, 60%)'
    }
  })),
  
  // Beauty & Health Sellers (30)
  ...Array.from({ length: 30 }, (_, i) => ({
    id: i + 101,
    name: `Beauty ${['Hub', 'Essentials', 'Naturals', 'Glow', 'Care', 'Organic', 'Pure', 'Bliss', 'Studio', 'Spa'][i % 10]} ${Math.floor(i / 10) + 1}`,
    username: `@beauty${i + 1}`,
    avatar: `https://images.unsplash.com/photo-${1530000000000 + i * 1000000}?w=100&h=100&fit=crop`,
    rating: 4.6 + Math.random() * 0.4,
    followers: Math.floor(Math.random() * 10000) + 500,
    verified: Math.random() > 0.4,
    badges: Math.random() > 0.4 ? (['verified', 'eco-friendly', 'top-seller'] as VerificationBadge[]) : (['eco-friendly'] as VerificationBadge[]),
    bio: getAccountTypeForIndex(i, 30) === 'selling' ? 'Quality beauty and health products' :
         getAccountTypeForIndex(i, 30) === 'industrial' ? 'Professional beauty supplies and equipment' :
         getAccountTypeForIndex(i, 30) === 'auction' ? 'Exclusive beauty product auctions' :
         'Beauty tips and custom beauty consultations',
    joinedDate: `${2019 + Math.floor(Math.random() * 5)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}`,
    totalSales: Math.floor(Math.random() * 20000) + 1000,
    responseTime: `${Math.floor(Math.random() * 6) + 1}h`,
    isFollowed: Math.random() > 0.5,
    location: ['San Diego, CA', 'Phoenix, AZ', 'Atlanta, GA', 'Dallas, TX'][Math.floor(Math.random() * 4)],
    distance: Math.floor(Math.random() * 500) + 1,
    sellerType: getAccountTypeForIndex(i, 30),
    theme: {
      primary: 'hsl(300, 70%, 55%)',
      secondary: 'hsl(300, 25%, 95%)',
      accent: 'hsl(300, 60%, 65%)'
    }
  })),
  
  // Arts & Crafts Sellers (40)
  ...Array.from({ length: 40 }, (_, i) => ({
    id: i + 131,
    name: `Artisan ${['Crafts', 'Studio', 'Works', 'Creations', 'Designs', 'Gallery', 'Workshop', 'Collective', 'Art', 'Hand'][i % 10]} ${Math.floor(i / 10) + 1}`,
    username: `@artisan${i + 1}`,
    avatar: `https://images.unsplash.com/photo-${1540000000000 + i * 1000000}?w=100&h=100&fit=crop`,
    rating: 4.7 + Math.random() * 0.3,
    followers: Math.floor(Math.random() * 3000) + 100,
    verified: Math.random() > 0.6,
    badges: (['artisan', 'eco-friendly'] as VerificationBadge[]),
    bio: getAccountTypeForIndex(i, 40) === 'selling' ? 'Handcrafted arts and crafts products' :
         getAccountTypeForIndex(i, 40) === 'industrial' ? 'Artisanal manufacturing and supplies' :
         getAccountTypeForIndex(i, 40) === 'auction' ? 'Rare and unique art auctions' :
         'Art inspiration and custom commissions',
    joinedDate: `${2015 + Math.floor(Math.random() * 9)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}`,
    totalSales: Math.floor(Math.random() * 5000) + 200,
    responseTime: `${Math.floor(Math.random() * 72) + 1}h`,
    isFollowed: Math.random() > 0.8,
    location: ['Santa Fe, NM', 'Asheville, NC', 'Boulder, CO', 'Burlington, VT'][Math.floor(Math.random() * 4)],
    distance: Math.floor(Math.random() * 500) + 1,
    sellerType: getAccountTypeForIndex(i, 40),
    theme: {
      primary: 'hsl(160, 60%, 45%)',
      secondary: 'hsl(160, 30%, 95%)',
      accent: 'hsl(160, 50%, 55%)'
    }
  })),
  
  // Toys & Hobbies Sellers (30)
  ...Array.from({ length: 30 }, (_, i) => ({
    id: i + 171,
    name: `Hobby ${['Shop', 'World', 'Zone', 'Corner', 'Hub', 'Store', 'Depot', 'Center', 'Plaza', 'Market'][i % 10]} ${Math.floor(i / 10) + 1}`,
    username: `@hobby${i + 1}`,
    avatar: `https://images.unsplash.com/photo-${1550000000000 + i * 1000000}?w=100&h=100&fit=crop`,
    rating: 4.4 + Math.random() * 0.6,
    followers: Math.floor(Math.random() * 4000) + 200,
    verified: Math.random() > 0.5,
    badges: Math.random() > 0.7 ? (['verified', 'top-seller'] as VerificationBadge[]) : (['verified'] as VerificationBadge[]),
    bio: getAccountTypeForIndex(i, 30) === 'selling' ? 'Quality toys and hobby products' :
         getAccountTypeForIndex(i, 30) === 'industrial' ? 'Educational and professional toys' :
         getAccountTypeForIndex(i, 30) === 'auction' ? 'Rare collectible toys and auctions' :
         'Toy reviews and custom toy recommendations',
    joinedDate: `${2017 + Math.floor(Math.random() * 7)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}`,
    totalSales: Math.floor(Math.random() * 12000) + 600,
    responseTime: `${Math.floor(Math.random() * 24) + 1}h`,
    isFollowed: Math.random() > 0.7,
    location: ['Orlando, FL', 'San Antonio, TX', 'Las Vegas, NV', 'Columbus, OH'][Math.floor(Math.random() * 4)],
    distance: Math.floor(Math.random() * 500) + 1,
    sellerType: getAccountTypeForIndex(i, 30),
    theme: {
      primary: 'hsl(45, 90%, 55%)',
      secondary: 'hsl(45, 50%, 95%)',
      accent: 'hsl(45, 80%, 65%)'
    }
  }))
];

// Generate 800+ products (15 per seller on average, mixed types)
export const generateExpandedProducts = (): ExpandedProduct[] => {
  const products: ExpandedProduct[] = [];
  let productId = 1;
  
  const categories = [
    {
      name: 'Technology & Electronics',
      subcats: [
        { name: 'Laptops', segments: ['Gaming Laptops', 'Business Laptops', 'Chromebooks', 'Ultrabooks', '2-in-1 Laptops'] },
        { name: 'Desktops', segments: ['Pre-built Desktops', 'Custom PCs', 'Workstations', 'All-in-One PCs', 'Mini PCs'] },
        { name: 'Components', segments: ['CPUs', 'GPUs', 'Motherboards', 'RAM', 'Storage Drives', 'Power Supplies', 'Cooling Systems'] },
        { name: 'Peripherals', segments: ['Monitors', 'Keyboards', 'Mice', 'Headphones', 'Speakers', 'Webcams', 'Microphones'] },
        { name: 'Mobile Phones', segments: ['Android Phones', 'iOS Phones', 'Feature Phones', 'Phone Accessories'] },
        { name: 'Tablets', segments: ['Android Tablets', 'iPad', 'E-Readers', 'Tablet Accessories'] },
        { name: 'Gaming Consoles', segments: ['PlayStation', 'Xbox', 'Nintendo', 'Retro Consoles', 'Gaming Accessories'] },
        { name: 'Audio Equipment', segments: ['Headphones', 'Speakers', 'Microphones', 'Audio Interfaces', 'DJ Equipment'] },
        { name: 'Cameras & Photography', segments: ['DSLR Cameras', 'Mirrorless Cameras', 'Point & Shoot', 'Camera Lenses', 'Photography Accessories'] },
        { name: 'Smart Home & IoT', segments: ['Smart Speakers', 'Smart Displays', 'Smart Lighting', 'Security Cameras', 'Smart Locks', 'Home Automation'] },
        { name: 'Wearable Technology', segments: ['Smartwatches', 'Fitness Trackers', 'Wireless Earbuds', 'VR Headsets', 'AR Glasses'] },
        { name: 'Networking', segments: ['Routers', 'Modems', 'Network Switches', 'WiFi Extenders', 'Network Cables'] },
        { name: 'Computer Accessories', segments: ['USB Drives', 'External Hard Drives', 'Docking Stations', 'Cable Management', 'Computer Cases'] }
      ]
    },
    {
      name: 'Fashion & Accessories',
      subcats: [
        { name: 'Men\'s Clothing', segments: ['T-Shirts & Polo Shirts', 'Shirts & Blouses', 'Pants & Jeans', 'Suits & Blazers', 'Sweaters & Hoodies', 'Underwear & Sleepwear', 'Activewear'] },
        { name: 'Women\'s Clothing', segments: ['Dresses & Skirts', 'Tops & Blouses', 'Pants & Jeans', 'Suits & Blazers', 'Sweaters & Cardigans', 'Lingerie & Sleepwear', 'Maternity Wear', 'Plus Size'] },
        { name: 'Kids & Baby Clothing', segments: ['Baby Clothes', 'Toddler Clothes', 'Kids Clothing', 'Teen Clothing', 'School Uniforms', 'Costumes'] },
        { name: 'Shoes & Footwear', segments: ['Men\'s Shoes', 'Women\'s Shoes', 'Kids Shoes', 'Athletic Shoes', 'Boots', 'Sandals', 'Dress Shoes'] },
        { name: 'Bags & Accessories', segments: ['Handbags', 'Backpacks', 'Wallets', 'Belts', 'Hats & Caps', 'Scarves', 'Gloves'] },
        { name: 'Jewelry & Watches', segments: ['Necklaces', 'Earrings', 'Bracelets', 'Rings', 'Watches', 'Brooches', 'Jewelry Sets'] },
        { name: 'Sunglasses & Eyewear', segments: ['Sunglasses', 'Reading Glasses', 'Sports Glasses', 'Designer Frames'] },
        { name: 'Watches', segments: ['Analog Watches', 'Digital Watches', 'Smartwatches', 'Pocket Watches', 'Watch Accessories'] }
      ]
    },
    {
      name: 'Home, Furniture & Garden',
      subcats: [
        { name: 'Living Room Furniture', segments: ['Sofas & Couches', 'Chairs & Recliners', 'Coffee Tables', 'TV Stands', 'Bookshelves', 'Cabinets & Storage'] },
        { name: 'Bedroom Furniture', segments: ['Beds & Mattresses', 'Dressers', 'Nightstands', 'Wardrobes', 'Vanity Tables', 'Bedroom Sets'] },
        { name: 'Office & Workspace', segments: ['Office Chairs', 'Desks', 'Bookshelves', 'Filing Cabinets', 'Office Storage', 'Standing Desks'] },
        { name: 'Kitchen & Dining', segments: ['Dining Tables', 'Dining Chairs', 'Bar Stools', 'Kitchen Islands', 'Cabinets & Pantries', 'Kitchen Storage'] },
        { name: 'Home Décor & Lighting', segments: ['Wall Art', 'Mirrors', 'Rugs & Carpets', 'Curtains & Blinds', 'Lamps & Lighting', 'Decorative Pillows', 'Vases & Planters'] },
        { name: 'Bathroom', segments: ['Vanities', 'Bathroom Cabinets', 'Shower Enclosures', 'Bathroom Mirrors', 'Bathroom Storage'] },
        { name: 'Garden & Outdoor', segments: ['Outdoor Furniture', 'Gardening Tools', 'Outdoor Lighting', 'Patio & Deck', 'Grills & Outdoor Cooking', 'Garden Decor'] },
        { name: 'Appliances', segments: ['Refrigerators', 'Washers & Dryers', 'Dishwashers', 'Microwaves', 'Coffee Makers', 'Small Appliances'] },
        { name: 'Bedding & Linens', segments: ['Bed Sheets', 'Comforters', 'Pillows', 'Towels', 'Blankets', 'Table Linens'] }
      ]
    },
    {
      name: 'Beauty, Health & Personal Care',
      subcats: [
        { name: 'Makeup & Cosmetics', segments: ['Foundation & Concealer', 'Lip Products', 'Eyeshadow & Eyeliner', 'Mascara & Lashes', 'Blush & Bronzer', 'Makeup Tools', 'Bridal Makeup'] },
        { name: 'Skincare & Haircare', segments: ['Cleansers & Toners', 'Moisturizers', 'Serums & Treatments', 'Sunscreen', 'Hair Shampoos', 'Hair Conditioners', 'Hair Styling'] },
        { name: 'Fragrances & Deodorants', segments: ['Women\'s Perfume', 'Men\'s Cologne', 'Body Sprays', 'Deodorants', 'Candles & Home Fragrance'] },
        { name: 'Nails & Manicure', segments: ['Nail Polish', 'Nail Tools', 'Artificial Nails', 'Nail Art Supplies'] },
        { name: 'Health Supplements', segments: ['Vitamins & Minerals', 'Herbal Supplements', 'Protein Supplements', 'Dietary Supplements'] },
        { name: 'Medical Equipment', segments: ['Blood Pressure Monitors', 'Thermometers', 'Massage Tools', 'First Aid Kits', 'Mobility Aids'] },
        { name: 'Personal Care', segments: ['Oral Care', 'Bath & Body', 'Feminine Hygiene', 'Shaving & Grooming', 'Baby Care'] },
        { name: 'Wellness & Fitness', segments: ['Yoga Equipment', 'Exercise Equipment', 'Massage Tools', 'Meditation Supplies'] }
      ]
    },
    {
      name: 'Arts, Crafts & Handmade',
      subcats: [
        { name: 'Digital Art & 3D Printing', segments: ['Digital Paintings', '3D Printed Models', 'Graphic Design', 'Digital Illustrations', 'NFT Art'] },
        { name: 'Handmade Pottery & Sculpture', segments: ['Ceramics', 'Stoneware', 'Porcelain', 'Sculptures', 'Figurines'] },
        { name: 'Custom Paintings & Murals', segments: ['Oil Paintings', 'Watercolor Art', 'Acrylic Paintings', 'Custom Murals', 'Portrait Art'] },
        { name: 'Handmade Jewelry', segments: ['Necklaces', 'Earrings', 'Bracelets', 'Rings', 'Jewelry Sets', 'Custom Jewelry'] },
        { name: 'Custom Fashion', segments: ['Custom Clothing', 'Embroidered Items', 'Handmade Bags', 'Custom Shoes', 'Textile Art'] },
        { name: 'Woodworking', segments: ['Furniture', 'Decorative Items', 'Kitchenware', 'Musical Instruments', 'Wooden Toys'] },
        { name: 'Leather Goods', segments: ['Wallets', 'Bags', 'Belts', 'Jackets', 'Custom Leather'] },
        { name: 'Paper Crafts', segments: ['Origami', 'Scrapbooking', 'Card Making', 'Paper Flowers', 'Custom Stationery'] },
        { name: 'Textiles & Sewing', segments: ['Quilts', 'Embroidery', 'Knitting', 'Crochet', 'Custom Fabrics'] },
        { name: 'Glass Art', segments: ['Stained Glass', 'Blown Glass', 'Glass Jewelry', 'Decorative Glass'] },
        { name: 'Metal Work', segments: ['Jewelry', 'Sculptures', 'Tools', 'Custom Metal Items'] }
      ]
    },
    {
      name: 'Food & Beverages',
      subcats: [
        { name: 'Homemade Jams & Honey', segments: ['Fruit Jams', 'Vegetable Preserves', 'Honey Products', 'Spice Blends'] },
        { name: 'Custom-Baked Goods', segments: ['Cakes & Cupcakes', 'Cookies & Brownies', 'Bread & Pastries', 'Custom Cakes', 'Dietary Baked Goods'] },
        { name: 'Organic Herbal Teas', segments: ['Herbal Tea Blends', 'Green Teas', 'Black Teas', 'White Teas', 'Custom Tea Blends'] },
        { name: 'Specialty Foods', segments: ['Artisanal Cheeses', 'Cured Meats', 'Organic Produce', 'Gourmet Sauces', 'Spice Mixes'] },
        { name: 'Beverages', segments: ['Craft Beers', 'Artisanal Wines', 'Non-Alcoholic Drinks', 'Coffee Beans', 'Hot Chocolate Mixes'] },
        { name: 'Sweets & Desserts', segments: ['Chocolates', 'Candies', 'Ice Cream', 'Dessert Sauces', 'Custom Desserts'] },
        { name: 'Health Foods', segments: ['Superfood Snacks', 'Protein Bars', 'Organic Snacks', 'Gluten-Free Products'] }
      ]
    }
  ];
  
  const materials = ['Wood', 'Metal', 'Plastic', 'Glass', 'Leather', 'Fabric', 'Ceramic', 'Stone', 'Paper', 'Rubber', 'Silicon', 'Titanium'];
  const brands = ['BrandX', 'ProLine', 'EcoChoice', 'Premium', 'ValuePick', 'Luxury', 'Artisan', 'Custom', 'Elite', 'Classic'];
  const conditions: ('new' | 'used' | 'refurbished')[] = ['new', 'used', 'refurbished'];
  const saleTypes: ('selling' | 'auction' | 'negotiable')[] = ['selling', 'auction', 'negotiable'];
  
  expandedSellers.forEach((seller) => {
    const numProducts = Math.floor(Math.random() * 15) + 5; // 5-20 products per seller

    for (let i = 0; i < numProducts; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const subcategoryObj = category.subcats[Math.floor(Math.random() * category.subcats.length)];
      const subcategory = subcategoryObj.name;
      const subSubcategory = subcategoryObj.segments ? subcategoryObj.segments[Math.floor(Math.random() * subcategoryObj.segments.length)] : undefined;
      const saleType = saleTypes[Math.floor(Math.random() * saleTypes.length)];

      products.push({
        id: productId++,
        title: `${['Premium', 'Deluxe', 'Classic', 'Modern', 'Vintage', 'Custom', 'Pro', 'Elite', 'Handmade', 'Unique'][Math.floor(Math.random() * 10)]} ${subSubcategory || subcategory} Item ${i + 1}`,
        price: Math.floor(Math.random() * 500) + 10,
        image: `https://images.unsplash.com/photo-${1500000000000 + productId * 10000}?w=800&h=800&fit=crop`,
        seller: seller.name,
        sellerId: seller.id,
        category: category.name,
        subcategory: subcategory,
        subSubcategory: subSubcategory,
        material: materials[Math.floor(Math.random() * materials.length)],
        brand: brands[Math.floor(Math.random() * brands.length)],
        condition: conditions[Math.floor(Math.random() * conditions.length)],
        sellerType: seller.sellerType,
        rating: 4.0 + Math.random(),
        reviews: Math.floor(Math.random() * 500) + 10,
        description: `High-quality ${subSubcategory ? subSubcategory.toLowerCase() : subcategory.toLowerCase()} from ${seller.name}. ${seller.sellerType === 'artisan' ? 'Handcrafted with care.' : 'Professional quality guaranteed.'}`,
        inStock: seller.sellerType === 'selling' ? Math.random() > 0.8 : true, // 80% of selling products out of stock
        saleType: saleType,
        auctionEndDate: saleType === 'auction' ? new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000) : undefined,
        discount: Math.random() > 0.6 ? Math.floor(Math.random() * 50) + 5 : 0,
        qtySold: Math.floor(Math.random() * 1000) + 50,
        type: seller.sellerType === 'artisan' ? 'Handmade' : 'Professional',
        quality: conditions[Math.floor(Math.random() * conditions.length)],
        distance: seller.distance,
        tags: [subcategory.toLowerCase(), subSubcategory?.toLowerCase() || '', materials[Math.floor(Math.random() * materials.length)].toLowerCase(), seller.sellerType],
        postVisibility: (['public', 'followers', 'followers-of-followers'] as const)[Math.floor(Math.random() * 3)],
        watchers: saleType === 'auction' ? Math.floor(Math.random() * 100) + 5 : undefined
      });
    }
  });
  
  return products;
};

export const expandedProducts = generateExpandedProducts();
