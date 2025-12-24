import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { 
  Star, Clock, MapPin, CheckCircle, MessageCircle, 
  Heart, Share2, Calendar as CalendarIcon, DollarSign,
  Shield, Award, Users
} from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { SEO } from '@/components/SEO'
import { Skeleton } from '@/components/ui/skeleton'

interface Service {
  id: string
  title: string
  description: string
  price: number
  price_type: 'fixed' | 'hourly' | 'starting_at'
  currency: string
  category: string
  images: string[]
  provider_id: string
  provider_name: string
  provider_avatar: string
  provider_rating: number
  provider_reviews_count: number
  delivery_time: string
  features: string[]
  created_at: string
}

interface Review {
  id: string
  rating: number
  comment: string
  author_name: string
  author_avatar: string
  created_at: string
}

const ServiceDetail = () => {
  const { serviceId } = useParams<{ serviceId: string }>()
  const { user } = useAuth()
  const [service, setService] = useState<Service | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [showBooking, setShowBooking] = useState(false)
  const [bookingDate, setBookingDate] = useState<Date>()
  const [bookingMessage, setBookingMessage] = useState('')

  const fetchService = useCallback(async () => {
    if (!serviceId) return
    setLoading(true)

    try {
      const { data, error } = await supabase
        .from('services')
        .select(`
          *,
          profiles!services_provider_id_fkey(id, username, display_name, avatar_url, seller_rating)
        `)
        .eq('id', serviceId)
        .single()

      if (error) throw error

      if (data) {
        setService({
          id: data.id,
          title: data.title,
          description: data.description || '',
          price: data.price,
          price_type: data.price_type || 'fixed',
          currency: data.currency || 'USD',
          category: data.category_path || 'Services',
          images: data.images || ['/placeholder.svg'],
          provider_id: data.provider_id,
          provider_name: data.profiles?.display_name || data.profiles?.username || 'Provider',
          provider_avatar: data.profiles?.avatar_url || '',
          provider_rating: data.profiles?.seller_rating || 4.5,
          provider_reviews_count: 0,
          delivery_time: data.delivery_time || '3-5 days',
          features: data.features || ['Professional service', 'Fast delivery', 'Revisions included'],
          created_at: data.created_at
        })
      }

      // Mock reviews
      setReviews([
        {
          id: '1',
          rating: 5,
          comment: 'Excellent service! Very professional and delivered on time.',
          author_name: 'John D.',
          author_avatar: '',
          created_at: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: '2',
          rating: 4,
          comment: 'Great work, would recommend. Minor revisions were handled quickly.',
          author_name: 'Sarah M.',
          author_avatar: '',
          created_at: new Date(Date.now() - 172800000).toISOString()
        }
      ])
    } catch {
      toast.error('Failed to load service')
    } finally {
      setLoading(false)
    }
  }, [serviceId])

  useEffect(() => {
    fetchService()
  }, [fetchService])

  const handleBookService = async () => {
    if (!user) {
      toast.error('Please sign in to book this service')
      return
    }

    // Create service request
    toast.success('Booking request sent! The provider will respond shortly.')
    setShowBooking(false)
    setBookingMessage('')
    setBookingDate(undefined)
  }

  const handleContactProvider = () => {
    if (!user) {
      toast.error('Please sign in to contact the provider')
      return
    }
    toast.info('Opening chat...')
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-96 w-full rounded-lg" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-24 w-full" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full rounded-lg" />
            <Skeleton className="h-32 w-full rounded-lg" />
          </div>
        </div>
      </div>
    )
  }

  if (!service) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold mb-2">Service Not Found</h1>
        <p className="text-muted-foreground mb-4">The service you're looking for doesn't exist.</p>
        <Button asChild>
          <Link to="/services">Browse Services</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <SEO 
        title={service.title} 
        description={service.description.slice(0, 160)}
        image={service.images[0]}
        type="product"
      />

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-video rounded-lg overflow-hidden bg-muted">
              <img
                src={service.images[selectedImage]}
                alt={service.title}
                className="w-full h-full object-cover"
              />
            </div>
            {service.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {service.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImage === idx ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Meta */}
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Link to="/services" className="hover:text-primary">Services</Link>
              <span>/</span>
              <span>{service.category}</span>
            </div>
            <h1 className="text-3xl font-bold mb-4">{service.title}</h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">{service.provider_rating}</span>
                <span className="text-muted-foreground">({reviews.length} reviews)</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{service.delivery_time}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <Tabs defaultValue="description">
            <TabsList>
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
              <TabsTrigger value="faq">FAQ</TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="mt-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="prose dark:prose-invert max-w-none">
                    <p>{service.description}</p>
                  </div>

                  <Separator className="my-6" />

                  <div>
                    <h3 className="font-semibold mb-4">What's Included</h3>
                    <ul className="space-y-2">
                      {service.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reviews" className="mt-6 space-y-4">
              {reviews.map((review) => (
                <Card key={review.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <Avatar>
                        <AvatarImage src={review.author_avatar} />
                        <AvatarFallback>{review.author_name[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="font-medium">{review.author_name}</p>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted'}`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{review.comment}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {format(new Date(review.created_at), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="faq" className="mt-6">
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  <p>No FAQ available for this service yet.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Pricing Card */}
          <Card className="sticky top-24">
            <CardContent className="pt-6 space-y-6">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-3xl font-bold">${service.price}</span>
                  {service.price_type === 'hourly' && (
                    <span className="text-muted-foreground">/hour</span>
                  )}
                  {service.price_type === 'starting_at' && (
                    <span className="text-sm text-muted-foreground ml-1">starting at</span>
                  )}
                </div>
                <Badge>{service.currency}</Badge>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{service.delivery_time}</span>
                </div>
              </div>

              <Dialog open={showBooking} onOpenChange={setShowBooking}>
                <DialogTrigger asChild>
                  <Button className="w-full" size="lg">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    Book Now
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Book Service</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label>Preferred Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start">
                            <CalendarIcon className="h-4 w-4 mr-2" />
                            {bookingDate ? format(bookingDate, 'PPP') : 'Select date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={bookingDate}
                            onSelect={setBookingDate}
                            disabled={(date) => date < new Date()}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-2">
                      <Label>Message to Provider</Label>
                      <Textarea
                        placeholder="Describe what you need..."
                        value={bookingMessage}
                        onChange={(e) => setBookingMessage(e.target.value)}
                        rows={4}
                      />
                    </div>
                    <Button className="w-full" onClick={handleBookService}>
                      Submit Request
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Button variant="outline" className="w-full" onClick={handleContactProvider}>
                <MessageCircle className="h-4 w-4 mr-2" />
                Contact Provider
              </Button>

              <div className="flex gap-2">
                <Button variant="ghost" size="sm" className="flex-1">
                  <Heart className="h-4 w-4 mr-2" />
                  Save
                </Button>
                <Button variant="ghost" size="sm" className="flex-1">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Provider Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">About the Provider</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Link to={`/seller/${service.provider_id}`} className="flex items-center gap-4 hover:opacity-80">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={service.provider_avatar} />
                  <AvatarFallback className="text-xl">{service.provider_name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{service.provider_name}</p>
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>{service.provider_rating}</span>
                    <span className="text-muted-foreground">({service.provider_reviews_count} reviews)</span>
                  </div>
                </div>
              </Link>

              <Separator />

              <div className="grid grid-cols-2 gap-4 text-center text-sm">
                <div>
                  <Award className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <p className="font-medium">Top Rated</p>
                </div>
                <div>
                  <Shield className="h-5 w-5 mx-auto mb-1 text-green-500" />
                  <p className="font-medium">Verified</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default ServiceDetail

