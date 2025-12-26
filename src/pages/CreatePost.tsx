// src/pages/CreatePost.tsx
// Page for creating new posts

import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { CreatePostForm } from '@/components/CreatePostForm'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { PenSquare, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SEO } from '@/components/SEO'

const CreatePost = () => {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      navigate('/login', { 
        replace: true, 
        state: { from: '/create-post', message: 'Please sign in to create a post' }
      })
    }
  }, [user, loading, navigate])

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <Skeleton className="h-10 w-48" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  // Show loading state while redirecting (prevents blank screen)
  if (!user) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">Redirecting to login...</p>
        </div>
      </div>
    )
  }

  const handlePostCreated = () => {
    navigate('/feed')
  }

  const handleClose = () => {
    navigate(-1)
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <SEO 
        title="Create Post" 
        description="Share your thoughts, photos, and stories with the community."
      />
      
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <PenSquare className="h-6 w-6 text-primary" />
            Create Post
          </h1>
          <p className="text-muted-foreground">Share with your followers</p>
        </div>
      </div>

      {/* Post Form */}
      <Card>
        <CardHeader>
          <CardTitle>New Post</CardTitle>
          <CardDescription>
            Write something, add photos, or tag products you love.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreatePostForm 
            onPostCreated={handlePostCreated} 
            setOpen={handleClose}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default CreatePost

