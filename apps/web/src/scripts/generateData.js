// Simple data generation script for Findora marketplace
// This script generates accounts and posts based on the category tree structure

// Mock data generation utilities
const randomBetween = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const randomChoice = (array) => {
  return array[Math.floor(Math.random() * array.length)];
};

// Sample category tree data (simplified)
const categories = [
  'Technology & Electronics',
  'Fashion & Accessories',
  'Home, Furniture & Garden',
  'Beauty, Health & Personal Care',
  'Arts, Crafts & Handmade',
  'Automotive & Industrial',
  'Books, Media & Entertainment',
  'Toys, Hobbies & Collectibles',
  'Services & Digital Products'
];

const segments = [
  'Laptops', 'Smartphones', 'Gaming Consoles', 'Cameras',
  'T-Shirts', 'Jeans', 'Dresses', 'Shoes', 'Bags',
  'Sofas', 'Tables', 'Chairs', 'Lighting', 'Decor',
  'Skincare', 'Makeup', 'Hair Care', 'Fragrances',
  'Paintings', 'Sculptures', 'Jewelry', 'Handmade Crafts',
  'Car Parts', 'Tools', 'Machinery', 'Industrial Equipment',
  'Books', 'Music', 'Movies', 'Video Games',
  'Action Figures', 'Board Games', 'Collectibles',
  'Graphic Design', 'Writing', 'Web Development', 'Consulting'
];

// Generate accounts
function generateAccounts() {
  const accounts = [];
  const accountTypes = ['independent', 'professional', 'hybrid', 'reseller'];

  segments.forEach((segment) => {
    // Generate 3-7 accounts per segment
    const numAccounts = randomBetween(3, 7);

    for (let i = 1; i <= numAccounts; i++) {
      const accountType = randomChoice(accountTypes);
      const username = segment.toLowerCase().replace(/[^a-z0-9]/g, '') + 'maker' + i;

      const account = {
        id: segment.toLowerCase().replace(/[^a-z0-9]/g, '') + '_' + i,
        username: username,
        email: username + '@test.com',
        password: 'password' + i + '23!',
        displayName: segment + ' ' + (accountType === 'independent' ? 'Artisan' :
                      accountType === 'professional' ? 'Pro' :
                      accountType === 'hybrid' ? 'Studio' : 'Market'),
        bio: 'Passionate ' + segment.toLowerCase() + ' creator with expertise in ' + accountType + ' products.',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + username,
        segment: segment,
        accountType: accountType,
        rating: Math.round((4.0 + Math.random() * 1.0) * 10) / 10,
        followers: randomBetween(10, 5000),
        joinedDate: new Date(Date.now() - randomBetween(30, 365) * 24 * 60 * 60 * 1000).toISOString(),
        totalSales: randomBetween(5, 500),
        responseTime: randomChoice(['< 1 hour', '1-3 hours', '3-6 hours', '6-12 hours', '1-2 days']),
        location: randomChoice([
          'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Phoenix, AZ'
        ]),
        badges: [],
        accountHistory: {
          totalPosts: randomBetween(5, 20),
          totalSales: randomBetween(5, 500),
          joinedDate: new Date().toISOString(),
          lastActive: new Date().toISOString(),
          averageRating: Math.round((4.0 + Math.random() * 1.0) * 10) / 10
        }
      };

      // Add badges
      if (account.rating >= 4.8) account.badges.push('top-rated');
      if (account.accountType === 'independent') account.badges.push('small-business');
      if (account.totalSales > 100) account.badges.push('verified');

      accounts.push(account);
    }
  });

  return accounts;
}

// Generate posts
function generatePosts(accounts) {
  const posts = [];

  accounts.forEach(account => {
    const numPosts = account.accountHistory.totalPosts;

    for (let i = 1; i <= numPosts; i++) {
      // Post type distribution: 60% selling, 20% industrial, 10% auctions, 10% services
      const postTypeRand = Math.random();
      const postType = postTypeRand < 0.6 ? 'selling' :
                      postTypeRand < 0.8 ? 'industrial' :
                      postTypeRand < 0.9 ? 'auction' : 'service';

      const post = {
        id: account.id + '_post_' + i,
        title: account.segment + ' ' + (postType === 'service' ? 'Service' : 'Product') + ' ' + i,
        description: 'High-quality ' + account.segment.toLowerCase() + ' ' +
                    (postType === 'service' ? 'service offering professional expertise.' :
                     'crafted with attention to detail. ' +
                     (postType === 'industrial' ? 'Built for durability and performance.' :
                      postType === 'auction' ? 'Limited time auction - bid now!' :
                      'Perfect for your needs.')),
        price: postType === 'service' ? randomBetween(50, 500) : randomBetween(10, 1000),
        images: Array.from({ length: randomBetween(1, 5) }, (_, idx) =>
          'https://picsum.photos/400/400?random=' + account.id + '_' + i + '_' + idx
        ),
        sellerId: account.id,
        segment: account.segment,
        category: randomChoice(categories),
        subcategory: account.segment,
        postType: postType,
        inStock: Math.random() < 0.8, // 80% in stock
        qtySold: postType === 'selling' ? randomBetween(0, 50) : 0,
        rating: Math.round((3.5 + Math.random() * 1.5) * 10) / 10,
        reviews: randomBetween(0, 20),
        tags: [account.segment.toLowerCase(), postType, account.accountType],
        listedDate: new Date(Date.now() - randomBetween(1, 90) * 24 * 60 * 60 * 1000).toISOString()
      };

      posts.push(post);
    }
  });

  return posts;
}

// Main execution
console.log('🔄 Generating comprehensive marketplace data...');

const accounts = generateAccounts();
console.log('✅ Generated ' + accounts.length + ' accounts across all segments');

const posts = generatePosts(accounts);
console.log('✅ Generated ' + posts.length + ' posts across all accounts');

console.log('📊 Summary:');
console.log('  - Accounts: ' + accounts.length);
console.log('  - Posts: ' + posts.length);
console.log('  - Segments covered: ' + segments.length);
console.log('  - Account types: 4 (independent, professional, hybrid, reseller)');

// Save to JSON files
const fs = require('fs');
fs.writeFileSync('generated_accounts.json', JSON.stringify(accounts, null, 2));
fs.writeFileSync('generated_posts.json', JSON.stringify(posts, null, 2));

console.log('💾 Data saved to generated_accounts.json and generated_posts.json');