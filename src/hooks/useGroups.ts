// src/hooks/useGroups.ts
// Hook for fetching and managing community groups

import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'

export interface Group {
  id: string
  name: string
  description: string | null
  image_url: string | null
  member_count: number
  is_private: boolean
  created_at: string
  created_by: string
  is_member?: boolean
}

interface UseGroupsReturn {
  groups: Group[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  joinGroup: (groupId: string) => Promise<boolean>
  leaveGroup: (groupId: string) => Promise<boolean>
}

export const useGroups = (): UseGroupsReturn => {
  const { user } = useAuth()
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchGroups = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (!isSupabaseConfigured) {
      setLoading(false)
      setError('Backend not configured')
      return
    }

    try {
      // Try to fetch from groups table
      const { data, error: fetchError } = await supabase
        .from('groups')
        .select('*')
        .order('member_count', { ascending: false })
        .limit(50)

      if (fetchError) {
        // Table might not exist yet - return empty
        console.warn('[useGroups] Groups table not available:', fetchError.message)
        setGroups([])
        return
      }

      // If user is logged in, check membership
      if (user && data) {
        const { data: memberships } = await supabase
          .from('group_members')
          .select('group_id')
          .eq('user_id', user.id)

        const memberGroupIds = new Set(memberships?.map(m => m.group_id) || [])
        
        setGroups(data.map(group => ({
          ...group,
          is_member: memberGroupIds.has(group.id)
        })))
      } else {
        setGroups(data || [])
      }
    } catch (err) {
      console.error('[useGroups] Error:', err)
      setError('Failed to load groups')
      setGroups([])
    } finally {
      setLoading(false)
    }
  }, [user])

  const joinGroup = async (groupId: string): Promise<boolean> => {
    if (!user || !isSupabaseConfigured) return false

    try {
      const { error } = await supabase
        .from('group_members')
        .insert({ group_id: groupId, user_id: user.id })

      if (error) throw error

      // Update local state
      setGroups(prev => prev.map(g => 
        g.id === groupId ? { ...g, is_member: true, member_count: g.member_count + 1 } : g
      ))

      return true
    } catch (err) {
      console.error('[useGroups] Join failed:', err)
      return false
    }
  }

  const leaveGroup = async (groupId: string): Promise<boolean> => {
    if (!user || !isSupabaseConfigured) return false

    try {
      const { error } = await supabase
        .from('group_members')
        .delete()
        .eq('group_id', groupId)
        .eq('user_id', user.id)

      if (error) throw error

      // Update local state
      setGroups(prev => prev.map(g => 
        g.id === groupId ? { ...g, is_member: false, member_count: Math.max(0, g.member_count - 1) } : g
      ))

      return true
    } catch (err) {
      console.error('[useGroups] Leave failed:', err)
      return false
    }
  }

  useEffect(() => {
    fetchGroups()
  }, [fetchGroups])

  return {
    groups,
    loading,
    error,
    refresh: fetchGroups,
    joinGroup,
    leaveGroup
  }
}