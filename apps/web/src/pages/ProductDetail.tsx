import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Share2, Send, Bot, Truck, Package, Shield, MapPin, Calendar, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ProductCard } from '@/components/ProductCard';
import { mockProducts, aiResponses } from '@/data/mockData';
import { expandedProducts, expandedSellers } from '@/data/expandedMockData';
import { useCart } from '@/contexts/CartContext';
import { useViewedItems } from '@/contexts/ViewedItemsContext';
import { useAuth } from '@/contexts/AuthContext';
import { useLikes } from '@/contexts/LikesContext';
import { getProfileUrl, getProductUrlBySellerAndTitle } from '@/lib/utils';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { PaymentForm } from '@/components/PaymentForm';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { createCommentSchema, createReviewSchema, sanitizeInput, validateData } from '@/lib/validation';

interface Review {
  id: string;
  rating: number;
  title: string;
  content: string;
  helpful_count: number;
  verified_purchase: boolean;
  created_at: string;
  user_id: string;
  profiles: {
    username: string;
    avatar_url: string | null;
  };
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profiles: {
    username: string;
    avatar_url: string | null;
  };
}

const ProductDetail = () => {
  const { id, profileName, itemName } = useParams();
  const [realProduct, setRealProduct] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  let product;
  if (id) {
    // Old routing: /product/:id
    product = mockProducts.find(p => p.id === Number(id));
  } else if (profileName && itemName) {
    // New routing: /:profileName/:itemName
    // First find the seller by username
    const seller = expandedSellers.find(s => s.username.toLowerCase() === profileName.toLowerCase());
    if (seller) {
      // Handle numbered duplicates (e.g., "product-2")
      const titleMatch = itemName.match(/^(.+?)(?:-(\d+))?$/);
      const baseTitle = titleMatch ? titleMatch[1] : itemName;
      const itemNumber = titleMatch && titleMatch[2] ? parseInt(titleMatch[2]) - 1 : 0;

      // Find all products by this seller
      const sellerProducts = expandedProducts.filter(p => p.sellerId === seller.id);

      // Find products with matching cleaned title
      const matchingProducts = sellerProducts.filter(p =>
        p.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') === baseTitle
      );

      if (matchingProducts.length > 0) {
        // Sort by ID and pick the nth one
        matchingProducts.sort((a, b) => a.id - b.id);
        const foundProduct = matchingProducts[Math.min(itemNumber, matchingProducts.length - 1)];

        // Attach seller information to the product
        product = {
          ...foundProduct,
          seller: {
            id: seller.id.toString(),
            name: seller.name,
            username: seller.username,
            avatar: seller.avatar,
            rating: seller.rating,
            location: seller.location,
            bio: seller.bio,
            verified: seller.verified
          }
        };
      }
    }
  }
  const { addToCart } = useCart();
  const { addViewedItem } = useViewedItems();
  const { user } = useAuth();
  const { addReview } = useLikes();

  useEffect(() => {
    if (id) {
      const fetchProduct = async () => {
        const { data, error } = await supabase
          .from('products')
          .select(`
            *,
            profiles!products_user_id_fkey(username, display_name, avatar_url)
          `)
          .eq('id', id)
          .single();

        if (data) {
          setRealProduct({
            ...data,
            seller: {
              id: data.seller_id,
              name: data.profiles?.display_name || data.profiles?.username,
              username: data.profiles?.username,
              avatar: data.profiles?.avatar_url,
            }
          });
        }
      };
      fetchProduct();
    }
  }, [id]);

  // Use real product if fetched, else mock
  product = realProduct || product;
  
  const [reviews, setReviews] = useState<Review[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', content: '' });
  const [commentForm, setCommentForm] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    { role: 'assistant', content: "Hi! I'm your AI shopping assistant. Ask me anything about this product!" }
  ]);

  useEffect(() => {
    if (product) {
      addViewedItem({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
      });
      loadReviews();
      loadComments();
      // Scroll to top when product changes
      window.scrollTo(0, 0);
    }
  }, [product]);

  // Real-time subscriptions for reviews and comments
  useEffect(() => {
    if (!product?.id) return;

    const reviewsChannel = supabase
      .channel(`product-reviews-${product.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'reviews',
          filter: `product_id=eq.${product.id}`,
        },
        async (payload) => {
          const newReview = payload.new as Review;
          // Fetch profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('username, avatar_url')
            .eq('id', newReview.user_id)
            .single();

          const formattedReview = {
            ...newReview,
            profiles: profile,
          };

          setReviews(prev => [formattedReview, ...prev]);
        }
      )
      .subscribe();

    const commentsChannel = supabase
      .channel(`product-comments-${product.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
          filter: `product_id=eq.${product.id}`,
        },
        async (payload) => {
          const newComment = payload.new as Comment;
          // Fetch profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('username, avatar_url')
            .eq('id', newComment.user_id)
            .single();

          const formattedComment = {
            ...newComment,
            profiles: profile,
          };

          setComments(prev => [formattedComment, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(reviewsChannel);
      supabase.removeChannel(commentsChannel);
    };
  }, [product?.id]);

  const loadReviews = async () => {
    if (!product) return;

    try {
      // Load reviews from database
      const { data: dbReviews, error } = await supabase
        .from('reviews')
        .select(`
          id,
          rating,
          title,
          body,
          created_at,
          accounts (
            username,
            display_name,
            avatar_url
          )
        `)
        .eq('product_id', product.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading reviews:', error);
      } else {
        const formattedReviews: Review[] = dbReviews?.map(review => ({
          id: review.id.toString(),
          rating: review.rating,
          title: review.title || '',
          content: review.body || '',
          helpful_count: 0,
          verified_purchase: false,
          created_at: review.created_at,
          user_id: review.accounts?.id || '',
          profiles: {
            username: review.accounts?.username || review.accounts?.display_name || 'Anonymous',
            avatar_url: review.accounts?.avatar_url || null
          }
        })) || [];

        setReviews(formattedReviews);
      }

      // Load generated reviews from the public JSON file for additional content
      const response = await fetch('/generated_reviews.json');
      if (response.ok) {
        const generatedReviews = await response.json();
        const productReviews = generatedReviews.filter((r: unknown) => (r as { product_id: string }).product_id === product.id);

        // Add generated reviews if we don't have enough from database
        if (formattedReviews.length < 3) {
          const additionalReviews: Review[] = productReviews.slice(0, 3 - formattedReviews.length).map((r: unknown) => ({
            id: `generated_${r.id}`,
            rating: r.rating,
            title: r.title,
            content: r.body,
            helpful_count: 0,
            verified_purchase: false,
            created_at: r.created_at,
            user_id: '',
            profiles: {
              username: r.author,
              avatar_url: r.avatar
            }
          }));

          setReviews(prev => [...prev, ...additionalReviews]);
        }
      }
    } catch (err) {
      console.error('Error loading reviews:', err);
    }
  };

  const loadComments = () => {
    if (!product) return;

    const storedComments = localStorage.getItem(`comments_${product.id}`);
    if (storedComments) {
      const commentsData = JSON.parse(storedComments);
      // Add mock profile data for display
      const commentsWithProfiles = commentsData.map((comment: unknown) => ({
        ...comment,
        profiles: {
          username: comment.username || 'Anonymous',
          avatar_url: comment.avatar_url || null
        }
      }));
      setComments(commentsWithProfiles);
    }
  };

  const saveComments = (commentsToSave: Comment[]) => {
    localStorage.setItem(`comments_${product.id}`, JSON.stringify(commentsToSave));
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !product) return;

    // Validate input
    const validation = validateData(createReviewSchema, {
      rating: reviewForm.rating,
      title: sanitizeInput(reviewForm.title),
      content: sanitizeInput(reviewForm.content),
      verified_purchase: false, // Could check if user purchased
    });

    if (!validation.success) {
      toast.error('Invalid review: ' + validation.errors.issues[0].message);
      return;
    }

    try {
      const { error } = await supabase
        .from('reviews')
        .insert({
          product_id: product.id,
          user_id: user.id,
          rating: validation.data.rating,
          title: validation.data.title,
          content: validation.data.content,
          verified_purchase: validation.data.verified_purchase,
        });

      if (error) throw error;

      // Reload reviews to show the new one
      await loadReviews();

      // Reset form
      setReviewForm({ rating: 5, title: '', content: '' });

      toast.success('Review submitted successfully!');
    } catch (error) {
      console.error('Error submitting review', error);
      toast.error('Failed to submit review');
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !product || !commentForm.trim()) return;

    // Validate and sanitize input
    const sanitizedContent = sanitizeInput(commentForm);
    const validation = validateData(createCommentSchema, { content: sanitizedContent });

    if (!validation.success) {
      toast.error('Invalid comment: ' + validation.errors.issues[0].message);
      return;
    }

    const newComment: Comment = {
      id: Date.now().toString(),
      content: validation.data.content,
      created_at: new Date().toISOString(),
      user_id: user?.id || '',
      profiles: {
        username: user?.user_metadata?.username || user?.email?.split('@')[0] || 'Anonymous',
        avatar_url: user?.user_metadata?.avatar_url || null
      }
    };

    const updatedComments = [newComment, ...comments];
    setComments(updatedComments);
    saveComments(updatedComments);

    toast.success('Comment added!');
    setCommentForm('');
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold mb-2">Product Not Found</h1>
          <p className="text-muted-foreground mb-4">The product you're looking for doesn't exist.</p>
          <Link to="/"><Button>Back to Home</Button></Link>
        </Card>
      </div>
    );
  }

  const relatedProducts = mockProducts.filter(p => 
    p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  const handleAddToCart = () => {
    addToCart({ id: product.id, title: product.title, price: product.price, image: product.image });
    toast.success('Added to cart!');
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = chatInput.toLowerCase();
    setChatMessages(prev => [...prev, { role: 'user', content: chatInput }]);
    
    setTimeout(() => {
      let response = aiResponses.default;
      
      if (userMessage.includes('material')) response = aiResponses.material;
      else if (userMessage.includes('care') || userMessage.includes('clean')) response = aiResponses.care;
      else if (userMessage.includes('ship')) response = aiResponses.shipping;
      else if (userMessage.includes('return')) response = aiResponses.return;
      else if (userMessage.includes('warranty')) response = aiResponses.warranty;
      else if (userMessage.includes('compare')) response = aiResponses.compare;
      
      setChatMessages(prev => [...prev, { role: 'assistant', content: response }]);
    }, 500);
    
    setChatInput('');
  };

  const images = [product.image, product.image, product.image];
  
  const avgRating = reviews.length > 0 
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
    : product.rating;
  
  const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    percentage: reviews.length > 0 ? (reviews.filter(r => r.rating === star).length / reviews.length) * 100 : 0
  }));

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-xl bg-muted relative group cursor-pointer">
              <img
                src={images[selectedImage]}
                alt={product.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">{product.title}</h1>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center">
                  ★★★★★
                </div>
                <span className="text-sm text-muted-foreground">({reviews.length} reviews)</span>
              </div>
              <p className="text-2xl font-bold text-primary mt-4">${product.price}</p>
            </div>

            <Separator />

            <div className="space-y-4">
              <p className="text-muted-foreground">{product.description}</p>
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4" />
                <span className="text-sm">Free shipping</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span className="text-sm">2 year warranty</span>
              </div>
            </div>

            <div className="flex gap-4">
              <Button onClick={handleAddToCart} className="flex-1">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add to Cart
              </Button>
              <Button variant="outline">
                Buy Now
              </Button>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Heart className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="mb-12">
          <p>Description: {product.description}</p>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;