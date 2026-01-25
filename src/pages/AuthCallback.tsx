import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/integrations/supabase/client'
import { toast } from 'sonner'
import { useUser } from '@/contexts/UserContext'

const AuthCallback = () => {
  const navigate = useNavigate()
  const { refreshProfile } = useUser()

  // Helper to check onboarding status and redirect appropriately
  const checkOnboardingAndRedirect = async () => {
    try {
      const { data, error } = await supabase.rpc('check_onboarding_required')
      
      if (error) {
        console.warn('Failed to check onboarding status:', error)
        // Default to onboarding if we can't determine status
        navigate('/onboarding')
        return
      }

      if (data?.onboarding_required) {
        toast.success('Welcome! Let\'s set up your profile.')
        navigate('/onboarding')
      } else {
        toast.success('Successfully signed in!')
        navigate('/')
      }
    } catch (err) {
      console.error('Onboarding check failed:', err)
      navigate('/onboarding')
    }
  }

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Check if there are OAuth tokens in the URL hash (typical for OAuth providers)
        const hashParams = new URLSearchParams(window.location.hash.substring(1))
        const accessToken = hashParams.get('access_token')
        const refreshToken = hashParams.get('refresh_token')
        const errorParam = hashParams.get('error')

        // Handle OAuth error
        if (errorParam) {
          toast.error('Authentication failed: ' + errorParam)
          navigate('/login')
          return
        }

        // Handle empty hash (user might be coming from a direct navigation or error state)
        if (window.location.hash === '#' || window.location.hash === '') {
          const { data: { session } } = await supabase.auth.getSession()
          if (session) {
            await refreshProfile()
            await checkOnboardingAndRedirect()
            return
          } else {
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
            toast.error('Authentication failed')
            navigate('/login')
            return
          }

          if (data.session) {
            // Clear the hash from the URL
            window.history.replaceState(null, '', window.location.pathname)
            
            // Ensure profile exists
            await supabase.rpc('ensure_profile_exists')
            
            // Refresh profile and check onboarding
            await refreshProfile()
            await checkOnboardingAndRedirect()
          } else {
            toast.error('Session establishment failed')
            navigate('/login')
          }
        } else {
          // No tokens found, check if user is already authenticated
          const { data: { session } } = await supabase.auth.getSession()

          if (session) {
            // User is already authenticated, check onboarding
            await refreshProfile()
            await checkOnboardingAndRedirect()
            return
          }

          // Listen for auth state changes (in case tokens are processed automatically)
          const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_IN' && session) {
              // Clear any hash from URL
              window.history.replaceState(null, '', window.location.pathname)
              
              // Ensure profile and check onboarding
              await supabase.rpc('ensure_profile_exists')
              await refreshProfile()
              await checkOnboardingAndRedirect()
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
      } catch {
        toast.error('An unexpected error occurred')
        navigate('/login')
      }
    }

    handleAuthCallback()
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
