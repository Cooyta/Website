import { useState, useEffect, useCallback } from 'react';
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
import { ARVisualization } from '@/components/ARVisualization';
import { BlockchainAuthenticity } from '@/components/BlockchainAuthenticity';
import { useCart } from '@/contexts/CartContext';
import { useViewedItems } from '@/contexts/ViewedItemsContext';
import { useAuth } from '@/contexts/AuthContext';
import { TrendingProduct } from '@/types/product';
import { Database } from '@/supabase/types';
import { useLikes } from '@/contexts/LikesContext';
import { useTrackInteraction } from '@/hooks/useTrackInteraction';
import { getProfileUrl, getProductUrlBySellerAndTitle } from '@/lib/utils';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { PaymentForm } from '@/components/PaymentForm';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { createCommentSchema, createReviewSchema, sanitizeInput, validateData } from '@/lib/validation';
import { Tables } from '@/supabase/types'; // Import Tables type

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
  const { id, profileName, itemName } = useParams()
  const [product, setProduct] = useState<TrendingProduct | null>(null)
  const [loading, setLoading] = useState(true)
  const [showPayment, setShowPayment] = useState(false)
  const { addToCart } = useCart()
  const { addViewedItem } = useViewedItems()
  const { user } = useAuth()
  const { addReview } = useLikes()
  const { trackInteraction } = useTrackInteraction()

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true)
      try {
        let query = supabase
          .from('products')
          .select(`
            *,
            profiles!seller_id(username, display_name, avatar_url, bio, type)
          `)

        if (id) {
          // Old routing: /product/:id
          query = query.eq('id', id).single()
        } else if (profileName && itemName) {
          // New routing: /:profileName/:itemName
          // First find the seller by username
          const { data: seller } = await supabase
            .from('profiles')
            .select('id')
            .eq('username', profileName)
            .single()

          if (seller) {
            // Handle numbered duplicates (e.g., "product-2")
            const titleMatch = itemName.match(/^(.+?)(?:-(\d+))?$/)
            const baseTitle = titleMatch ? titleMatch[1] : itemName
            const itemNumber = titleMatch && titleMatch[2] ? parseInt(titleMatch[2]) - 1 : 0

            // Find products by this seller with matching title
            const { data: products } = await supabase
              .from('products')
              .select(`
                *,
                profiles!seller_id(username, display_name, avatar_url, bio, type)
              `)
              .eq('user_id', seller.id)
              .ilike('title', `%${baseTitle.replace(/-/g, ' ')}%`)

            if (products && products.length > 0) {
              const foundProduct = products[Math.min(itemNumber, products.length - 1)]
               // Calculate seller rating from reviews
               let sellerRating = 0
               try {
                 const { data: reviewsData } = await supabase
                   .from('reviews')
                   .select('rating')
                   .eq('user_id', foundProduct.user_id)

                 if (reviewsData && reviewsData.length > 0) {
                   const totalRating = reviewsData.reduce((sum, review) => sum + review.rating, 0)
                   sellerRating = totalRating / reviewsData.length
                 }
                } catch (ratingError) {
                  sellerRating = 0 // Default to 0 if calculation fails
               }

               setProduct({
                 ...foundProduct,
                 seller: {
                   id: foundProduct.user_id,
                   name: foundProduct.profiles?.display_name || foundProduct.profiles?.username,
                   username: foundProduct.profiles?.username,
                   avatar: foundProduct.profiles?.avatar_url,
                   rating: sellerRating,
                   location: foundProduct.profiles?.location,
                   bio: foundProduct.profiles?.bio,
                   verified: foundProduct.profiles?.verified
                 }
               })
              setLoading(false)
              return
            }
          }
        }

        const { data, error } = await query

        if (error) throw error

        if (data) {
          const productData = Array.isArray(data) ? data[0] : data

          // Calculate seller rating from reviews
          let sellerRating = 0
          try {
            const { data: reviewsData } = await supabase
              .from('reviews')
              .select('rating')
              .eq('user_id', productData.user_id)

            if (reviewsData && reviewsData.length > 0) {
              const totalRating = reviewsData.reduce((sum, review) => sum + review.rating, 0)
              sellerRating = totalRating / reviewsData.length
            }
          } catch (ratingError) {
            sellerRating = 0 // Default to 0 if calculation fails
          }

          setProduct({
            ...productData,
            seller: {
              id: productData.user_id,
              name: productData.profiles?.display_name || productData.profiles?.username,
              username: productData.profiles?.username,
              avatar: productData.profiles?.avatar_url,
              rating: sellerRating,
              location: productData.profiles?.location,
              bio: productData.profiles?.bio,
              verified: productData.profiles?.verified
            }
          })
        }
      } catch (error) {
        // Error fetching product
      } finally {
        setLoading(false)
      }
    }

    if (id || (profileName && itemName)) {
      fetchProduct()
    }
  }, [id, profileName, itemName])
  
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
        id: Number(product.id),
        title: product.title,
        price: product.price,
        image: product.images?.[0] || '',
      });

      // Track product view for AI recommendations
      if (user) {
        trackInteraction({
          contentType: 'product',
          contentId: product.id,
          interactionType: 'view',
        })
      }

      loadReviews();
      loadComments();
      // Scroll to top when product changes
      window.scrollTo(0, 0);
    }
  }, [product, addViewedItem, user, trackInteraction, loadReviews, loadComments]);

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
          const newReview = payload.new as Database['public']['Tables']['reviews']['Row'];
          // Fetch profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('username, avatar_url')
            .eq('id', newReview.user_id)
            .single();

          const formattedReview: Review = {
            id: newReview.id,
            rating: newReview.rating,
            title: newReview.title || '',
            content: newReview.body || '',
            helpful_count: 0,
            verified_purchase: false,
            created_at: newReview.created_at,
            user_id: newReview.user_id,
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
          const newComment = payload.new as Database['public']['Tables']['comments']['Row'];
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

  const loadReviews = useCallback(async () => {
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

       let formattedReviews: Review[] = [];

      if (error) {
        // Error loading reviews
      } else {
        formattedReviews = dbReviews?.map(review => ({
          id: review.id.toString(),
          rating: review.rating,
          title: review.title || '',
          body: review.body || '',
          author: review.accounts?.display_name || review.accounts?.username || 'Anonymous',
          avatar: review.accounts?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${review.accounts?.username}`,
          createdAt: review.created_at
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
            body: r.body,
            author: r.author,
            avatar: r.avatar,
            createdAt: r.created_at
          }));

          setReviews(prev => [...prev, ...additionalReviews]);
        }
      }
    } catch (err) {
      // Error loading reviews
    }
  }, [product, setReviews]);

  const loadComments = useCallback(() => {
    if (!product) return;

    const storedComments = localStorage.getItem(`comments_${product.id}`);
    if (storedComments) {
      const commentsData = JSON.parse(storedComments);
      // Add mock profile data for display
      const commentsWithProfiles = commentsData.map((comment: unknown) => ({
        ...comment,
        profiles: {
          username: (comment as unknown).username || 'Anonymous',
          avatar_url: (comment as unknown).avatar_url || null
        }
      }));
      setComments(commentsWithProfiles);
    }
  }, [product, setComments]);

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
      toast.error('Invalid review: ' + ((validation as unknown).errors?.issues?.[0]?.message || 'Invalid input'));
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

    } catch (error) {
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
      toast.error('Invalid comment: ' + ((validation as unknown).errors?.issues?.[0]?.message || 'Invalid input'));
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

    const updatedComments = [...comments, newComment]; // Add new comment to the end
    setComments(updatedComments);
    setComments(updatedComments);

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

  const relatedProducts: TrendingProduct[] = []; // TODO: Implement related products logic

  const aiResponses = {
    default: "I'm here to help you with information about this product. You can ask me about materials, care instructions, shipping, returns, or warranty information.",
    material: "This product is made from high-quality, sustainable materials. The exact composition depends on the specific item, but we prioritize eco-friendly and durable materials in all our products.",
    care: "To care for this product, we recommend gentle cleaning with a soft cloth and mild soap. Avoid harsh chemicals and direct sunlight for extended periods. Check the specific care label for detailed instructions.",
    shipping: "We offer fast, reliable shipping worldwide. Orders typically ship within 1-2 business days and arrive within 3-7 business days depending on your location. Free shipping on orders over $50.",
    return: "We offer a 30-day return policy on all items. Items must be in original condition with tags attached. Return shipping is free for defective items, otherwise standard rates apply.",
    warranty: "All our products come with a 1-year warranty against manufacturing defects. We stand behind the quality of our craftsmanship and will repair or replace unknown defective items.",
    compare: "This product stands out for its quality craftsmanship and unique design. Compared to similar items, it offers better durability and comes with our satisfaction guarantee."
  };

  const handleAddToCart = () => {
    addToCart({ id: product.id, title: product.title, price: product.price, image: product.images?.[0] || '' });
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

  const images = product.images || [];
  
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
                onClick={() => setIsFullscreen(true)}
              />
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                <div className="bg-white/90 backdrop-blur-sm rounded-full p-3">
                  <svg className="h-6 w-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square overflow-hidden rounded-lg border-2 transition-colors ${
                    selectedImage === idx ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt={`${product.title} ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              {product.type === 'Handmade' && <Badge className="mb-2">Handmade</Badge>}
              <h1 className="text-3xl font-bold mb-2">{product.title}</h1>
              <Link to={getProfileUrl(typeof product.seller === 'object' ? product.seller.id : product.seller)} className="text-muted-foreground hover:text-primary">
                by {typeof product.seller === 'object' ? product.seller.name : product.seller}
              </Link>
            </div>

            {user && (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < Math.floor(avgRating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-muted-foreground'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {avgRating.toFixed(1)} ({reviews.length} reviews)
                </span>
              </div>
            )}

            <Separator />

            <div className="text-4xl font-bold text-primary">${product.price}</div>

            <p className="text-muted-foreground">{product.description}</p>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Category:</span>
                <Badge variant="secondary">{product.category}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Material:</span>
                <Badge variant="secondary">{product.material}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Status:</span>
                <Badge variant={product.inStock ? 'default' : 'destructive'}>
                  {product.inStock ? 'In Stock' : 'Out of Stock'}
                </Badge>
              </div>
            </div>

            {/* Shipping Info */}
            <Card className="p-4 bg-muted/50">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Truck className="h-4 w-4" />
                Shipping Information
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <span>Free shipping on orders over $50</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Estimated delivery: 3-5 business days</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  <span>30-day return policy</span>
                </div>
              </div>
            </Card>

            <div className="flex gap-3">
              {user ? (
                 <>
                   <Button
                     size="lg"
                     onClick={() => setShowPayment(true)}
                     disabled={!product.inStock}
                     className="mr-2"
                   >
                     Buy Now
                   </Button>
                   <Button
                     size="lg"
                     variant="outline"
                     onClick={handleAddToCart}
                     disabled={!product.inStock}
                   >
                     <ShoppingCart className="h-5 w-5 mr-2" />
                     Add to Cart
                   </Button>
                  <Button size="lg" variant="outline">
                    <Heart className="h-5 w-5" />
                  </Button>
                  <Button size="lg" variant="outline">
                    <Share2 className="h-5 w-5" />
                  </Button>
                </>
              ) : (
                                                <Link to="/auth" className="w-full">
                                                  <Button size="lg" className="w-full">
                                                    Sign in to purchase
                                                  </Button>
                                                </Link>
                                              )}            </div>

            {/* Payment Dialog */}
            <Dialog open={showPayment} onOpenChange={setShowPayment}>
              <DialogContent className="max-w-md">
                <PaymentForm
                  amount={product.price * 100} // Convert to cents
                  currency="usd"
                  productId={product.id.toString()}
                  productName={product.title}
                  onSuccess={(paymentIntent) => {
                    setShowPayment(false);
                    toast.success('Purchase completed successfully!');
                    // Here you would update the order status, reduce stock, etc.
                  }}
                  onCancel={() => setShowPayment(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* AR Visualization */}
        <div className="mt-12">
          <ARVisualization
            productId={product.id.toString()}
            productName={product.title}
            imageUrl={product.images?.[0] || ''}
            dimensions={{
              width: 12,
              height: 8,
              depth: 2
            }}
          />
        </div>

        {/* Blockchain Authenticity */}
        <div className="mt-8">
          <BlockchainAuthenticity
            productId={product.id.toString()}
            certificate={{
              id: 'cert-123',
              productId: product.id.toString(),
              certificateId: 'CERT-2024-001',
              blockchainTxHash: '0x1234567890abcdef1234567890abcdef12345678',
              ipfsHash: 'QmYwAPJzv5CZsnAztx8',
              timestamp: new Date().toISOString(),
              issuer: 'Bor Authenticity Network',
              status: 'verified',
              metadata: {
                material: product.material || 'Various',
                origin: 'Handcrafted in USA',
                productionDate: new Date().toISOString(),
                certifications: ['Fair Trade', 'Sustainable Materials', 'Artisan Verified']
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;