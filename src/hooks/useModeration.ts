// src/hooks/useModeration.ts
// Hooks for content moderation, reporting, and admin tools

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'

// ============================================================================
// TYPES
// ============================================================================

interface FlaggedContent {
  id: string
  content_type: string
  content_id: string
  content_snapshot: Record<string, unknown>
  content_owner_id: string
  content_owner_username: string
  flag_reason: string
  flag_source: 'auto' | 'user' | 'admin'
  reporter_username: string
  auto_detection_score: number
  priority: number
  status: 'pending' | 'reviewing' | 'approved' | 'rejected' | 'escalated'
  created_at: string
}

interface UserModerationHistory {
  id: string
  user_id: string
  action: string
  reason: string
  details: string
  moderator_id: string
  expires_at: string
  is_active: boolean
  created_at: string
}

interface UserModerationSummary {
  strikes: number
  permanent_strikes: number
  last_strike_at: string
  active_warnings: number
  total_flags: number
  pending_appeals: number
  is_suspended: boolean
}

interface Appeal {
  id: string
  user_id: string
  appeal_type: string
  appeal_reason: string
  supporting_evidence: string
  status: 'pending' | 'reviewing' | 'approved' | 'denied' | 'closed'
  reviewer_id: string
  review_notes: string
  created_at: string
}

// ============================================================================
// USER REPORTING
// ============================================================================

/**
 * Report content or user
 */
export function useReportContent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      contentType?: 'product' | 'post' | 'message' | 'profile' | 'auction' | 'review' | 'comment'
      contentId?: string
      reportedUserId?: string
      reason: 'spam' | 'scam' | 'harassment' | 'hate' | 'illegal' | 'fake' | 'other'
      description?: string
      evidenceUrls?: string[]
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('user_reports')
        .insert({
          reporter_id: user.id,
          reported_user_id: params.reportedUserId || null,
          content_type: params.contentType || null,
          content_id: params.contentId || null,
          reason: params.reason,
          description: params.description || null,
          evidence_urls: params.evidenceUrls || null,
        })
        .select()
        .single()

      if (error) throw error

      // If content is provided, also flag it
      if (params.contentType && params.contentId) {
        await supabase.rpc('flag_content', {
          p_content_type: params.contentType,
          p_content_id: params.contentId,
          p_flag_reason: params.reason,
          p_flag_source: 'user',
          p_reporter_id: user.id,
        })
      }

      return data
    },
    onSuccess: () => {
      toast.success('Report submitted. Thank you for helping keep our community safe.')
    },
    onError: (error) => {
      toast.error('Failed to submit report: ' + error.message)
    },
  })
}

/**
 * Get my reports
 */
export function useMyReports() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['my-reports', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('user_reports')
        .select('*')
        .eq('reporter_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data
    },
    enabled: !!user?.id,
  })
}

// ============================================================================
// USER MODERATION STATUS (for the user themselves)
// ============================================================================

/**
 * Get my moderation summary
 */
export function useMyModerationStatus() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['my-moderation-status', user?.id],
    queryFn: async () => {
      if (!user?.id) return null

      const { data, error } = await supabase.rpc('get_user_moderation_summary', {
        p_user_id: user.id,
      })

      if (error) throw error
      return data as UserModerationSummary
    },
    enabled: !!user?.id,
  })
}

/**
 * Get my moderation history
 */
export function useMyModerationHistory() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['my-moderation-history', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('user_moderation_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as UserModerationHistory[]
    },
    enabled: !!user?.id,
  })
}

// ============================================================================
// APPEALS
// ============================================================================

/**
 * Submit an appeal
 */
export function useSubmitAppeal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      appealType: 'content_removal' | 'warning' | 'ban' | 'strike'
      flaggedContentId?: string
      moderationHistoryId?: string
      appealReason: string
      supportingEvidence?: string
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('moderation_appeals')
        .insert({
          user_id: user.id,
          appeal_type: params.appealType,
          flagged_content_id: params.flaggedContentId || null,
          moderation_history_id: params.moderationHistoryId || null,
          appeal_reason: params.appealReason,
          supporting_evidence: params.supportingEvidence || null,
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-appeals'] })
      toast.success('Appeal submitted. We will review it and get back to you.')
    },
    onError: (error) => {
      toast.error('Failed to submit appeal: ' + error.message)
    },
  })
}

/**
 * Get my appeals
 */
export function useMyAppeals() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['my-appeals', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('moderation_appeals')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as Appeal[]
    },
    enabled: !!user?.id,
  })
}

// ============================================================================
// ADMIN MODERATION TOOLS
// ============================================================================

/**
 * Get moderation queue (admin only)
 */
export function useModerationQueue(
  status: 'pending' | 'reviewing' | 'approved' | 'rejected' = 'pending',
  contentType?: string,
  limit = 50
) {
  return useQuery({
    queryKey: ['moderation-queue', status, contentType, limit],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_moderation_queue', {
        p_status: status,
        p_content_type: contentType || null,
        p_limit: limit,
        p_offset: 0,
      })

      if (error) throw error
      return data as FlaggedContent[]
    },
    staleTime: 30000, // 30 seconds
  })
}

/**
 * Get queue counts by status
 */
export function useModerationQueueCounts() {
  return useQuery({
    queryKey: ['moderation-queue-counts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('flagged_content')
        .select('status')

      if (error) throw error

      const counts = {
        pending: 0,
        reviewing: 0,
        approved: 0,
        rejected: 0,
        escalated: 0,
      }

      data.forEach(item => {
        if (counts[item.status as keyof typeof counts] !== undefined) {
          counts[item.status as keyof typeof counts]++
        }
      })

      return counts
    },
    refetchInterval: 60000, // Refresh every minute
  })
}

/**
 * Review flagged content (admin only)
 */
export function useReviewContent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      flagId: string
      action: 'approve' | 'reject'
      actionTaken?: 'none' | 'warning' | 'hide' | 'delete' | 'ban_temp' | 'ban_perm'
      notes?: string
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase.rpc('review_flagged_content', {
        p_flag_id: params.flagId,
        p_reviewer_id: user.id,
        p_action: params.action,
        p_action_taken: params.actionTaken || 'none',
        p_notes: params.notes || null,
      })

      if (error) throw error
      
      const result = data as { success: boolean; error?: string }
      if (!result.success) throw new Error(result.error)
      
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderation-queue'] })
      queryClient.invalidateQueries({ queryKey: ['moderation-queue-counts'] })
      toast.success('Review submitted')
    },
    onError: (error) => {
      toast.error('Review failed: ' + error.message)
    },
  })
}

/**
 * Claim item for review (admin only)
 */
export function useClaimForReview() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (flagId: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('flagged_content')
        .update({
          status: 'reviewing',
          reviewer_id: user.id,
        })
        .eq('id', flagId)
        .eq('status', 'pending')

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderation-queue'] })
      toast.success('Claimed for review')
    },
  })
}

/**
 * Get user moderation summary (admin only)
 */
export function useUserModerationSummary(userId: string | undefined) {
  return useQuery({
    queryKey: ['user-moderation-summary', userId],
    queryFn: async () => {
      if (!userId) return null

      const { data, error } = await supabase.rpc('get_user_moderation_summary', {
        p_user_id: userId,
      })

      if (error) throw error
      return data as UserModerationSummary
    },
    enabled: !!userId,
  })
}

/**
 * Ban user (admin only)
 */
export function useBanUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      userId: string
      reason: string
      permanent?: boolean
      durationDays?: number
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Update user profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ is_suspended: true })
        .eq('id', params.userId)

      if (profileError) throw profileError

      // Calculate expiry
      let expiresAt = null
      if (!params.permanent && params.durationDays) {
        const expiry = new Date()
        expiry.setDate(expiry.getDate() + params.durationDays)
        expiresAt = expiry.toISOString()
      }

      // Add to moderation history
      const { error: historyError } = await supabase
        .from('user_moderation_history')
        .insert({
          user_id: params.userId,
          action: params.permanent ? 'perm_ban' : 'temp_ban',
          reason: params.reason,
          moderator_id: user.id,
          expires_at: expiresAt,
        })

      if (historyError) throw historyError

      // Log action
      await supabase
        .from('moderation_audit_log')
        .insert({
          actor_id: user.id,
          actor_type: 'admin',
          action: params.permanent ? 'perm_ban' : 'temp_ban',
          target_type: 'user',
          target_id: params.userId,
          details: { reason: params.reason, duration_days: params.durationDays },
        })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-moderation-summary'] })
      toast.success('User banned')
    },
    onError: (error) => {
      toast.error('Failed to ban user: ' + error.message)
    },
  })
}

/**
 * Unban user (admin only)
 */
export function useUnbanUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: { userId: string; reason?: string }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Update user profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ is_suspended: false })
        .eq('id', params.userId)

      if (profileError) throw profileError

      // Deactivate ban records
      const { error: historyError } = await supabase
        .from('user_moderation_history')
        .update({ is_active: false })
        .eq('user_id', params.userId)
        .in('action', ['temp_ban', 'perm_ban'])
        .eq('is_active', true)

      if (historyError) throw historyError

      // Log action
      await supabase
        .from('moderation_audit_log')
        .insert({
          actor_id: user.id,
          actor_type: 'admin',
          action: 'unban',
          target_type: 'user',
          target_id: params.userId,
          details: { reason: params.reason },
        })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-moderation-summary'] })
      toast.success('User unbanned')
    },
  })
}

/**
 * Review appeal (admin only)
 */
export function useReviewAppeal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      appealId: string
      action: 'approved' | 'denied'
      notes?: string
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('moderation_appeals')
        .update({
          status: params.action,
          reviewer_id: user.id,
          review_notes: params.notes || null,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', params.appealId)

      if (error) throw error

      // If approved, take corrective action
      if (params.action === 'approved') {
        // Get appeal details
        const { data: appeal } = await supabase
          .from('moderation_appeals')
          .select('*')
          .eq('id', params.appealId)
          .single()

        if (appeal) {
          // Deactivate related moderation action
          if (appeal.moderation_history_id) {
            await supabase
              .from('user_moderation_history')
              .update({ is_active: false })
              .eq('id', appeal.moderation_history_id)
          }

          // Reduce strike count
          await supabase
            .from('user_strikes')
            .update({
              strike_count: supabase.rpc('greatest', { a: 0, b: supabase.raw('strike_count - 1') }),
            })
            .eq('user_id', appeal.user_id)

          // Log
          await supabase
            .from('moderation_audit_log')
            .insert({
              actor_id: user.id,
              actor_type: 'admin',
              action: 'appeal_approved',
              target_type: 'appeal',
              target_id: params.appealId,
              details: { notes: params.notes },
            })
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appeals-queue'] })
      toast.success('Appeal reviewed')
    },
  })
}

/**
 * Get appeals queue (admin only)
 */
export function useAppealsQueue(status: 'pending' | 'reviewing' = 'pending') {
  return useQuery({
    queryKey: ['appeals-queue', status],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('moderation_appeals')
        .select('*, user:profiles!user_id(username, display_name, avatar_url)')
        .eq('status', status)
        .order('created_at', { ascending: true })

      if (error) throw error
      return data
    },
  })
}

/**
 * Get moderation audit log (admin only)
 */
export function useModerationAuditLog(limit = 100) {
  return useQuery({
    queryKey: ['moderation-audit-log', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('moderation_audit_log')
        .select('*, actor:profiles!actor_id(username)')
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error
      return data
    },
  })
}

/**
 * Manage blocked keywords (admin only)
 */
export function useBlockedKeywords() {
  return useQuery({
    queryKey: ['blocked-keywords'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('blocked_keywords')
        .select('*')
        .order('category', { ascending: true })

      if (error) throw error
      return data
    },
  })
}

export function useAddBlockedKeyword() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      keyword: string
      category: string
      severity: 'low' | 'medium' | 'high' | 'critical'
      isRegex?: boolean
    }) => {
      const { error } = await supabase
        .from('blocked_keywords')
        .insert({
          keyword: params.keyword,
          category: params.category,
          severity: params.severity,
          is_regex: params.isRegex || false,
        })

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blocked-keywords'] })
      toast.success('Keyword added')
    },
  })
}

export function useDeleteBlockedKeyword() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (keywordId: string) => {
      const { error } = await supabase
        .from('blocked_keywords')
        .delete()
        .eq('id', keywordId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blocked-keywords'] })
      toast.success('Keyword removed')
    },
  })
}

