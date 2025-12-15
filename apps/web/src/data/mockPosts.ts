import { expandedSellers } from './expandedMockData';

export interface Post {
  id: string;
  userId: number;
  userName: string;
  userAvatar: string;
  userUsername: string;
  image: string;
  caption: string;
  likes: number;
  comments: number;
  timestamp: Date;
  tags: string[];
}

// Generate 5-10 posts per seller
export const generateMockPosts = (): Post[] => {
  const posts: Post[] = [];
  let postId = 1;

  const captions = [
    "Just finished this amazing piece! What do you think? 🎨",
    "New collection dropping soon! Stay tuned ✨",
    "Behind the scenes of today's work 💼",
    "Grateful for all your support! 🙏",
    "Weekend vibes with this new creation 🌟",
    "Handcrafted with love ❤️",
    "Limited edition - grab yours now! 🔥",
    "Process shot - swipe to see the final result 👉",
    "This took 3 days to complete but worth it! ⏰",
    "Custom order ready for shipping 📦",
    "My workspace setup 🛠️",
    "Collaborating with amazing creators 🤝",
    "Throwback to one of my favorites 📸",
    "New techniques I'm experimenting with 🧪",
    "Customer review made my day! 💫"
  ];

  expandedSellers.forEach((seller) => {
    const numPosts = Math.floor(Math.random() * 6) + 5; // 5-10 posts per seller
    
    for (let i = 0; i < numPosts; i++) {
      const daysAgo = Math.floor(Math.random() * 60); // Posts from last 60 days
      const timestamp = new Date();
      timestamp.setDate(timestamp.getDate() - daysAgo);
      
      posts.push({
        id: `post-${postId++}`,
        userId: seller.id,
        userName: seller.name,
        userAvatar: seller.avatar,
        userUsername: seller.username,
        image: `https://images.unsplash.com/photo-${1500000000000 + postId * 15000}?w=800&h=800&fit=crop`,
        caption: captions[Math.floor(Math.random() * captions.length)],
        likes: Math.floor(Math.random() * 500) + 10,
        comments: Math.floor(Math.random() * 100) + 2,
        timestamp,
        tags: [seller.sellerType, seller.location.split(',')[0].toLowerCase()]
      });
    }
  });

  // Sort by timestamp (newest first)
  return posts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

export const mockPosts = generateMockPosts();

// Get posts by user ID
export const getPostsByUserId = (userId: number): Post[] => {
  return mockPosts.filter(post => post.userId === userId);
};

// Get recent posts (for feed)
export const getRecentPosts = (limit: number = 20): Post[] => {
  return mockPosts.slice(0, limit);
};
