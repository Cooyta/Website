// Comprehensive data generation for Findora marketplace
// Following the structure: Category -> Subcategory -> Segment

import { categoryTree } from '../data/categoryTree';

// Types for our generated data
export interface GeneratedAccount {
  id: string;
  username: string;
  email: string;
  password: string;
  displayName: string;
  bio: string;
  avatar: string;
  segment: string;
  accountType: 'selling' | 'industrial' | 'auction' | 'blog';
  rating: number;
  followers: number;
  joinedDate: string;
  totalSales: number;
  responseTime: string;
  location: string;
  badges: string[];
  accountHistory: {
    totalPosts: number;
    totalSales: number;
    joinedDate: string;
    lastActive: string;
    averageRating: number;
  };
}

export interface GeneratedPost {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  sellerId: string;
  segment: string;
  category: string;
  subcategory: string;
  postType: 'selling' | 'industrial' | 'auction' | 'service';
  inStock: boolean;
  qtySold: number;
  rating: number;
  reviews: number;
  tags: string[];
  listedDate: string;
  condition?: string;
  material?: string;
  dimensions?: string;
  weight?: string;
}

// Utility functions
const randomBetween = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const randomChoice = <T>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)];
};

const generateUsername = (segment: string, index: number): string => {
  const cleanSegment = segment.toLowerCase().split(' ').join('').split('-').join('').split('&').join('');
  return cleanSegment + 'maker' + index;
};

const generateBio = (segment: string, accountType: string): string => {
  const segmentLower = segment.toLowerCase();
  const bios = {
    selling: [
      'Passionate ' + segmentLower + ' seller offering quality products at competitive prices. Customer satisfaction guaranteed.',
      'Professional retailer specializing in ' + segmentLower + '. Fast shipping and excellent customer service.',
      'Trusted ' + segmentLower + ' seller with years of experience. Quality products, fair prices, happy customers.'
    ],
    industrial: [
      'Industrial manufacturer of premium ' + segmentLower + ' equipment. Built for durability and performance.',
      'Professional factory producing high-quality ' + segmentLower + ' for industrial and commercial use.',
      'Leading manufacturer of ' + segmentLower + ' with industrial expertise. Quality and reliability guaranteed.'
    ],
    auction: [
      'Specializing in exciting ' + segmentLower + ' auctions. Rare finds and competitive bidding experiences.',
      'Professional auctioneer offering premium ' + segmentLower + ' through timed auctions. Bid with confidence.',
      'Curated ' + segmentLower + ' auctions featuring unique and valuable items. Join the bidding excitement!'
    ],
    blog: [
      'Creative ' + segmentLower + ' enthusiast sharing inspiration and taking custom orders. Let\'s create something special.',
      'Passionate ' + segmentLower + ' creator offering custom designs and made-to-order pieces. Your vision, my expertise.',
      'Artistic ' + segmentLower + ' designer specializing in custom, one-of-a-kind creations. Commission your perfect piece.'
    ]
  };

  return randomChoice(bios[accountType as keyof typeof bios]);
};

// Get all segments from the category tree
const getAllSegments = (): Array<{segment: string, category: string, subcategory: string}> => {
  const segments: Array<{segment: string, category: string, subcategory: string}> = [];

  categoryTree.forEach(category => {
    category.categories.forEach(subcategory => {
      if (subcategory.subcategories) {
        subcategory.subcategories.forEach(segment => {
          if (typeof segment === 'string') {
            segments.push({
              segment,
              category: category.name,
              subcategory: subcategory.name
            });
          } else if (segment.name) {
            segments.push({
              segment: segment.name,
              category: category.name,
              subcategory: subcategory.name
            });
            // Handle deeper nesting if it exists
            if (segment.subcategories) {
              segment.subcategories.forEach(deepSegment => {
                segments.push({
                  segment: typeof deepSegment === 'string' ? deepSegment : deepSegment.name,
                  category: category.name,
                  subcategory: subcategory.name
                });
              });
            }
          }
        });
      }
    });
  });

  return segments;
};

// Generate accounts for each segment
export const generateAccountsForSegments = (): GeneratedAccount[] => {
  const segments = getAllSegments();
  const accounts: GeneratedAccount[] = [];

  segments.forEach(({ segment, category }) => {
    // Generate 5-10 accounts per segment
    const numAccounts = randomBetween(5, 10);

    for (let i = 1; i <= numAccounts; i++) {
      // Account type distribution: 60% selling, 10% industrial, 10% auction, 20% blog
      const accountTypeRand = Math.random();
      let accountType: 'selling' | 'industrial' | 'auction' | 'blog';
      if (accountTypeRand < 0.6) accountType = 'selling';
      else if (accountTypeRand < 0.7) accountType = 'industrial';
      else if (accountTypeRand < 0.8) accountType = 'auction';
      else accountType = 'blog';

      const username = generateUsername(segment, i);
      const joinedDate = new Date(Date.now() - randomBetween(30, 365) * 24 * 60 * 60 * 1000);

      const account: GeneratedAccount = {
        id: segment.toLowerCase().split(' ').join('').split('-').join('').split('&').join('') + '_' + i,
        username,
        email: username + '@test.com',
        password: 'password' + i + '23!',
        displayName: segment + ' ' + (accountType === 'selling' ? 'Seller' : accountType === 'industrial' ? 'Manufacturer' : accountType === 'auction' ? 'Auctioneer' : 'Creator'),
        bio: generateBio(segment, accountType),
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + username,
        segment,
        accountType,
        rating: Math.round((4.0 + Math.random() * 1.0) * 10) / 10,
        followers: randomBetween(10, 5000),
        joinedDate: joinedDate.toISOString(),
        totalSales: randomBetween(5, 500),
        responseTime: randomChoice(['< 1 hour', '1-3 hours', '3-6 hours', '6-12 hours', '1-2 days']),
        location: randomChoice([
          'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Phoenix, AZ',
          'Philadelphia, PA', 'San Antonio, TX', 'San Diego, CA', 'Dallas, TX', 'San Jose, CA'
        ]),
        badges: [],
        accountHistory: {
          totalPosts: randomBetween(5, 20),
          totalSales: randomBetween(5, 500),
          joinedDate: joinedDate.toISOString(),
          lastActive: new Date(Date.now() - randomBetween(0, 7) * 24 * 60 * 60 * 1000).toISOString(),
          averageRating: Math.round((4.0 + Math.random() * 1.0) * 10) / 10
        }
      };

      // Add badges based on account type and performance
      if (account.rating >= 4.8) account.badges.push('top-rated');
      if (account.accountType === 'independent') account.badges.push('small-business');
      if (account.totalSales > 100) account.badges.push('verified');
      if (account.followers > 1000) account.badges.push('trending');

      accounts.push(account);
    }
  });

  return accounts;
};

// Generate posts for accounts
export const generatePostsForAccounts = (accounts: GeneratedAccount[]): GeneratedPost[] => {
  const posts: GeneratedPost[] = [];

  accounts.forEach(account => {
    const numPosts = account.accountHistory.totalPosts;

    for (let i = 1; i <= numPosts; i++) {
      // Post type based on account type
      let postType: 'selling' | 'industrial' | 'auction' | 'service';
      if (account.accountType === 'selling') postType = 'selling';
      else if (account.accountType === 'industrial') postType = 'industrial';
      else if (account.accountType === 'auction') postType = 'auction';
      else postType = 'service'; // blog accounts offer services

      const listedDate = new Date(Date.now() - randomBetween(1, 90) * 24 * 60 * 60 * 1000);

      const post: GeneratedPost = {
        id: account.id + '_post_' + i,
        title: account.segment + ' ' + (postType === 'service' ? 'Service' : 'Product') + ' ' + i,
        description: 'High-quality ' + account.segment.toLowerCase() + ' ' + (postType === 'service' ? 'service offering professional expertise' : 'crafted with attention to detail') + '. ' + (postType === 'industrial' ? 'Built for durability and performance.' : postType === 'auction' ? 'Limited time auction - bid now!' : 'Perfect for your needs.'),
        price: postType === 'service' ? randomBetween(50, 500) : randomBetween(10, 1000),
        images: Array.from({ length: randomBetween(1, 5) }, (_, idx) =>
          'https://picsum.photos/400/400?random=' + account.id + '_' + i + '_' + idx
        ),
        sellerId: account.id,
        segment: account.segment,
        category: '', // Will be filled based on segment lookup
        subcategory: '', // Will be filled based on segment lookup
        postType,
        inStock: postType === 'selling' ? Math.random() > 0.8 : true, // 80% of selling products out of stock
        qtySold: postType === 'selling' ? randomBetween(0, 50) : 0,
        rating: Math.round((3.5 + Math.random() * 1.5) * 10) / 10,
        reviews: randomBetween(0, 20),
        tags: [account.segment.toLowerCase(), postType, account.accountType],
        listedDate: listedDate.toISOString()
      };

      // Add specific properties based on post type
      if (postType === 'industrial') {
        post.condition = randomChoice(['New', 'Used - Like New', 'Used - Good', 'Refurbished']);
        post.material = randomChoice(['Steel', 'Aluminum', 'Plastic', 'Composite', 'Carbon Fiber']);
        post.dimensions = randomBetween(10, 200) + 'x' + randomBetween(10, 200) + 'x' + randomBetween(5, 100) + ' cm';
        post.weight = randomBetween(1, 50) + ' kg';
      }

      posts.push(post);
    }
  });

  return posts;
};

// Main data generation function
export const generateCompleteDataset = () => {
  console.log('🔄 Generating comprehensive marketplace data...');

  const accounts = generateAccountsForSegments();
  console.log('✅ Generated ' + accounts.length + ' accounts across all segments');

  const posts = generatePostsForAccounts(accounts);
  console.log('✅ Generated ' + posts.length + ' posts across all accounts');

  // Fill in category and subcategory information for posts
  const segmentMap = getAllSegments();
  posts.forEach(post => {
    const segmentInfo = segmentMap.find(s => s.segment === post.segment);
    if (segmentInfo) {
      post.category = segmentInfo.category;
      post.subcategory = segmentInfo.subcategory;
    }
  });

  console.log('✅ Data generation complete!');
  console.log('📊 Summary:\n  - Accounts: ' + accounts.length + '\n  - Posts: ' + posts.length + '\n  - Segments covered: ' + new Set(accounts.map(a => a.segment)).size + '\n  - Categories: ' + new Set(accounts.map(a => a.accountType)).size + ' account types');

  return { accounts, posts };
};

// Run the generation
generateCompleteDataset();