// src/pages/Onboarding.tsx
// Complete onboarding flow in a single component with step management

import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/integrations/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Switch } from '@/components/ui/switch'
import { 
  Loader2, Check, X, User, AtSign, ArrowRight, ArrowLeft, 
  Briefcase, Globe, Building, CheckCircle, Sparkles 
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type ProfileType = 'standard' | 'professional'

interface OnboardingData {
  username: string
  displayName: string
  profileType: ProfileType
  businessName: string
  businessDescription: string
  businessWebsite: string
  businessCountry: string
  agreeToTerms: boolean
  marketingOptIn: boolean
}

export default function Onboarding() {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [checkingUsername, setCheckingUsername] = useState(false)
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null)
  const [usernameError, setUsernameError] = useState<string | null>(null)
  
  const [data, setData] = useState<OnboardingData>({
    username: '',
    displayName: '',
    profileType: 'standard',
    businessName: '',
    businessDescription: '',
    businessWebsite: '',
    businessCountry: '',
    agreeToTerms: false,
    marketingOptIn: false
  })

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login', { replace: true })
    }
  }, [user, authLoading, navigate])

  // Load existing profile data and check onboarding status
  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return

      console.log('[Onboarding] Loading profile for user:', user.id)

      try {
        // First ensure profile exists (DB trigger should have created it)
        await supabase.rpc('ensure_profile_exists')

        // ALWAYS query by auth user ID
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (error && error.code !== 'PGRST116') {
          console.error('[Onboarding] Failed to load profile:', error)
        }

        if (profile) {
          console.log('[Onboarding] Profile loaded:', profile.username, 'onboarding_complete:', profile.onboarding_complete)
          
          // If onboarding is complete, redirect to home
          if (profile.onboarding_complete) {
            console.log('[Onboarding] Onboarding already complete, redirecting to home')
            navigate('/', { replace: true })
            return
          }

          // Resume from where they left off
          const savedStep = profile.onboarding_step || 0
          console.log('[Onboarding] Resuming from step:', savedStep)
          if (savedStep > 0) {
            setStep(Math.min(savedStep + 1, 4))
          }

          // Pre-fill existing data
          setData(prev => ({
            ...prev,
            username: profile.username && !profile.username.startsWith('user_') ? profile.username : '',
            displayName: profile.display_name || '',
            profileType: (profile.profile_type as ProfileType) || 'standard',
            businessName: profile.business_name || '',
            businessDescription: profile.business_description || '',
            businessWebsite: profile.business_website || '',
            businessCountry: profile.business_country || ''
          }))
        }
      } catch (err) {
        console.error('[Onboarding] Profile load error:', err)
      } finally {
        setInitialLoading(false)
      }
    }

    if (user) {
      loadProfile()
    }
  }, [user, navigate])

  // Check username availability with debounce
  useEffect(() => {
    if (!data.username || data.username.length < 3) {
      setUsernameAvailable(null)
      setUsernameError(null)
      return
    }

    const timer = setTimeout(async () => {
      setCheckingUsername(true)
      setUsernameError(null)
      
      try {
        const { data: result, error } = await supabase.rpc('check_username_available', {
          username_to_check: data.username
        })

        if (error) {
          setUsernameError('Failed to check username')
          setUsernameAvailable(null)
        } else if (result) {
          setUsernameAvailable(result.available && result.valid)
          setUsernameError(result.error || null)
        }
      } catch {
        setUsernameError('Failed to check username')
        setUsernameAvailable(null)
      } finally {
        setCheckingUsername(false)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [data.username])

  const updateField = useCallback((field: keyof OnboardingData, value: string | boolean | string[]) => {
    setData(prev => ({ ...prev, [field]: value }))
  }, [])

  const saveAndContinue = async (nextStep: number) => {
    setLoading(true)

    try {
      const updateParams: Record<string, string | number | boolean | null> = {
        p_step: step
      }

      // Add step-specific fields
      if (step === 1) {
        if (!data.username || data.username.length < 3) {
          toast.error('Username must be at least 3 characters')
          setLoading(false)
          return
        }
        if (!data.displayName.trim()) {
          toast.error('Display name is required')
          setLoading(false)
          return
        }
        if (usernameAvailable === false) {
          toast.error('Please choose a different username')
          setLoading(false)
          return
        }
        updateParams.p_username = data.username.toLowerCase()
        updateParams.p_display_name = data.displayName.trim()
      }

      if (step === 2) {
        updateParams.p_profile_type = data.profileType
      }

      if (step === 3 && data.profileType === 'professional') {
        if (!data.businessName.trim()) {
          toast.error('Business name is required for professional accounts')
          setLoading(false)
          return
        }
        updateParams.p_business_name = data.businessName.trim()
        updateParams.p_business_description = data.businessDescription.trim() || null
        updateParams.p_business_website = data.businessWebsite.trim() || null
        updateParams.p_business_country = data.businessCountry.trim() || null
      }

      console.log('[Onboarding] Saving step', step, 'with params:', Object.keys(updateParams))
      const { data: result, error } = await supabase.rpc('update_onboarding_status', updateParams)

      if (error) throw error
      if (result?.error) throw new Error(result.error)

      console.log('[Onboarding] Step', step, 'saved successfully')
      setStep(nextStep)
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save'
      console.error('[Onboarding] Update failed:', err)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const completeOnboarding = async () => {
    if (!data.agreeToTerms) {
      toast.error('You must agree to the terms to continue')
      return
    }

    console.log('[Onboarding] Completing onboarding for user')
    setLoading(true)

    try {
      const { error } = await supabase.rpc('update_onboarding_status', {
        p_step: 4,
        p_complete: true
      })

      if (error) throw error

      console.log('[Onboarding] Onboarding completed successfully!')
      toast.success('Welcome to Bor! Your profile is ready.')
      navigate('/', { replace: true })
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to complete setup'
      console.error('[Onboarding] Complete failed:', err)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Setting up your account...</p>
        </div>
      </div>
    )
  }

  const totalSteps = data.profileType === 'professional' ? 4 : 3
  const currentProgress = (step / totalSteps) * 100

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <Card className="w-full max-w-lg">
        {/* Step 1: Basic Identity */}
        {step === 1 && (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Welcome! Let's set up your profile</CardTitle>
              <CardDescription>Step 1 of {totalSteps} - Basic Identity</CardDescription>
              <Progress value={currentProgress} className="mt-4" />
            </CardHeader>

            <CardContent>
              <form onSubmit={(e) => { e.preventDefault(); saveAndContinue(2); }} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="username">Username *</Label>
                  <div className="relative">
                    <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="username"
                      value={data.username}
                      onChange={(e) => updateField('username', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      placeholder="johndoe"
                      className="pl-9 pr-10"
                      maxLength={30}
                      disabled={loading}
                    />
                    {checkingUsername && (
                      <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                    )}
                    {!checkingUsername && usernameAvailable === true && (
                      <Check className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                    )}
                    {!checkingUsername && usernameAvailable === false && (
                      <X className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-500" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Your unique URL: bor.com/{data.username || 'username'}
                  </p>
                  {usernameError && (
                    <p className="text-xs text-destructive">{usernameError}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="displayName">Display Name *</Label>
                  <Input
                    id="displayName"
                    value={data.displayName}
                    onChange={(e) => updateField('displayName', e.target.value)}
                    placeholder="John Doe"
                    maxLength={100}
                    disabled={loading}
                  />
                  <p className="text-xs text-muted-foreground">
                    This is how your name will appear to others
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={loading || !data.username || !data.displayName || usernameAvailable === false}
                >
                  {loading ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</>
                  ) : (
                    <>Continue <ArrowRight className="h-4 w-4 ml-2" /></>
                  )}
                </Button>
              </form>
            </CardContent>
          </>
        )}

        {/* Step 2: Account Type */}
        {step === 2 && (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Briefcase className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Choose your account type</CardTitle>
              <CardDescription>Step 2 of {totalSteps} - Account Type</CardDescription>
              <Progress value={currentProgress} className="mt-4" />
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <button
                  type="button"
                  onClick={() => updateField('profileType', 'standard')}
                  className={cn(
                    "relative flex items-start gap-4 p-4 rounded-lg border-2 text-left transition-all",
                    data.profileType === 'standard' 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50"
                  )}
                  disabled={loading}
                >
                  <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                    <User className="h-6 w-6 text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">Standard Account</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Perfect for buyers and casual sellers.
                    </p>
                    <ul className="text-xs text-muted-foreground mt-2 space-y-1">
                      <li>• Buy products and services</li>
                      <li>• Sell up to 50 items/month</li>
                      <li>• Join communities</li>
                    </ul>
                  </div>
                  {data.profileType === 'standard' && (
                    <Check className="absolute top-4 right-4 h-5 w-5 text-primary" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => updateField('profileType', 'professional')}
                  className={cn(
                    "relative flex items-start gap-4 p-4 rounded-lg border-2 text-left transition-all",
                    data.profileType === 'professional' 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50"
                  )}
                  disabled={loading}
                >
                  <div className="h-12 w-12 rounded-full bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                    <Briefcase className="h-6 w-6 text-purple-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">Professional Account</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      For businesses and power sellers.
                    </p>
                    <ul className="text-xs text-muted-foreground mt-2 space-y-1">
                      <li>• Unlimited listings</li>
                      <li>• Business branding</li>
                      <li>• Advanced analytics</li>
                    </ul>
                  </div>
                  {data.profileType === 'professional' && (
                    <Check className="absolute top-4 right-4 h-5 w-5 text-primary" />
                  )}
                </button>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} disabled={loading} className="flex-1">
                  <ArrowLeft className="h-4 w-4 mr-2" /> Back
                </Button>
                <Button 
                  onClick={() => saveAndContinue(data.profileType === 'professional' ? 3 : 4)} 
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                  Continue <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </>
        )}

        {/* Step 3: Business Details (Professional only) */}
        {step === 3 && data.profileType === 'professional' && (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Building className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Business Information</CardTitle>
              <CardDescription>Step 3 of 4 - Business Details</CardDescription>
              <Progress value={currentProgress} className="mt-4" />
            </CardHeader>

            <CardContent>
              <form onSubmit={(e) => { e.preventDefault(); saveAndContinue(4); }} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="businessName">Business Name *</Label>
                  <Input
                    id="businessName"
                    value={data.businessName}
                    onChange={(e) => updateField('businessName', e.target.value)}
                    placeholder="Acme Inc."
                    disabled={loading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="businessDescription">Business Description</Label>
                  <Textarea
                    id="businessDescription"
                    value={data.businessDescription}
                    onChange={(e) => updateField('businessDescription', e.target.value)}
                    placeholder="Tell customers about your business..."
                    rows={3}
                    disabled={loading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="businessWebsite">Website</Label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="businessWebsite"
                      value={data.businessWebsite}
                      onChange={(e) => updateField('businessWebsite', e.target.value)}
                      placeholder="https://example.com"
                      className="pl-9"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="businessCountry">Country</Label>
                  <Input
                    id="businessCountry"
                    value={data.businessCountry}
                    onChange={(e) => updateField('businessCountry', e.target.value)}
                    placeholder="United States"
                    disabled={loading}
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" onClick={() => setStep(2)} disabled={loading} className="flex-1">
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back
                  </Button>
                  <Button type="submit" disabled={loading || !data.businessName} className="flex-1">
                    {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                    Continue <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </form>
            </CardContent>
          </>
        )}

        {/* Step 4: Final Confirmation */}
        {step === 4 && (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <Sparkles className="h-6 w-6 text-green-500" />
              </div>
              <CardTitle className="text-2xl">Almost there!</CardTitle>
              <CardDescription>
                Step {data.profileType === 'professional' ? '4 of 4' : '3 of 3'} - Final Steps
              </CardDescription>
              <Progress value={100} className="mt-4" />
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Summary */}
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <h4 className="font-medium text-sm">Your Profile Summary</h4>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Username</span>
                    <span className="font-medium">@{data.username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Display Name</span>
                    <span className="font-medium">{data.displayName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Account Type</span>
                    <span className="font-medium capitalize">{data.profileType}</span>
                  </div>
                  {data.profileType === 'professional' && data.businessName && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Business</span>
                      <span className="font-medium">{data.businessName}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Terms */}
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Switch
                    id="terms"
                    checked={data.agreeToTerms}
                    onCheckedChange={(checked) => updateField('agreeToTerms', checked)}
                    disabled={loading}
                  />
                  <Label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer">
                    I agree to the <a href="/terms" target="_blank" className="text-primary hover:underline">Terms of Service</a> and{' '}
                    <a href="/privacy" target="_blank" className="text-primary hover:underline">Privacy Policy</a> *
                  </Label>
                </div>

                <div className="flex items-start gap-3">
                  <Switch
                    id="marketing"
                    checked={data.marketingOptIn}
                    onCheckedChange={(checked) => updateField('marketingOptIn', checked)}
                    disabled={loading}
                  />
                  <Label htmlFor="marketing" className="text-sm leading-relaxed cursor-pointer">
                    Send me updates about new features and promotions (optional)
                  </Label>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setStep(data.profileType === 'professional' ? 3 : 2)} 
                  disabled={loading}
                  className="flex-1"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" /> Back
                </Button>
                <Button 
                  onClick={completeOnboarding} 
                  disabled={loading || !data.agreeToTerms}
                  className="flex-1"
                >
                  {loading ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Finishing...</>
                  ) : (
                    <><CheckCircle className="h-4 w-4 mr-2" /> Complete Setup</>
                  )}
                </Button>
              </div>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  )
}
