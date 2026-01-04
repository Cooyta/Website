// src/lib/consent.ts
// User consent management for GDPR compliance

import { supabase, isSupabaseConfigured } from '@/integrations/supabase/client'

interface ConsentResult {
  success: boolean
  error?: string
}

/**
 * Update user consent preferences
 * @param userId - The user's ID
 * @param consents - Object with consent keys and boolean values
 */
export const updateUserConsents = async (
  userId: string, 
  consents: Record<string, boolean>
): Promise<ConsentResult> => {
  if (!userId) {
    return { success: false, error: 'User ID required' }
  }

  if (!isSupabaseConfigured) {
    // Store in localStorage as fallback when Supabase not configured
    try {
      localStorage.setItem(`bor_consents_${userId}`, JSON.stringify({
        ...consents,
        updated_at: new Date().toISOString()
      }))
      return { success: true }
    } catch {
      return { success: false, error: 'Failed to save consents locally' }
    }
  }

  try {
    // Try to update user_consent table if it exists
    const { error } = await supabase
      .from('user_consent')
      .upsert({
        user_id: userId,
        ...consents,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      })

    if (error) {
      // Table might not exist - store in localStorage as fallback
      console.warn('[Consent] Database update failed, using localStorage:', error.message)
      localStorage.setItem(`bor_consents_${userId}`, JSON.stringify({
        ...consents,
        updated_at: new Date().toISOString()
      }))
    }

    return { success: true }
  } catch (err) {
    console.error('[Consent] Update failed:', err)
    return { success: false, error: 'Failed to update consents' }
  }
}

/**
 * Get user consent preferences
 */
export const getUserConsents = async (userId: string): Promise<Record<string, boolean> | null> => {
  if (!userId) return null

  // Check localStorage first
  const localConsents = localStorage.getItem(`bor_consents_${userId}`)
  if (localConsents) {
    try {
      return JSON.parse(localConsents)
    } catch {
      // Invalid JSON, ignore
    }
  }

  if (!isSupabaseConfigured) {
    return null
  }

  try {
    const { data } = await supabase
      .from('user_consent')
      .select('*')
      .eq('user_id', userId)
      .single()

    return data || null
  } catch {
    return null
  }
}