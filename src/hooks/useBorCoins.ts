// src/hooks/useBorCoins.ts
// Hook for managing Bor Coins (BC) - the platform's internal currency

import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'

export interface BCBalance {
  balance_cents: number
  balance_bc: number
  balance_usd: number
  lifetime_earned_cents: number
  lifetime_spent_cents: number
}

export interface BCTransaction {
  id: string
  type: string
  amount_cents: number
  balance_before_cents: number
  balance_after_cents: number
  reference_type: string | null
  reference_id: string | null
  description: string | null
  created_at: string
}

interface UseBorCoinsReturn {
  balance: BCBalance | null
  transactions: BCTransaction[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  loadTransactions: (limit?: number, offset?: number) => Promise<void>
  // Formatting helpers
  formatBC: (cents: number) => string
  bcToUSD: (cents: number) => number
  usdToBC: (usd: number) => number
}

// BC conversion rate: 1 BC = $0.01 USD
const BC_TO_USD_RATE = 0.01

export function useBorCoins(): UseBorCoinsReturn {
  const { user } = useAuth()
  const [balance, setBalance] = useState<BCBalance | null>(null)
  const [transactions, setTransactions] = useState<BCTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadBalance = useCallback(async () => {
    if (!user || !isSupabaseConfigured) {
      setBalance(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const { data, error: rpcError } = await supabase.rpc('get_bc_balance')

      if (rpcError) {
        // Table might not exist yet
        console.warn('[useBorCoins] RPC error:', rpcError.message)
        setBalance({
          balance_cents: 0,
          balance_bc: 0,
          balance_usd: 0,
          lifetime_earned_cents: 0,
          lifetime_spent_cents: 0
        })
        return
      }

      if (data?.success) {
        setBalance({
          balance_cents: data.balance_cents || 0,
          balance_bc: data.balance_bc || 0,
          balance_usd: data.balance_usd || 0,
          lifetime_earned_cents: data.lifetime_earned_cents || 0,
          lifetime_spent_cents: data.lifetime_spent_cents || 0
        })
      } else if (data?.error) {
        setError(data.error)
      }
    } catch (err) {
      console.error('[useBorCoins] Error loading balance:', err)
      setError(err instanceof Error ? err.message : 'Failed to load BC balance')
      // Set default balance on error
      setBalance({
        balance_cents: 0,
        balance_bc: 0,
        balance_usd: 0,
        lifetime_earned_cents: 0,
        lifetime_spent_cents: 0
      })
    } finally {
      setLoading(false)
    }
  }, [user])

  const loadTransactions = useCallback(async (limit = 50, offset = 0) => {
    if (!user || !isSupabaseConfigured) return

    try {
      const { data, error: rpcError } = await supabase.rpc('get_bc_transactions', {
        p_limit: limit,
        p_offset: offset
      })

      if (rpcError) {
        console.warn('[useBorCoins] Failed to load transactions:', rpcError.message)
        return
      }

      if (data?.success && data.transactions) {
        setTransactions(data.transactions)
      }
    } catch (err) {
      console.error('[useBorCoins] Error loading transactions:', err)
    }
  }, [user])

  const refresh = useCallback(async () => {
    await loadBalance()
    await loadTransactions()
  }, [loadBalance, loadTransactions])

  // Format BC amount for display
  const formatBC = useCallback((cents: number): string => {
    return `${cents.toLocaleString()} BC`
  }, [])

  // Convert BC (cents) to USD
  const bcToUSD = useCallback((cents: number): number => {
    return cents * BC_TO_USD_RATE
  }, [])

  // Convert USD to BC (cents)
  const usdToBC = useCallback((usd: number): number => {
    return Math.round(usd / BC_TO_USD_RATE)
  }, [])

  // Load balance on mount and when user changes
  useEffect(() => {
    loadBalance()
  }, [loadBalance])

  return {
    balance,
    transactions,
    loading,
    error,
    refresh,
    loadTransactions,
    formatBC,
    bcToUSD,
    usdToBC
  }
}

// Utility functions for use outside of React components
export const bcUtils = {
  formatBC: (cents: number): string => `${cents.toLocaleString()} BC`,
  bcToUSD: (cents: number): number => cents * BC_TO_USD_RATE,
  usdToBC: (usd: number): number => Math.round(usd / BC_TO_USD_RATE),
  formatBCasUSD: (cents: number): string => `$${(cents * BC_TO_USD_RATE).toFixed(2)}`
}
