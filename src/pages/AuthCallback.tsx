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
        // Check for OAuth tokens in URL parameters
        const urlParams = new URLSearchParams(window.location.search)
        const accessToken = urlParams.get('access_token')
        const refreshToken = urlParams.get('refresh_token')

        if (accessToken && refreshToken) {
          // Set session with OAuth tokens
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
            // Ensure profile is created/refreshed after OAuth login
            await refreshProfile()
            toast.success('Successfully signed in!')
            navigate('/')
          } else {
            toast.error('Session establishment failed')
            navigate('/login')
          }
        } else {
          // Listen for auth state changes (for cases where tokens are handled automatically)
          const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_IN' && session) {
              // Ensure profile is created/refreshed after OAuth login
              await refreshProfile()
              toast.success('Successfully signed in!')
              navigate('/')
            } else if (event === 'SIGNED_OUT' || !session) {
              toast.error('Authentication failed')
              navigate('/login')
            }
          })

          // Check current session after a brief delay
          setTimeout(async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (!session) {
              toast.error('Authentication failed')
              navigate('/login')
            }
          }, 2000)

          return () => subscription.unsubscribe()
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