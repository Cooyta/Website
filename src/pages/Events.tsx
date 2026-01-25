import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SEO } from "@/components/SEO"
import { supabase } from "@/integrations/supabase/client"
import { useAuth } from "@/contexts/AuthContext"
import { format } from "date-fns"
import { 
  Calendar, 
  MapPin, 
  Users, 
  Video, 
  Clock,
  Loader2,
  Plus
} from 'lucide-react'
import { toast } from 'sonner'

interface Event {
  id: string
  title: string
  description: string | null
  event_type: string
  start_date: string
  end_date: string | null
  location: string | null
  is_virtual: boolean
  virtual_url: string | null
  cover_image: string | null
  organizer_id: string | null
  max_attendees: number | null
  is_public: boolean
  status: string
  created_at: string
  organizer?: {
    username: string
    display_name: string
    avatar_url: string | null
  }
  rsvp_count?: number
  user_rsvp?: string | null
}

const Events = () => {
  const { user } = useAuth()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('upcoming')

  useEffect(() => {
    fetchEvents()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab])

  const fetchEvents = async () => {
    setLoading(true)
    
    const timeoutId = setTimeout(() => {
      setLoading(false)
    }, 10000)

    try {
      let query = supabase
        .from('events')
        .select(`
          *,
          organizer:profiles!events_organizer_id_fkey(username, display_name, avatar_url)
        `)
        .eq('is_public', true)

      if (activeTab === 'upcoming') {
        query = query.gte('start_date', new Date().toISOString()).eq('status', 'upcoming')
      } else if (activeTab === 'ongoing') {
        query = query.eq('status', 'ongoing')
      } else if (activeTab === 'past') {
        query = query.lt('end_date', new Date().toISOString())
      }

      query = query.order('start_date', { ascending: activeTab !== 'past' })

      const { data, error } = await query.limit(20)

      if (error) {
        // Table may not exist yet
        if (error.code !== '42P01') {
          console.warn('[Events] Failed to fetch events:', error.message)
        }
        setEvents([])
      } else {
        setEvents(data as Event[] || [])
      }
    } catch (err) {
      console.error('[Events] Error:', err)
      setEvents([])
    } finally {
      clearTimeout(timeoutId)
      setLoading(false)
    }
  }

  const handleRSVP = async (eventId: string, status: 'going' | 'interested') => {
    if (!user) {
      toast.error('Please sign in to RSVP')
      return
    }

    try {
      const { error } = await supabase
        .from('event_rsvps')
        .upsert({
          event_id: eventId,
          user_id: user.id,
          status
        })

      if (error) throw error
      toast.success(status === 'going' ? "You're going!" : "Marked as interested")
      fetchEvents()
    } catch (err) {
      console.error('[Events] RSVP error:', err)
      toast.error('Failed to RSVP')
    }
  }

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'sale': return 'bg-green-500'
      case 'auction': return 'bg-purple-500'
      case 'community': return 'bg-blue-500'
      case 'livestream': return 'bg-red-500'
      case 'webinar': return 'bg-orange-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <>
      <SEO title="Events | Bor" description="Discover upcoming events, sales, and community gatherings" />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Events</h1>
            <p className="text-muted-foreground">Discover sales, auctions, and community events</p>
          </div>
          {user && (
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Event
            </Button>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="ongoing">Happening Now</TabsTrigger>
            <TabsTrigger value="past">Past Events</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : events.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No events found</h3>
                  <p className="text-muted-foreground">
                    {activeTab === 'upcoming' 
                      ? 'Check back soon for upcoming events!' 
                      : activeTab === 'ongoing'
                      ? 'No events happening right now'
                      : 'No past events to show'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                  <Card key={event.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    {event.cover_image && (
                      <div className="aspect-video relative">
                        <img 
                          src={event.cover_image} 
                          alt={event.title}
                          className="w-full h-full object-cover"
                        />
                        <Badge 
                          className={`absolute top-2 left-2 ${getEventTypeColor(event.event_type)}`}
                        >
                          {event.event_type}
                        </Badge>
                      </div>
                    )}
                    <CardHeader className={event.cover_image ? 'pt-3' : ''}>
                      {!event.cover_image && (
                        <Badge className={`w-fit ${getEventTypeColor(event.event_type)}`}>
                          {event.event_type}
                        </Badge>
                      )}
                      <CardTitle className="text-lg">{event.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {event.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {event.description}
                        </p>
                      )}
                      
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{format(new Date(event.start_date), 'PPP p')}</span>
                      </div>
                      
                      {event.is_virtual ? (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Video className="h-4 w-4" />
                          <span>Virtual Event</span>
                        </div>
                      ) : event.location && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span>{event.location}</span>
                        </div>
                      )}
                      
                      {event.max_attendees && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="h-4 w-4" />
                          <span>{event.rsvp_count || 0} / {event.max_attendees} attending</span>
                        </div>
                      )}

                      {activeTab !== 'past' && (
                        <div className="flex gap-2 pt-2">
                          <Button 
                            size="sm" 
                            className="flex-1"
                            onClick={() => handleRSVP(event.id, 'going')}
                          >
                            Going
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="flex-1"
                            onClick={() => handleRSVP(event.id, 'interested')}
                          >
                            Interested
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

export default Events
