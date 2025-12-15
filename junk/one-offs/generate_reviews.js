// Generate reviews for existing posts
import fs from 'fs';
const generatedPosts = JSON.parse(fs.readFileSync('generated_posts.json', 'utf8'));
const generatedAccounts = JSON.parse(fs.readFileSync('generated_accounts.json', 'utf8'));

function generateReviewsForPosts() {
  const reviews = [];
  const reviewTemplates = [
    { title: "Excellent quality!", content: "This product exceeded my expectations. The quality is outstanding and it arrived quickly." },
    { title: "Great value for money", content: "Amazing product at a reasonable price. Would definitely recommend to friends." },
    { title: "Perfect for my needs", content: "Exactly what I was looking for. Works perfectly and the design is beautiful." },
    { title: "Highly satisfied", content: "Very pleased with this purchase. The seller was responsive and the item is top-notch." },
    { title: "Better than expected", content: "I was pleasantly surprised by the quality. Much better than I anticipated." },
    { title: "Five stars!", content: "Absolutely love this! The craftsmanship is incredible and it's exactly as described." },
    { title: "Worth every penny", content: "This product is worth the investment. High quality and excellent service." },
    { title: "Impressed with quality", content: "The attention to detail is impressive. Very happy with my purchase." },
    { title: "Great customer service", content: "Not only is the product great, but the seller's customer service was excellent." },
    { title: "Exceeds expectations", content: "This product goes above and beyond what I expected. Highly recommend!" }
  ];

  generatedPosts.forEach(post => {
    // Generate 3-10 reviews per post
    const numReviews = Math.floor(Math.random() * 8) + 3; // 3-10 reviews

    for (let i = 0; i < numReviews; i++) {
      // Pick a random reviewer (different from the seller)
      let reviewer;
      do {
        reviewer = generatedAccounts[Math.floor(Math.random() * generatedAccounts.length)];
      } while (reviewer.id === post.sellerId);

      const reviewTemplate = reviewTemplates[Math.floor(Math.random() * reviewTemplates.length)];
      const rating = Math.floor(Math.random() * 2) + 4; // 4-5 stars

      const review = {
        id: `review_${post.id}_${i}`,
        user_id: reviewer.id,
        product_id: post.id,
        rating: rating,
        title: reviewTemplate.title,
        content: reviewTemplate.content,
        helpful_count: Math.floor(Math.random() * 20),
        verified_purchase: Math.random() > 0.3, // 70% verified purchases
        created_at: new Date(Date.now() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000).toISOString(),
        profiles: {
          username: reviewer.username,
          avatar_url: reviewer.avatar
        }
      };

      reviews.push(review);
    }
  });

  return reviews;
}

// Generate and save reviews
const allReviews = generateReviewsForPosts();
console.log(`Generated ${allReviews.length} reviews across ${generatedPosts.length} posts`);

// Save to file
fs.writeFileSync('generated_reviews.json', JSON.stringify(allReviews, null, 2));
console.log('Reviews saved to generated_reviews.json');

// Also update the posts with review counts
generatedPosts.forEach(post => {
  const postReviews = allReviews.filter(r => r.product_id === post.id);
  post.rating = postReviews.length > 0
    ? Math.round((postReviews.reduce((sum, r) => sum + r.rating, 0) / postReviews.length) * 10) / 10
    : 4.5;
  post.reviews = postReviews.length;
});

fs.writeFileSync('generated_posts_with_reviews.json', JSON.stringify(generatedPosts, null, 2));
console.log('Posts updated with review data and saved to generated_posts_with_reviews.json');