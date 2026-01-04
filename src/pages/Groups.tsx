import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, MessageSquare, Calendar, Sparkles } from 'lucide-react'
import { SEO } from '@/components/SEO'

const Groups = () => {
  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <SEO title="Groups & Communities" description="Join communities and connect with like-minded people on Bor." />
      
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-4">
          <Users className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl font-bold mb-4">Groups & Communities</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Connect with sellers, buyers, and enthusiasts who share your interests.
          Join groups to discuss products, share tips, and stay updated.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-2">
              <MessageSquare className="h-6 w-6 text-blue-500" />
            </div>
            <CardTitle>Discussion Groups</CardTitle>
            <CardDescription>
              Join topic-based discussions with the community
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Share knowledge, ask questions, and connect with experts in various categories.
            </p>
            <Button variant="outline" asChild className="w-full">
              <Link to="/forum">Browse Forum</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center mb-2">
              <Calendar className="h-6 w-6 text-green-500" />
            </div>
            <CardTitle>Events & Meetups</CardTitle>
            <CardDescription>
              Discover virtual and local events
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Join live auctions, product launches, and community meetups.
            </p>
            <Button variant="outline" asChild className="w-full">
              <Link to="/events">View Events</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="py-8 text-center">
          <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Coming Soon</h2>
          <p className="text-muted-foreground mb-4">
            We're building powerful community features. Stay tuned for group creation,
            private communities, and more!
          </p>
          <Button asChild>
            <Link to="/communities">Explore Communities</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default Groups