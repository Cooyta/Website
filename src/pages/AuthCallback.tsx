import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/integrations/supabase/client'
import { toast } from 'sonner'
import { useUser } from '@/contexts/UserContext'

const AuthCallback = () => {
  const navigate = useNavigate()
  const { refreshProfile } = useUser()

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        console.log('AuthCallback: Starting OAuth callback handling')
        console.log('Current URL:', window.location.href)
        console.log('Hash:', window.location.hash)
        console.log('Search:', window.location.search)

        // Check if there are OAuth tokens in the URL hash (typical for OAuth providers)
        const hashParams = new URLSearchParams(window.location.hash.substring(1))
        const accessToken = hashParams.get('access_token')
        const refreshToken = hashParams.get('refresh_token')
        const errorParam = hashParams.get('error')

        console.log('Hash params:', { accessToken: !!accessToken, refreshToken: !!refreshToken, error: errorParam })

        // Handle OAuth error
        if (errorParam) {
          console.error('OAuth error:', errorParam)
          toast.error('Authentication failed: ' + errorParam)
          navigate('/login')
          return
        }

        // Handle empty hash (user might be coming from a direct navigation or error state)
        if (window.location.hash === '#' || window.location.hash === '') {
          console.log('Empty hash detected, checking for existing session...')
          const { data: { session } } = await supabase.auth.getSession()
          if (session) {
            console.log('Existing session found, redirecting to home')
            await refreshProfile()
            navigate('/')
            return
          } else {
            console.log('No existing session, redirecting to login')
            toast.error('Authentication required')
            navigate('/login')
            return
          }
        }

        if (accessToken && refreshToken) {
          // Set session with OAuth tokens from hash
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          })

          if (error) {
            console.error('Session establishment error:', error)
            toast.error('Authentication failed')
            navigate('/login')
            return
          }

          if (data.session) {
            // Clear the hash from the URL
            window.history.replaceState(null, '', window.location.pathname)
            // Ensure profile is created/refreshed after OAuth login
            await refreshProfile()
            toast.success('Successfully signed in!')
            navigate('/')
          } else {
            toast.error('Session establishment failed')
            navigate('/login')
          }
        } else {
          // No tokens found, check if user is already authenticated
          const { data: { session } } = await supabase.auth.getSession()

          if (session) {
            // User is already authenticated, redirect to home
            await refreshProfile()
            navigate('/')
            return
          }

          // Listen for auth state changes (in case tokens are processed automatically)
          const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_IN' && session) {
              // Clear any hash from URL
              window.history.replaceState(null, '', window.location.pathname)
              // Ensure profile is created/refreshed after OAuth login
              await refreshProfile()
              toast.success('Successfully signed in!')
              navigate('/')
            } else if (event === 'SIGNED_OUT' || !session) {
              toast.error('Authentication failed')
              navigate('/login')
            }
          })

          // Timeout after 10 seconds if no auth state change occurs
          const timeout = setTimeout(() => {
            toast.error('Authentication timed out. Please try again.')
            navigate('/login')
          }, 10000)

          return () => {
            subscription.unsubscribe()
            clearTimeout(timeout)
          }
        }
      } catch (err) {
        console.error('Unexpected error:', err)
        toast.error('An unexpected error occurred')
        navigate('/login')
      }
    }

    handleAuthCallback()
  }, [navigate, refreshProfile])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Completing sign in...</p>
      </div>
    </div>
  )
}

export default AuthCallback