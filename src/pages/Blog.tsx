import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { SEO } from "@/components/SEO"
import { supabase } from "@/integrations/supabase/client"
import { Link } from "react-router-dom"
import { 
  BookOpen, 
  Clock,
  User,
  Tag,
  ArrowRight,
  Loader2,
  Sparkles
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface BlogPost {
  id: string
  title: string
  excerpt: string
  content: string
  category: string
  cover_image: string | null
  author_name: string
  published_at: string
  read_time: number
  tags: string[]
}

// Static blog posts for initial content
const staticPosts: BlogPost[] = [
  {
    id: '1',
    title: 'Getting Started as a Seller on Bor',
    excerpt: 'Learn how to set up your seller account, list products, and start making sales on our marketplace.',
    content: '',
    category: 'Guides',
    cover_image: null,
    author_name: 'Bor Team',
    published_at: new Date().toISOString(),
    read_time: 5,
    tags: ['sellers', 'getting-started', 'tips']
  },
  {
    id: '2',
    title: 'Top 10 Tips for Successful Auctions',
    excerpt: 'Maximize your auction success with these proven strategies from top sellers.',
    content: '',
    category: 'Tips',
    cover_image: null,
    author_name: 'Bor Team',
    published_at: new Date(Date.now() - 86400000).toISOString(),
    read_time: 8,
    tags: ['auctions', 'tips', 'selling']
  },
  {
    id: '3',
    title: 'Understanding Buyer Protection',
    excerpt: 'How our buyer protection program keeps your purchases safe and secure.',
    content: '',
    category: 'Security',
    cover_image: null,
    author_name: 'Bor Team',
    published_at: new Date(Date.now() - 172800000).toISOString(),
    read_time: 4,
    tags: ['security', 'buyer-protection', 'trust']
  },
  {
    id: '4',
    title: 'New Features: Bor Coins Rewards Program',
    excerpt: 'Introducing our new rewards system - earn coins with every purchase and redeem for discounts.',
    content: '',
    category: 'News',
    cover_image: null,
    author_name: 'Bor Team',
    published_at: new Date(Date.now() - 259200000).toISOString(),
    read_time: 3,
    tags: ['news', 'rewards', 'features']
  }
]

const Blog = () => {
  const [posts, setPosts] = useState<BlogPost[]>(staticPosts)
  const [loading, setLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const categories = ['All', 'News', 'Guides', 'Tips', 'Security']

  const filteredPosts = selectedCategory && selectedCategory !== 'All'
    ? posts.filter(p => p.category === selectedCategory)
    : posts

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'News': return 'bg-blue-500'
      case 'Guides': return 'bg-green-500'
      case 'Tips': return 'bg-purple-500'
      case 'Security': return 'bg-orange-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <>
      <SEO title="Blog | Bor" description="Latest news, guides, and tips from the Bor marketplace" />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Bor Blog</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            News, guides, and tips to help you succeed on the marketplace
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {categories.map(cat => (
            <Button
              key={cat}
              variant={selectedCategory === cat || (!selectedCategory && cat === 'All') ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(cat === 'All' ? null : cat)}
            >
              {cat}
            </Button>
          ))}
        </div>

        {/* Featured Post */}
        {filteredPosts.length > 0 && (
          <Card className="mb-8 overflow-hidden">
            <div className="grid md:grid-cols-2">
              <div className="aspect-video md:aspect-auto bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <Sparkles className="h-24 w-24 text-primary/40" />
              </div>
              <CardContent className="p-6 flex flex-col justify-center">
                <Badge className={`w-fit mb-3 ${getCategoryColor(filteredPosts[0].category)}`}>
                  {filteredPosts[0].category}
                </Badge>
                <h2 className="text-2xl font-bold mb-3">{filteredPosts[0].title}</h2>
                <p className="text-muted-foreground mb-4">{filteredPosts[0].excerpt}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    {filteredPosts[0].author_name}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {filteredPosts[0].read_time} min read
                  </span>
                </div>
                <Button asChild className="w-fit">
                  <Link to={`/help`}>
                    Read More
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </div>
          </Card>
        )}

        {/* Post Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.slice(1).map(post => (
              <Card key={post.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
                  <BookOpen className="h-12 w-12 text-muted-foreground/40" />
                </div>
                <CardContent className="p-4">
                  <Badge className={`w-fit mb-2 ${getCategoryColor(post.category)}`}>
                    {post.category}
                  </Badge>
                  <h3 className="font-semibold mb-2 line-clamp-2">{post.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{post.excerpt}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {post.read_time} min
                    </span>
                    <span>{formatDistanceToNow(new Date(post.published_at), { addSuffix: true })}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Newsletter CTA */}
        <Card className="mt-12 bg-primary text-primary-foreground">
          <CardContent className="py-8 text-center">
            <h3 className="text-2xl font-bold mb-2">Stay Updated</h3>
            <p className="opacity-90 mb-4">Get the latest news and tips delivered to your inbox</p>
            <div className="flex gap-2 justify-center max-w-md mx-auto">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="flex-1 px-4 py-2 rounded-md text-foreground bg-background"
              />
              <Button variant="secondary">Subscribe</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default Blog
