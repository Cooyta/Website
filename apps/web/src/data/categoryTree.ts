export interface CategoryItem {
  name: string;
  subcategories?: CategoryItem[];
}

export interface CategoryTree {
  name: string;
  categories: CategoryItem[];
}

export const categoryTree: CategoryTree[] = [
  {
    name: "Professional / Commercial",
    categories: [
      {
        name: "Technology & Electronics",
        subcategories: [
          { name: "Laptops", subcategories: [{ name: "Gaming Laptops" }, { name: "Business Laptops" }, { name: "Chromebooks" }, { name: "Ultrabooks" }, { name: "2-in-1 Laptops" }] },
          { name: "Desktops", subcategories: [{ name: "Pre-built Desktops" }, { name: "Custom PCs" }, { name: "Workstations" }, { name: "All-in-One PCs" }, { name: "Mini PCs" }] },
          { name: "Components", subcategories: [{ name: "CPUs" }, { name: "GPUs" }, { name: "Motherboards" }, { name: "RAM" }, { name: "Storage Drives" }, { name: "Power Supplies" }, { name: "Cooling Systems" }] },
          { name: "Peripherals", subcategories: [{ name: "Monitors" }, { name: "Keyboards" }, { name: "Mice" }, { name: "Headphones" }, { name: "Speakers" }, { name: "Webcams" }, { name: "Microphones" }] },
          { name: "Mobile Phones", subcategories: [{ name: "Android Phones" }, { name: "iOS Phones" }, { name: "Feature Phones" }, { name: "Phone Accessories" }] },
          { name: "Tablets", subcategories: [{ name: "Android Tablets" }, { name: "iPad" }, { name: "E-Readers" }, { name: "Tablet Accessories" }] },
          { name: "Gaming Consoles", subcategories: [{ name: "PlayStation" }, { name: "Xbox" }, { name: "Nintendo" }, { name: "Retro Consoles" }, { name: "Gaming Accessories" }] },
          { name: "Audio Equipment", subcategories: [{ name: "Headphones" }, { name: "Speakers" }, { name: "Microphones" }, { name: "Audio Interfaces" }, { name: "DJ Equipment" }] },
          { name: "Cameras & Photography", subcategories: [{ name: "DSLR Cameras" }, { name: "Mirrorless Cameras" }, { name: "Point & Shoot" }, { name: "Camera Lenses" }, { name: "Photography Accessories" }] },
          { name: "Smart Home & IoT", subcategories: [{ name: "Smart Speakers" }, { name: "Smart Displays" }, { name: "Smart Lighting" }, { name: "Security Cameras" }, { name: "Smart Locks" }, { name: "Home Automation" }] },
          { name: "Wearable Technology", subcategories: [{ name: "Smartwatches" }, { name: "Fitness Trackers" }, { name: "Wireless Earbuds" }, { name: "VR Headsets" }, { name: "AR Glasses" }] },
          { name: "Networking", subcategories: [{ name: "Routers" }, { name: "Modems" }, { name: "Network Switches" }, { name: "WiFi Extenders" }, { name: "Network Cables" }] },
          { name: "Computer Accessories", subcategories: [{ name: "USB Drives" }, { name: "External Hard Drives" }, { name: "Docking Stations" }, { name: "Cable Management" }, { name: "Computer Cases" }] },
        ],
      },
      {
        name: "Fashion & Accessories",
        subcategories: [
          { name: "Men's Clothing", subcategories: [{ name: "T-Shirts & Polo Shirts" }, { name: "Shirts & Blouses" }, { name: "Pants & Jeans" }, { name: "Suits & Blazers" }, { name: "Sweaters & Hoodies" }, { name: "Underwear & Sleepwear" }, { name: "Activewear" }] },
          { name: "Women's Clothing", subcategories: [{ name: "Dresses & Skirts" }, { name: "Tops & Blouses" }, { name: "Pants & Jeans" }, { name: "Suits & Blazers" }, { name: "Sweaters & Cardigans" }, { name: "Lingerie & Sleepwear" }, { name: "Maternity Wear" }, { name: "Plus Size" }] },
          { name: "Kids & Baby Clothing", subcategories: [{ name: "Baby Clothes" }, { name: "Toddler Clothes" }, { name: "Kids Clothing" }, { name: "Teen Clothing" }, { name: "School Uniforms" }, { name: "Costumes" }] },
          { name: "Shoes & Footwear", subcategories: [{ name: "Men's Shoes" }, { name: "Women's Shoes" }, { name: "Kids Shoes" }, { name: "Athletic Shoes" }, { name: "Boots" }, { name: "Sandals" }, { name: "Dress Shoes" }] },
          { name: "Bags & Accessories", subcategories: [{ name: "Handbags" }, { name: "Backpacks" }, { name: "Wallets" }, { name: "Belts" }, { name: "Hats & Caps" }, { name: "Scarves" }, { name: "Gloves" }] },
          { name: "Jewelry & Watches", subcategories: [{ name: "Necklaces" }, { name: "Earrings" }, { name: "Bracelets" }, { name: "Rings" }, { name: "Watches" }, { name: "Brooches" }, { name: "Jewelry Sets" }] },
          { name: "Sunglasses & Eyewear", subcategories: [{ name: "Sunglasses" }, { name: "Reading Glasses" }, { name: "Sports Glasses" }, { name: "Designer Frames" }] },
          { name: "Watches", subcategories: [{ name: "Analog Watches" }, { name: "Digital Watches" }, { name: "Smartwatches" }, { name: "Pocket Watches" }, { name: "Watch Accessories" }] },
        ],
      },
      {
        name: "Home, Furniture & Garden",
        subcategories: [
          { name: "Living Room Furniture", subcategories: [{ name: "Sofas & Couches" }, { name: "Chairs & Recliners" }, { name: "Coffee Tables" }, { name: "TV Stands" }, { name: "Bookshelves" }, { name: "Cabinets & Storage" }] },
          { name: "Bedroom Furniture", subcategories: [{ name: "Beds & Mattresses" }, { name: "Dressers" }, { name: "Nightstands" }, { name: "Wardrobes" }, { name: "Vanity Tables" }, { name: "Bedroom Sets" }] },
          { name: "Office & Workspace", subcategories: [{ name: "Office Chairs" }, { name: "Desks" }, { name: "Bookshelves" }, { name: "Filing Cabinets" }, { name: "Office Storage" }, { name: "Standing Desks" }] },
          { name: "Kitchen & Dining", subcategories: [{ name: "Dining Tables" }, { name: "Dining Chairs" }, { name: "Bar Stools" }, { name: "Kitchen Islands" }, { name: "Cabinets & Pantries" }, { name: "Kitchen Storage" }] },
          { name: "Home Décor & Lighting", subcategories: [{ name: "Wall Art" }, { name: "Mirrors" }, { name: "Rugs & Carpets" }, { name: "Curtains & Blinds" }, { name: "Lamps & Lighting" }, { name: "Decorative Pillows" }, { name: "Vases & Planters" }] },
          { name: "Bathroom", subcategories: [{ name: "Vanities" }, { name: "Bathroom Cabinets" }, { name: "Shower Enclosures" }, { name: "Bathroom Mirrors" }, { name: "Bathroom Storage" }] },
          { name: "Garden & Outdoor", subcategories: [{ name: "Outdoor Furniture" }, { name: "Gardening Tools" }, { name: "Outdoor Lighting" }, { name: "Patio & Deck" }, { name: "Grills & Outdoor Cooking" }, { name: "Garden Decor" }] },
          { name: "Appliances", subcategories: [{ name: "Refrigerators" }, { name: "Washers & Dryers" }, { name: "Dishwashers" }, { name: "Microwaves" }, { name: "Coffee Makers" }, { name: "Small Appliances" }] },
          { name: "Bedding & Linens", subcategories: [{ name: "Bed Sheets" }, { name: "Comforters" }, { name: "Pillows" }, { name: "Towels" }, { name: "Blankets" }, { name: "Table Linens" }] },
        ],
      },
      {
        name: "Beauty, Health & Personal Care",
        subcategories: [
          { name: "Makeup & Cosmetics", subcategories: [{ name: "Foundation & Concealer" }, { name: "Lip Products" }, { name: "Eyeshadow & Eyeliner" }, { name: "Mascara & Lashes" }, { name: "Blush & Bronzer" }, { name: "Makeup Tools" }, { name: "Bridal Makeup" }] },
          { name: "Skincare & Haircare", subcategories: [{ name: "Cleansers & Toners" }, { name: "Moisturizers" }, { name: "Serums & Treatments" }, { name: "Sunscreen" }, { name: "Hair Shampoos" }, { name: "Hair Conditioners" }, { name: "Hair Styling" }] },
          { name: "Fragrances & Deodorants", subcategories: [{ name: "Women's Perfume" }, { name: "Men's Cologne" }, { name: "Body Sprays" }, { name: "Deodorants" }, { name: "Candles & Home Fragrance" }] },
          { name: "Nails & Manicure", subcategories: [{ name: "Nail Polish" }, { name: "Nail Tools" }, { name: "Artificial Nails" }, { name: "Nail Art Supplies" }] },
          { name: "Health Supplements", subcategories: [{ name: "Vitamins & Minerals" }, { name: "Herbal Supplements" }, { name: "Protein Supplements" }, { name: "Dietary Supplements" }] },
          { name: "Medical Equipment", subcategories: [{ name: "Blood Pressure Monitors" }, { name: "Thermometers" }, { name: "Massage Tools" }, { name: "First Aid Kits" }, { name: "Mobility Aids" }] },
          { name: "Personal Care", subcategories: [{ name: "Oral Care" }, { name: "Bath & Body" }, { name: "Feminine Hygiene" }, { name: "Shaving & Grooming" }, { name: "Baby Care" }] },
          { name: "Wellness & Fitness", subcategories: [{ name: "Yoga Equipment" }, { name: "Exercise Equipment" }, { name: "Massage Tools" }, { name: "Meditation Supplies" }] },
        ],
      },
    ],
  },
  {
    name: "Handmade & Artisan",
    categories: [
      {
        name: "Arts, Crafts & Handmade",
        subcategories: [
          { name: "Digital Art & 3D Printing", subcategories: [{ name: "Digital Paintings" }, { name: "3D Printed Models" }, { name: "Graphic Design" }, { name: "Digital Illustrations" }, { name: "NFT Art" }] },
          { name: "Handmade Pottery & Sculpture", subcategories: [{ name: "Ceramics" }, { name: "Stoneware" }, { name: "Porcelain" }, { name: "Sculptures" }, { name: "Figurines" }] },
          { name: "Custom Paintings & Murals", subcategories: [{ name: "Oil Paintings" }, { name: "Watercolor Art" }, { name: "Acrylic Paintings" }, { name: "Custom Murals" }, { name: "Portrait Art" }] },
          { name: "Handmade Jewelry", subcategories: [{ name: "Necklaces" }, { name: "Earrings" }, { name: "Bracelets" }, { name: "Rings" }, { name: "Jewelry Sets" }, { name: "Custom Jewelry" }] },
          { name: "Custom Fashion", subcategories: [{ name: "Custom Clothing" }, { name: "Embroidered Items" }, { name: "Handmade Bags" }, { name: "Custom Shoes" }, { name: "Textile Art" }] },
          { name: "Woodworking", subcategories: [{ name: "Furniture" }, { name: "Decorative Items" }, { name: "Kitchenware" }, { name: "Musical Instruments" }, { name: "Wooden Toys" }] },
          { name: "Leather Goods", subcategories: [{ name: "Wallets" }, { name: "Bags" }, { name: "Belts" }, { name: "Jackets" }, { name: "Custom Leather" }] },
          { name: "Paper Crafts", subcategories: [{ name: "Origami" }, { name: "Scrapbooking" }, { name: "Card Making" }, { name: "Paper Flowers" }, { name: "Custom Stationery" }] },
          { name: "Textiles & Sewing", subcategories: [{ name: "Quilts" }, { name: "Embroidery" }, { name: "Knitting" }, { name: "Crochet" }, { name: "Custom Fabrics" }] },
          { name: "Glass Art", subcategories: [{ name: "Stained Glass" }, { name: "Blown Glass" }, { name: "Glass Jewelry" }, { name: "Decorative Glass" }] },
          { name: "Metal Work", subcategories: [{ name: "Jewelry" }, { name: "Sculptures" }, { name: "Tools" }, { name: "Custom Metal Items" }] },
        ],
      },
      {
        name: "Food & Beverages",
        subcategories: [
          { name: "Homemade Jams & Honey", subcategories: [{ name: "Fruit Jams" }, { name: "Vegetable Preserves" }, { name: "Honey Products" }, { name: "Spice Blends" }] },
          { name: "Custom-Baked Goods", subcategories: [{ name: "Cakes & Cupcakes" }, { name: "Cookies & Brownies" }, { name: "Bread & Pastries" }, { name: "Custom Cakes" }, { name: "Dietary Baked Goods" }] },
          { name: "Organic Herbal Teas", subcategories: [{ name: "Herbal Tea Blends" }, { name: "Green Teas" }, { name: "Black Teas" }, { name: "White Teas" }, { name: "Custom Tea Blends" }] },
          { name: "Specialty Foods", subcategories: [{ name: "Artisanal Cheeses" }, { name: "Cured Meats" }, { name: "Organic Produce" }, { name: "Gourmet Sauces" }, { name: "Spice Mixes" }] },
          { name: "Beverages", subcategories: [{ name: "Craft Beers" }, { name: "Artisanal Wines" }, { name: "Non-Alcoholic Drinks" }, { name: "Coffee Beans" }, { name: "Hot Chocolate Mixes" }] },
          { name: "Sweets & Desserts", subcategories: [{ name: "Chocolates" }, { name: "Candies" }, { name: "Ice Cream" }, { name: "Dessert Sauces" }, { name: "Custom Desserts" }] },
          { name: "Health Foods", subcategories: [{ name: "Superfood Snacks" }, { name: "Protein Bars" }, { name: "Organic Snacks" }, { name: "Gluten-Free Products" }] },
        ],
      },
    ],
  },
  {
    name: "Industrial & Heavy-Duty",
    categories: [
      {
        name: "Automotive & Industrial",
        subcategories: [
          { name: "Car Electronics", subcategories: [{ name: "Car Stereos" }, { name: "GPS Systems" }, { name: "Dash Cameras" }, { name: "Car Amplifiers" }, { name: "Backup Cameras" }] },
          { name: "Car Parts & Accessories", subcategories: [{ name: "Engine Parts" }, { name: "Brake Systems" }, { name: "Suspension Parts" }, { name: "Exhaust Systems" }, { name: "Body Parts" }, { name: "Interior Accessories" }] },
          { name: "Tires & Wheels", subcategories: [{ name: "All-Season Tires" }, { name: "Summer Tires" }, { name: "Winter Tires" }, { name: "Alloy Wheels" }, { name: "Steel Wheels" }, { name: "Wheel Accessories" }] },
          { name: "Heavy Machinery", subcategories: [{ name: "Excavators" }, { name: "Bulldozers" }, { name: "Cranes" }, { name: "Loaders" }, { name: "Tractors" }, { name: "Forklifts" }] },
          { name: "Power Tools", subcategories: [{ name: "Drills" }, { name: "Saws" }, { name: "Sanders" }, { name: "Grinders" }, { name: "Impact Tools" }, { name: "Power Tool Accessories" }] },
          { name: "Construction Equipment", subcategories: [{ name: "Concrete Mixers" }, { name: "Generators" }, { name: "Compressors" }, { name: "Welders" }, { name: "Scaffolding" }, { name: "Safety Equipment" }] },
          { name: "Industrial Supplies", subcategories: [{ name: "Fasteners" }, { name: "Pipes & Fittings" }, { name: "Electrical Supplies" }, { name: "Pneumatic Tools" }, { name: "Hydraulic Equipment" }] },
          { name: "Manufacturing Equipment", subcategories: [{ name: "CNC Machines" }, { name: "3D Printers" }, { name: "Laser Cutters" }, { name: "Injection Molders" }, { name: "Assembly Equipment" }] },
        ],
      },
    ],
  },
  {
    name: "Hybrid Products",
    categories: [
      {
        name: "Customizable Goods",
        subcategories: [
          { name: "Custom Tech Products", subcategories: [{ name: "Custom PCs" }, { name: "Custom Keyboards" }, { name: "Custom Mousepads" }, { name: "Custom Cables" }, { name: "Personalized Gadgets" }] },
          { name: "Personalized Fashion", subcategories: [{ name: "Custom T-Shirts" }, { name: "Embroidered Clothing" }, { name: "Monogrammed Items" }, { name: "Custom Sneakers" }, { name: "Personalized Accessories" }] },
          { name: "Custom Furniture", subcategories: [{ name: "Custom Tables" }, { name: "Custom Chairs" }, { name: "Custom Shelves" }, { name: "Modular Furniture" }, { name: "Bespoke Furniture" }] },
          { name: "Made-to-Order Items", subcategories: [{ name: "Custom Jewelry" }, { name: "Personalized Gifts" }, { name: "Custom Signs" }, { name: "Engraved Items" }, { name: "Commissioned Art" }] },
          { name: "3D Printed Items", subcategories: [{ name: "Custom Figurines" }, { name: "Functional Parts" }, { name: "Architectural Models" }, { name: "Medical Devices" }, { name: "Educational Models" }] },
          { name: "Laser Cut Products", subcategories: [{ name: "Custom Signs" }, { name: "Decorative Panels" }, { name: "Templates" }, { name: "Jigs & Fixtures" }] },
        ],
      },
    ],
  },
  {
    name: "Books, Media & Entertainment",
    categories: [
      {
        name: "Books & Magazines",
        subcategories: [
          { name: "Bestsellers & Novels", subcategories: [{ name: "Fiction" }, { name: "Non-Fiction" }, { name: "Biographies" }, { name: "Mystery & Thriller" }, { name: "Romance" }, { name: "Science Fiction" }] },
          { name: "Educational & Textbooks", subcategories: [{ name: "Mathematics" }, { name: "Science" }, { name: "History" }, { name: "Language Learning" }, { name: "Professional Development" }] },
          { name: "Self-Published Books", subcategories: [{ name: "Indie Fiction" }, { name: "Self-Help" }, { name: "Poetry" }, { name: "Memoirs" }, { name: "Children's Books" }] },
          { name: "Magazines & Periodicals", subcategories: [{ name: "Technology" }, { name: "Fashion" }, { name: "Home & Garden" }, { name: "Sports" }, { name: "News & Politics" }] },
          { name: "Comics & Graphic Novels", subcategories: [{ name: "Superhero Comics" }, { name: "Manga" }, { name: "Indie Comics" }, { name: "Graphic Novels" }] },
          { name: "Cookbooks & Recipes", subcategories: [{ name: "International Cuisine" }, { name: "Diet & Health" }, { name: "Baking" }, { name: "Vegetarian" }, { name: "Quick & Easy" }] },
        ],
      },
      {
        name: "Music & Movies",
        subcategories: [
          { name: "Vinyl Records & CDs", subcategories: [{ name: "Rock & Pop" }, { name: "Jazz & Blues" }, { name: "Classical" }, { name: "Hip Hop & Rap" }, { name: "Electronic" }, { name: "Country & Folk" }] },
          { name: "Digital Movies & Streaming", subcategories: [{ name: "Action & Adventure" }, { name: "Comedy" }, { name: "Drama" }, { name: "Documentary" }, { name: "Horror" }, { name: "Romance" }] },
          { name: "Instruments & Equipment", subcategories: [{ name: "Guitars" }, { name: "Keyboards" }, { name: "Drums" }, { name: "Brass Instruments" }, { name: "String Instruments" }, { name: "Recording Equipment" }] },
          { name: "Concert Tickets", subcategories: [{ name: "Rock Concerts" }, { name: "Pop Concerts" }, { name: "Jazz Concerts" }, { name: "Classical Concerts" }, { name: "Festival Tickets" }] },
          { name: "Music Production", subcategories: [{ name: "DAWs" }, { name: "Plugins" }, { name: "Microphones" }, { name: "Studio Monitors" }, { name: "Music Software" }] },
        ],
      },
    ],
  },
  {
    name: "Toys, Hobbies & Collectibles",
    categories: [
      {
        name: "Toys & Games",
        subcategories: [
          { name: "Action Figures", subcategories: [{ name: "Superheroes" }, { name: "Movie Characters" }, { name: "Anime Figures" }, { name: "Custom Figures" }, { name: "Collectible Figures" }] },
          { name: "Board Games & Puzzles", subcategories: [{ name: "Strategy Games" }, { name: "Party Games" }, { name: "Card Games" }, { name: "Puzzle Games" }, { name: "Family Games" }] },
          { name: "Educational Toys", subcategories: [{ name: "STEM Toys" }, { name: "Building Blocks" }, { name: "Science Kits" }, { name: "Language Learning" }, { name: "Math Toys" }] },
          { name: "Building Sets", subcategories: [{ name: "LEGO Sets" }, { name: "Magnetic Tiles" }, { name: "Wooden Blocks" }, { name: "Construction Toys" }, { name: "Engineering Kits" }] },
          { name: "Dolls & Accessories", subcategories: [{ name: "Fashion Dolls" }, { name: "Baby Dolls" }, { name: "Doll Clothes" }, { name: "Doll Houses" }, { name: "Doll Accessories" }] },
          { name: "Outdoor Toys", subcategories: [{ name: "Ride-On Toys" }, { name: "Sports Equipment" }, { name: "Water Toys" }, { name: "Sand Toys" }, { name: "Climbing Equipment" }] },
        ],
      },
      {
        name: "Collectibles",
        subcategories: [
          { name: "Comic Books", subcategories: [{ name: "Marvel Comics" }, { name: "DC Comics" }, { name: "Indie Comics" }, { name: "Manga" }, { name: "Graphic Novels" }] },
          { name: "Sports Memorabilia", subcategories: [{ name: "Trading Cards" }, { name: "Signed Items" }, { name: "Game Used Items" }, { name: "Sports Jerseys" }, { name: "Sports Equipment" }] },
          { name: "Limited Edition Items", subcategories: [{ name: "Designer Toys" }, { name: "Art Prints" }, { name: "Exclusive Merchandise" }, { name: "NFT Collectibles" }] },
          { name: "Vintage Toys", subcategories: [{ name: "Vintage Action Figures" }, { name: "Classic Board Games" }, { name: "Retro Video Games" }, { name: "Vintage Dolls" }] },
          { name: "Coins & Stamps", subcategories: [{ name: "Rare Coins" }, { name: "Stamp Collections" }, { name: "Currency" }, { name: "Medals" }] },
          { name: "Antiques", subcategories: [{ name: "Vintage Furniture" }, { name: "Antique Jewelry" }, { name: "Collectible Pottery" }, { name: "Historical Items" }] },
        ],
      },
    ],
  },
  {
    name: "Services & Digital Products",
    categories: [
      {
        name: "Freelance Services",
        subcategories: [
          { name: "Graphic Design", subcategories: [{ name: "Logo Design" }, { name: "Brand Identity" }, { name: "Print Design" }, { name: "Web Design" }, { name: "Illustration" }] },
          { name: "Writing & Content", subcategories: [{ name: "Blog Writing" }, { name: "Copywriting" }, { name: "Technical Writing" }, { name: "Creative Writing" }, { name: "SEO Content" }] },
          { name: "Web Development", subcategories: [{ name: "Frontend Development" }, { name: "Backend Development" }, { name: "Full-Stack Development" }, { name: "E-commerce Sites" }, { name: "Mobile Apps" }] },
          { name: "Consulting", subcategories: [{ name: "Business Consulting" }, { name: "Marketing Consulting" }, { name: "IT Consulting" }, { name: "Financial Consulting" }, { name: "Legal Consulting" }] },
          { name: "Photography", subcategories: [{ name: "Portrait Photography" }, { name: "Event Photography" }, { name: "Product Photography" }, { name: "Real Estate Photography" }] },
          { name: "Video Production", subcategories: [{ name: "Commercial Videos" }, { name: "Social Media Videos" }, { name: "Educational Videos" }, { name: "Wedding Videos" }] },
          { name: "Marketing Services", subcategories: [{ name: "Social Media Marketing" }, { name: "SEO Services" }, { name: "Email Marketing" }, { name: "PPC Advertising" }] },
          { name: "Translation Services", subcategories: [{ name: "Document Translation" }, { name: "Website Translation" }, { name: "Legal Translation" }, { name: "Technical Translation" }] },
        ],
      },
      {
        name: "Digital Products",
        subcategories: [
          { name: "E-books", subcategories: [{ name: "Fiction E-books" }, { name: "Non-Fiction E-books" }, { name: "Educational E-books" }, { name: "Self-Published E-books" }, { name: "Audiobooks" }] },
          { name: "Digital Art", subcategories: [{ name: "Digital Paintings" }, { name: "Illustrations" }, { name: "Graphics" }, { name: "3D Models" }, { name: "Animations" }] },
          { name: "Templates", subcategories: [{ name: "Website Templates" }, { name: "Resume Templates" }, { name: "Business Card Templates" }, { name: "Presentation Templates" }, { name: "Email Templates" }] },
          { name: "Software", subcategories: [{ name: "Productivity Tools" }, { name: "Design Software" }, { name: "Business Applications" }, { name: "Mobile Apps" }, { name: "Plugins & Extensions" }] },
          { name: "Online Courses", subcategories: [{ name: "Skill Development" }, { name: "Professional Training" }, { name: "Hobby Classes" }, { name: "Language Courses" }] },
          { name: "Stock Photos & Videos", subcategories: [{ name: "Stock Photos" }, { name: "Video Clips" }, { name: "Music Tracks" }, { name: "Sound Effects" }] },
          { name: "Fonts & Graphics", subcategories: [{ name: "Custom Fonts" }, { name: "Icons" }, { name: "Patterns" }, { name: "Textures" }, { name: "Brushes" }] },
        ],
      },
    ],
  },
];
