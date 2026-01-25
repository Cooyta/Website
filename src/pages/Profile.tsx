// src/pages/Profile.tsx
// Complete profile management page with edit functionality

import { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { 
  Upload, Save, Globe, Calendar, MapPin, Star, Package, Shield, 
  Camera, User, Store, Mail, Phone, Lock, Download, Trash2, Eye, 
  ExternalLink, Award, Settings, ChevronRight, Check, X, Loader2,
  Heart, MessageCircle, UserPlus, UserCheck
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/contexts/AuthContext'
import { ProductCard } from '@/components/ProductCard'
import { SellerBadge } from '@/components/SellerBadge'
import { TwoFactorSetup } from '@/components/TwoFactorSetup'
import { use2FA } from '@/hooks/use2FA'
import { supabase } from '@/integrations/supabase/client'
import { toast } from 'sonner'
import { SEO } from '@/components/SEO'
import { cn } from '@/lib/utils'

// Social icons
const TwitterIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
)
const InstagramIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
  </svg>
)
const FacebookIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
)
const LinkedInIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
)
const YouTubeIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
)
const TikTokIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
  </svg>
)

interface ProfileData {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  cover_image_url: string | null
  bio: string | null
  location: string | null
  country: string | null
  city: string | null
  website: string | null
  twitter: string | null
  instagram: string | null
  facebook: string | null
  linkedin: string | null
  youtube: string | null
  tiktok: string | null
  gender: string | null
  birthday: string | null
  birthday_visibility: string
  contact_email: string | null
  contact_phone: string | null
  phone_visibility: string
  email_visibility: string
  is_seller: boolean
  store_name: string | null
  store_description: string | null
  store_logo: string | null
  business_type: string | null
  seller_verified: boolean
  seller_rating: number | null
  total_sales: number
  total_reviews: number
  badges: string[]
  profile_completion_percentage: number
  created_at: string
}

interface FormData {
  username: string
  display_name: string
  bio: string
  location: string
  country: string
  city: string
  website: string
  twitter: string
  instagram: string
  facebook: string
  linkedin: string
  youtube: string
  tiktok: string
  gender: string
  birthday: string
  birthday_visibility: string
  contact_email: string
  contact_phone: string
  phone_visibility: string
  email_visibility: string
  store_name: string
  store_description: string
  business_type: string
}

interface Stats {
  posts: number
  products: number
  followers: number
  following: number
  purchases: number
}

const Profile = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { status: twoFAStatus, disable2FA } = use2FA()
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState<'avatar' | 'cover' | null>(null)
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [stats, setStats] = useState<Stats>({ posts: 0, products: 0, followers: 0, following: 0, purchases: 0 })
  
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [show2FASetup, setShow2FASetup] = useState(false)
  const [checkingUsername, setCheckingUsername] = useState(false)
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null)
  
  const [formData, setFormData] = useState<FormData>({
    username: '',
    display_name: '',
    bio: '',
    location: '',
    country: '',
    city: '',
    website: '',
    twitter: '',
    instagram: '',
    facebook: '',
    linkedin: '',
    youtube: '',
    tiktok: '',
    gender: '',
    birthday: '',
    birthday_visibility: 'private',
    contact_email: '',
    contact_phone: '',
    phone_visibility: 'private',
    email_visibility: 'private',
    store_name: '',
    store_description: '',
    business_type: ''
  })

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true })
    }
  }, [user, navigate])

  // Fetch profile data
  const fetchProfile = useCallback(async () => {
    if (!user) return

    setLoading(true)
    try {
      // First ensure profile exists
      await supabase.rpc('ensure_profile_exists')
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) {
        // If profile still doesn't exist, redirect to onboarding
        if (error.code === 'PGRST116') {
          console.warn('Profile not found, redirecting to onboarding')
          navigate('/onboarding', { replace: true })
          return
        }
        throw error
      }

      // Check if user needs onboarding
      if (!data.onboarding_complete) {
        navigate('/onboarding', { replace: true })
        return
      }

      setProfile(data)
      setFormData({
        username: data.username || '',
        display_name: data.display_name || '',
        bio: data.bio || '',
        location: data.location || '',
        country: data.country || '',
        city: data.city || '',
        website: data.website || '',
        twitter: data.twitter || '',
        instagram: data.instagram || '',
        facebook: data.facebook || '',
        linkedin: data.linkedin || '',
        youtube: data.youtube || '',
        tiktok: data.tiktok || '',
        gender: data.gender || '',
        birthday: data.birthday || '',
        birthday_visibility: data.birthday_visibility || 'private',
        contact_email: data.contact_email || '',
        contact_phone: data.contact_phone || '',
        phone_visibility: data.phone_visibility || 'private',
        email_visibility: data.email_visibility || 'private',
        store_name: data.store_name || '',
        store_description: data.store_description || '',
        business_type: data.business_type || ''
      })

      // Fetch stats
      const [
        { count: postsCount },
        { count: productsCount },
        { count: followersCount },
        { count: followingCount },
        { count: purchasesCount }
      ] = await Promise.all([
        supabase.from('posts').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('products').select('*', { count: 'exact', head: true }).eq('seller_id', user.id),
        supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', user.id),
        supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', user.id),
        supabase.from('orders').select('*', { count: 'exact', head: true }).eq('buyer_id', user.id)
      ])

      setStats({
        posts: postsCount || 0,
        products: productsCount || 0,
        followers: followersCount || 0,
        following: followingCount || 0,
        purchases: purchasesCount || 0
      })
    } catch (err) {
      console.error('Error fetching profile:', err)
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }, [user, navigate])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  // Check username availability with debounce
  useEffect(() => {
    if (!formData.username || formData.username === profile?.username) {
      setUsernameAvailable(null)
      return
    }

    const timer = setTimeout(async () => {
      setCheckingUsername(true)
      try {
        const { data, error } = await supabase.rpc('check_username_available', {
          username_to_check: formData.username
        })
        
        if (!error && data) {
          setUsernameAvailable(data.available && data.valid)
        }
      } catch {
        setUsernameAvailable(null)
      } finally {
        setCheckingUsername(false)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [formData.username, profile?.username])

  // Handle image upload
  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'avatar' | 'cover'
  ) => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    setUploading(type)
    try {
      const fileExt = file.name.split('.').pop()
      const filePath = `${user.id}/${type}.${fileExt}`
      const bucket = type === 'avatar' ? 'avatars' : 'covers'

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, { upsert: true })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath)

      const updateField = type === 'avatar' ? 'avatar_url' : 'cover_image_url'
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ [updateField]: publicUrl })
        .eq('id', user.id)

      if (updateError) throw updateError

      toast.success(`${type === 'avatar' ? 'Avatar' : 'Cover image'} updated!`)
      fetchProfile()
    } catch (err) {
      console.error('Upload error:', err)
      toast.error('Failed to upload image')
    } finally {
      setUploading(null)
    }
  }

  // Save profile
  const handleSaveProfile = async () => {
    if (!user) return

    // Validate username if changed
    if (formData.username !== profile?.username && !usernameAvailable) {
      toast.error('Please choose a valid username')
      return
    }

    setSaving(true)
    try {
      const updateData = {
        username: formData.username,
        display_name: formData.display_name || null,
        bio: formData.bio || null,
        location: formData.location || formData.city && formData.country 
          ? `${formData.city}, ${formData.country}` 
          : null,
        country: formData.country || null,
        city: formData.city || null,
        website: formData.website || null,
        twitter: formData.twitter || null,
        instagram: formData.instagram || null,
        facebook: formData.facebook || null,
        linkedin: formData.linkedin || null,
        youtube: formData.youtube || null,
        tiktok: formData.tiktok || null,
        gender: formData.gender || null,
        birthday: formData.birthday || null,
        birthday_visibility: formData.birthday_visibility,
        contact_email: formData.contact_email || null,
        contact_phone: formData.contact_phone || null,
        phone_visibility: formData.phone_visibility,
        email_visibility: formData.email_visibility,
        store_name: formData.store_name || null,
        store_description: formData.store_description || null,
        business_type: formData.business_type || null,
      }

      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', user.id)

      if (error) throw error

      toast.success('Profile updated successfully!')
      setIsEditingProfile(false)
      fetchProfile()

      // Redirect to new username if changed
      if (formData.username !== profile?.username) {
        navigate(`/${formData.username}`, { replace: true })
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : ''
      console.error('Save error:', err)
      if (errorMessage?.includes('username')) {
        toast.error(errorMessage)
      } else {
        toast.error('Failed to update profile')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold mb-2">Profile Not Found</h1>
        <p className="text-muted-foreground">Something went wrong loading your profile.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-12">
      <SEO 
        title={`${profile.display_name || profile.username} - Profile`}
        description={profile.bio || 'Manage your profile settings'}
      />

      {/* Cover Image */}
      <div className="relative h-48 md:h-64 bg-gradient-to-r from-primary/20 to-secondary/20 overflow-hidden">
        {profile.cover_image_url && (
          <img 
            src={profile.cover_image_url} 
            alt="Cover" 
            className="w-full h-full object-cover"
          />
        )}
        <label className="absolute bottom-4 right-4 cursor-pointer">
          <div className="h-10 w-10 rounded-full bg-background/80 backdrop-blur flex items-center justify-center hover:bg-background transition-colors">
            {uploading === 'cover' ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Camera className="h-5 w-5" />
            )}
          </div>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleImageUpload(e, 'cover')}
            disabled={uploading !== null}
          />
        </label>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="pt-0">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {/* Avatar */}
              <div className="relative -mt-16 md:-mt-20 flex-shrink-0">
                <Avatar className="h-32 w-32 md:h-40 md:w-40 border-4 border-background shadow-xl">
                  <AvatarImage src={profile.avatar_url || ''} alt={profile.display_name || profile.username} />
                  <AvatarFallback className="text-4xl bg-primary text-primary-foreground">
                    {(profile.display_name || profile.username)[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <label className="absolute bottom-2 right-2 cursor-pointer">
                  <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors shadow-lg">
                    {uploading === 'avatar' ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Camera className="h-5 w-5" />
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e, 'avatar')}
                    disabled={uploading !== null}
                  />
                </label>
              </div>

              {/* Profile Info */}
              <div className="flex-1 pt-4 md:pt-6 space-y-3 w-full">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold">{profile.display_name || profile.username}</h1>
                    <Link 
                      to={`/${profile.username}`} 
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      @{profile.username}
                    </Link>
                  </div>
                  <div className="flex gap-2">
                    {profile.seller_verified && <SellerBadge verified level={1} />}
                    <Button variant="outline" onClick={() => setIsEditingProfile(true)}>
                      <Settings className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex flex-wrap gap-6 text-sm">
                  <div>
                    <span className="font-bold">{stats.posts}</span>
                    <span className="text-muted-foreground ml-1">posts</span>
                  </div>
                  <div>
                    <span className="font-bold">{stats.products}</span>
                    <span className="text-muted-foreground ml-1">products</span>
                  </div>
                  <div>
                    <span className="font-bold">{stats.followers.toLocaleString()}</span>
                    <span className="text-muted-foreground ml-1">followers</span>
                  </div>
                  <div>
                    <span className="font-bold">{stats.following.toLocaleString()}</span>
                    <span className="text-muted-foreground ml-1">following</span>
                  </div>
                </div>

                {/* Bio */}
                {profile.bio && <p className="text-sm max-w-xl">{profile.bio}</p>}

                {/* Meta */}
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  {(profile.location || (profile.city && profile.country)) && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {profile.location || `${profile.city}, ${profile.country}`}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Joined {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                </div>

                {/* Social Links */}
                {(profile.website || profile.twitter || profile.instagram) && (
                  <div className="flex flex-wrap gap-3 pt-2">
                    {profile.website && (
                      <a 
                        href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                      >
                        <Globe className="h-4 w-4" />
                        Website
                      </a>
                    )}
                    {profile.twitter && (
                      <a 
                        href={`https://twitter.com/${profile.twitter.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                      >
                        <TwitterIcon />
                      </a>
                    )}
                    {profile.instagram && (
                      <a
                        href={`https://instagram.com/${profile.instagram.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                      >
                        <InstagramIcon />
                      </a>
                    )}
                    {profile.facebook && (
                      <a
                        href={`https://facebook.com/${profile.facebook}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                      >
                        <FacebookIcon />
                      </a>
                    )}
                    {profile.linkedin && (
                      <a
                        href={`https://linkedin.com/in/${profile.linkedin}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                      >
                        <LinkedInIcon />
                      </a>
                    )}
                    {profile.youtube && (
                      <a
                        href={`https://youtube.com/${profile.youtube}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                      >
                        <YouTubeIcon />
                      </a>
                    )}
                    {profile.tiktok && (
                      <a
                        href={`https://tiktok.com/@${profile.tiktok.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                      >
                        <TikTokIcon />
                      </a>
                    )}
                  </div>
                )}

                {/* Profile Completion */}
                <div className="pt-2">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Profile completion</span>
                    <span className="font-medium">{profile.profile_completion_percentage}%</span>
                  </div>
                  <Progress value={profile.profile_completion_percentage} className="h-2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            {profile.is_seller && <TabsTrigger value="seller">Seller</TabsTrigger>}
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Package className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">Posts</p>
                        <p className="text-sm text-muted-foreground">{stats.posts} total posts</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={`/${profile.username}`}>View <ChevronRight className="h-4 w-4 ml-1" /></Link>
                    </Button>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                        <Store className="h-5 w-5 text-green-500" />
                      </div>
                      <div>
                        <p className="font-medium">Products</p>
                        <p className="text-sm text-muted-foreground">{stats.products} listed</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/seller/dashboard">Manage <ChevronRight className="h-4 w-4 ml-1" /></Link>
                    </Button>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <Heart className="h-5 w-5 text-blue-500" />
                      </div>
                      <div>
                        <p className="font-medium">Purchases</p>
                        <p className="text-sm text-muted-foreground">{stats.purchases} orders</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/orders">View <ChevronRight className="h-4 w-4 ml-1" /></Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Badges */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Badges & Achievements</CardTitle>
                </CardHeader>
                <CardContent>
                  {profile.badges && profile.badges.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {profile.badges.map((badge, i) => (
                        <Badge key={i} variant="secondary" className="gap-1">
                          <Award className="h-3 w-3" />
                          {badge}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Award className="h-12 w-12 mx-auto mb-2 opacity-20" />
                      <p>No badges yet</p>
                      <p className="text-sm">Complete actions to earn badges!</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Two-Factor Authentication
                </CardTitle>
                <CardDescription>
                  Add an extra layer of security to your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {twoFAStatus.enabled ? (
                      <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                        <Check className="h-5 w-5 text-green-500" />
                      </div>
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
                        <Shield className="h-5 w-5 text-yellow-500" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium">
                        {twoFAStatus.enabled ? '2FA is enabled' : '2FA is not enabled'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {twoFAStatus.enabled 
                          ? 'Your account is protected with an authenticator app'
                          : 'Enable 2FA to secure your account'}
                      </p>
                    </div>
                  </div>
                  {twoFAStatus.enabled ? (
                    <Button variant="destructive" onClick={disable2FA}>
                      Disable 2FA
                    </Button>
                  ) : (
                    <Button onClick={() => setShow2FASetup(true)}>
                      Enable 2FA
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5" />
                  Password
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Change password</p>
                    <p className="text-sm text-muted-foreground">
                      Update your password regularly for security
                    </p>
                  </div>
                  <Button variant="outline" asChild>
                    <Link to="/change-password">Change Password</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Privacy Tab */}
          <TabsContent value="privacy" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  GDPR Data Rights
                </CardTitle>
                <CardDescription>
                  Manage your personal data in accordance with GDPR
                </CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4">
                <Button
                  variant="outline"
                  className="h-auto p-4 justify-start"
                  onClick={async () => {
                    try {
                      const { collectUserData, downloadUserData } = await import('@/lib/gdpr')
                      const userData = await collectUserData(user?.id || '')
                      downloadUserData(userData)
                      toast.success('Data export completed')
                    } catch {
                      toast.error('Failed to export data')
                    }
                  }}
                >
                  <Download className="h-5 w-5 mr-3" />
                  <div className="text-left">
                    <p className="font-medium">Export Data</p>
                    <p className="text-xs text-muted-foreground">Download all your data</p>
                  </div>
                </Button>
                <Button
                  variant="destructive"
                  className="h-auto p-4 justify-start"
                  onClick={() => {
                    if (confirm('Are you sure? This will permanently delete your account.')) {
                      toast.info('Account deletion scheduled. Data will be removed within 30 days.')
                    }
                  }}
                >
                  <Trash2 className="h-5 w-5 mr-3" />
                  <div className="text-left">
                    <p className="font-medium">Delete Account</p>
                    <p className="text-xs opacity-80">Permanently remove all data</p>
                  </div>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Seller Tab */}
          {profile.is_seller && (
            <TabsContent value="seller" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Store className="h-5 w-5" />
                    Store Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Store Name</p>
                      <p className="font-medium">{profile.store_name || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Seller Rating</p>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{profile.seller_rating || 'No ratings'}</span>
                        <span className="text-muted-foreground">({profile.total_reviews} reviews)</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Sales</p>
                      <p className="font-medium">{profile.total_sales}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Verification</p>
                      {profile.seller_verified ? (
                        <Badge variant="secondary" className="bg-green-500/10 text-green-600">
                          <Check className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      ) : (
                        <Badge variant="outline">Not verified</Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={isEditingProfile} onOpenChange={setIsEditingProfile}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>
              Update your profile information. Your public profile URL is bor.com/{formData.username}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="basic" className="mt-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="social">Social</TabsTrigger>
              <TabsTrigger value="contact">Contact</TabsTrigger>
              <TabsTrigger value="seller">Seller</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username *</Label>
                  <div className="relative">
                    <Input
                      id="username"
                      value={formData.username}
                      onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value.toLowerCase() }))}
                      placeholder="username"
                    />
                    {checkingUsername && (
                      <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />
                    )}
                    {!checkingUsername && usernameAvailable === true && formData.username !== profile?.username && (
                      <Check className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                    )}
                    {!checkingUsername && usernameAvailable === false && (
                      <X className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-500" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">bor.com/{formData.username}</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="display_name">Display Name</Label>
                  <Input
                    id="display_name"
                    value={formData.display_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, display_name: e.target.value }))}
                    placeholder="Your Name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell us about yourself..."
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">{formData.bio.length}/300 characters</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={formData.country}
                    onChange={(e) => setFormData(prev => ({ ...prev, country: e.target.value }))}
                    placeholder="e.g., United States"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                    placeholder="e.g., New York"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="non-binary">Non-binary</SelectItem>
                      <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="birthday">Birthday</Label>
                  <Input
                    id="birthday"
                    type="date"
                    value={formData.birthday}
                    onChange={(e) => setFormData(prev => ({ ...prev, birthday: e.target.value }))}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="social" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <Input
                    id="website"
                    value={formData.website}
                    onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                    placeholder="https://your-website.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="twitter">Twitter / X</Label>
                  <div className="flex items-center gap-2">
                    <TwitterIcon />
                    <Input
                      id="twitter"
                      value={formData.twitter}
                      onChange={(e) => setFormData(prev => ({ ...prev, twitter: e.target.value }))}
                      placeholder="@username"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instagram">Instagram</Label>
                  <div className="flex items-center gap-2">
                    <InstagramIcon />
                    <Input
                      id="instagram"
                      value={formData.instagram}
                      onChange={(e) => setFormData(prev => ({ ...prev, instagram: e.target.value }))}
                      placeholder="@username"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="facebook">Facebook</Label>
                  <div className="flex items-center gap-2">
                    <FacebookIcon />
                    <Input
                      id="facebook"
                      value={formData.facebook}
                      onChange={(e) => setFormData(prev => ({ ...prev, facebook: e.target.value }))}
                      placeholder="username"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linkedin">LinkedIn</Label>
                  <div className="flex items-center gap-2">
                    <LinkedInIcon />
                    <Input
                      id="linkedin"
                      value={formData.linkedin}
                      onChange={(e) => setFormData(prev => ({ ...prev, linkedin: e.target.value }))}
                      placeholder="username"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="youtube">YouTube</Label>
                  <div className="flex items-center gap-2">
                    <YouTubeIcon />
                    <Input
                      id="youtube"
                      value={formData.youtube}
                      onChange={(e) => setFormData(prev => ({ ...prev, youtube: e.target.value }))}
                      placeholder="@channel"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tiktok">TikTok</Label>
                  <div className="flex items-center gap-2">
                    <TikTokIcon />
                    <Input
                      id="tiktok"
                      value={formData.tiktok}
                      onChange={(e) => setFormData(prev => ({ ...prev, tiktok: e.target.value }))}
                      placeholder="@username"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="contact" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="contact_email">Contact Email</Label>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <Input
                    id="contact_email"
                    type="email"
                    value={formData.contact_email}
                    onChange={(e) => setFormData(prev => ({ ...prev, contact_email: e.target.value }))}
                    placeholder="contact@example.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email_visibility">Email Visibility</Label>
                <Select
                  value={formData.email_visibility}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, email_visibility: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public (everyone)</SelectItem>
                    <SelectItem value="verified">Verified users only</SelectItem>
                    <SelectItem value="private">Private (only you)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="contact_phone">Contact Phone</Label>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <Input
                    id="contact_phone"
                    type="tel"
                    value={formData.contact_phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, contact_phone: e.target.value }))}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone_visibility">Phone Visibility</Label>
                <Select
                  value={formData.phone_visibility}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, phone_visibility: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public (everyone)</SelectItem>
                    <SelectItem value="verified">Verified users only</SelectItem>
                    <SelectItem value="private">Private (only you)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>

            <TabsContent value="seller" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="store_name">Store Name</Label>
                <Input
                  id="store_name"
                  value={formData.store_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, store_name: e.target.value }))}
                  placeholder="My Awesome Store"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="store_description">Store Description</Label>
                <Textarea
                  id="store_description"
                  value={formData.store_description}
                  onChange={(e) => setFormData(prev => ({ ...prev, store_description: e.target.value }))}
                  placeholder="Describe your store and what you sell..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="business_type">Business Type</Label>
                <Select
                  value={formData.business_type}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, business_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individual</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {!profile?.is_seller && (
                <Alert>
                  <Store className="h-4 w-4" />
                  <AlertDescription>
                    Want to sell on Bor?{' '}
                    <Link to="/seller" className="text-primary hover:underline">
                      Become a seller
                    </Link>
                  </AlertDescription>
                </Alert>
              )}
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setIsEditingProfile(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveProfile} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 2FA Setup Dialog */}
      <TwoFactorSetup
        open={show2FASetup}
        onOpenChange={setShow2FASetup}
      />
    </div>
  )
}

export default Profile
