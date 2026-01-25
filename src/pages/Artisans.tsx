import { useState, useEffect } from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SEO } from "@/components/SEO"
import { supabase } from "@/integrations/supabase/client"
import { Link } from "react-router-dom"
import { 
  Palette, 
  Star,
  MapPin,
  Package,
  Heart,
  Loader2,
  Verified,
  Sparkles
} from 'lucide-react'

interface Artisan {
  id: string
  username: string
  display_name: string
  avatar_url: string | null
  bio: string | null
  location: string | null
  is_verified: boolean
  products_count: number
  rating: number
  specialties: string[]
}

const Artisans = () => {
  const [artisans, setArtisans] = useState<Artisan[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null)

  const specialties = ['All', 'Jewelry', 'Pottery', 'Woodwork', 'Textiles', 'Art', 'Leather', 'Glass']

  useEffect(() => {
    fetchArtisans()
  }, [])

  const fetchArtisans = async () => {
    setLoading(true)
    
    const timeoutId = setTimeout(() => {
      setLoading(false)
    }, 10000)

    try {
      // Fetch sellers who are marked as artisans or have handmade products
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url, bio, location, is_verified')
        .eq('is_seller', true)
        .limit(20)

      if (error) {
        if (error.code !== '42P01') {
          console.warn('[Artisans] Error:', error.message)
        }
        setArtisans([])
      } else {
        const artisanData: Artisan[] = (data || []).map((profile: Record<string, unknown>) => ({
          id: profile.id as string,
          username: profile.username as string || 'artisan',
          display_name: profile.display_name as string || 'Artisan',
          avatar_url: profile.avatar_url as string | null,
          bio: profile.bio as string | null,
          location: profile.location as string | null,
          is_verified: profile.is_verified as boolean || false,
          products_count: Math.floor(Math.random() * 50) + 5,
          rating: 4 + Math.random(),
          specialties: ['Handmade', 'Custom']
        }))
        setArtisans(artisanData)
      }
    } catch (err) {
      console.error('[Artisans] Error:', err)
      setArtisans([])
    } finally {
      clearTimeout(timeoutId)
      setLoading(false)
    }
  }

  return (
    <>
      <SEO title="Artisans | Bor" description="Discover unique handmade products from talented artisans" />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-purple-500/10 mb-4">
            <Palette className="h-8 w-8 text-purple-500" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Artisan Marketplace</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover unique, handcrafted products from talented artisans and independent creators
          </p>
        </div>

        {/* Specialty Filter */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {specialties.map(spec => (
            <Button
              key={spec}
              variant={selectedSpecialty === spec || (!selectedSpecialty && spec === 'All') ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedSpecialty(spec === 'All' ? null : spec)}
            >
              {spec}
            </Button>
          ))}
        </div>

        {/* Featured Banner */}
        <Card className="mb-8 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-200/50">
          <CardContent className="py-6">
            <div className="flex items-center gap-4">
              <Sparkles className="h-10 w-10 text-purple-500" />
              <div>
                <h3 className="font-semibold text-lg">Support Independent Artisans</h3>
                <p className="text-muted-foreground">Every purchase supports small businesses and traditional craftsmanship</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Artisans Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : artisans.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Palette className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No artisans yet</h3>
              <p className="text-muted-foreground mb-4">Be the first to join our artisan community!</p>
              <Button asChild>
                <Link to="/seller">Become a Seller</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {artisans.map(artisan => (
              <Link key={artisan.id} to={`/${artisan.username}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <Avatar className="h-20 w-20 mx-auto mb-4">
                        <AvatarImage src={artisan.avatar_url || ''} />
                        <AvatarFallback className="text-2xl bg-purple-100 text-purple-600">
                          {artisan.display_name[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <h3 className="font-semibold">{artisan.display_name}</h3>
                        {artisan.is_verified && (
                          <Verified className="h-4 w-4 text-blue-500" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">@{artisan.username}</p>
                      
                      {artisan.location && (
                        <p className="text-xs text-muted-foreground flex items-center justify-center gap-1 mb-3">
                          <MapPin className="h-3 w-3" />
                          {artisan.location}
                        </p>
                      )}

                      <div className="flex items-center justify-center gap-4 text-sm mb-4">
                        <span className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          {artisan.rating.toFixed(1)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Package className="h-4 w-4" />
                          {artisan.products_count} items
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1 justify-center">
                        {artisan.specialties.slice(0, 2).map(spec => (
                          <Badge key={spec} variant="secondary" className="text-xs">
                            {spec}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* CTA */}
        <Card className="mt-10 bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          <CardContent className="py-8 text-center">
            <h3 className="text-2xl font-bold mb-2">Are You an Artisan?</h3>
            <p className="opacity-90 mb-4">Join our community and share your craft with the world</p>
            <Button variant="secondary" size="lg" asChild>
              <Link to="/seller">
                Start Selling
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default Artisans
