// tests/smoke.test.ts
// Basic smoke tests to verify the app can load and render
// Run with: npm run test

import { describe, it, expect } from 'vitest'

describe('Smoke Tests', () => {
  describe('App Entry Point', () => {
    it('should export router from App.tsx', async () => {
      // This verifies the main entry point can be imported without errors
      const { router } = await import('../src/App')
      expect(router).toBeDefined()
      expect(router.routes).toBeDefined()
      expect(router.routes.length).toBeGreaterThan(0)
    })

    it('should have home route defined', async () => {
      const { router } = await import('../src/App')
      const homeRoute = router.routes.find(r => r.path === '/')
      expect(homeRoute).toBeDefined()
    })

    it('should have auth routes defined', async () => {
      const { router } = await import('../src/App')
      const loginRoute = router.routes.find(r => r.path === '/login')
      const authRoute = router.routes.find(r => r.path === '/auth')
      expect(loginRoute).toBeDefined()
      expect(authRoute).toBeDefined()
    })

    it('should have onboarding route defined', async () => {
      const { router } = await import('../src/App')
      const onboardingRoute = router.routes.find(r => r.path === '/onboarding')
      expect(onboardingRoute).toBeDefined()
    })
  })

  describe('Core Contexts', () => {
    it('should export AuthProvider from AuthContext', async () => {
      const { AuthProvider } = await import('../src/contexts/AuthContext')
      expect(AuthProvider).toBeDefined()
      expect(typeof AuthProvider).toBe('function')
    })

    it('should export UserProvider from UserContext', async () => {
      const { UserProvider } = await import('../src/contexts/UserContext')
      expect(UserProvider).toBeDefined()
      expect(typeof UserProvider).toBe('function')
    })

    it('should export CurrencyProvider from CurrencyContext', async () => {
      const { CurrencyProvider } = await import('../src/contexts/CurrencyContext')
      expect(CurrencyProvider).toBeDefined()
      expect(typeof CurrencyProvider).toBe('function')
    })
  })

  describe('Core Hooks', () => {
    it('should export useBorCoins hook', async () => {
      const { useBorCoins } = await import('../src/hooks/useBorCoins')
      expect(useBorCoins).toBeDefined()
      expect(typeof useBorCoins).toBe('function')
    })
  })

  describe('Core Components', () => {
    it('should export Layout component', async () => {
      const { Layout } = await import('../src/components/Layout')
      expect(Layout).toBeDefined()
      expect(typeof Layout).toBe('function')
    })

    it('should export ProtectedRoute component', async () => {
      const { ProtectedRoute } = await import('../src/components/ProtectedRoute')
      expect(ProtectedRoute).toBeDefined()
      expect(typeof ProtectedRoute).toBe('function')
    })

    it('should export LoadingSpinner component', async () => {
      const { LoadingSpinner } = await import('../src/components/LoadingSpinner')
      expect(LoadingSpinner).toBeDefined()
      expect(typeof LoadingSpinner).toBe('function')
    })

    it('should export ErrorBoundary component', async () => {
      const { ErrorBoundary } = await import('../src/components/ErrorBoundary')
      expect(ErrorBoundary).toBeDefined()
    })
  })

  describe('Supabase Client', () => {
    it('should export supabase client', async () => {
      const { supabase } = await import('../src/integrations/supabase/client')
      expect(supabase).toBeDefined()
      expect(supabase.auth).toBeDefined()
    })

    it('should export isSupabaseConfigured flag', async () => {
      const { isSupabaseConfigured } = await import('../src/integrations/supabase/client')
      expect(typeof isSupabaseConfigured).toBe('boolean')
    })
  })

  describe('Utility Functions', () => {
    it('should export cn utility', async () => {
      const { cn } = await import('../src/lib/utils')
      expect(cn).toBeDefined()
      expect(typeof cn).toBe('function')
      
      // Test basic functionality
      expect(cn('a', 'b')).toBe('a b')
      const isFalse = false
      expect(cn('a', isFalse && 'b', 'c')).toBe('a c')
    })
  })

  describe('Safe Query Hook', () => {
    it('should export useSafeQuery hook', async () => {
      const { useSafeQuery } = await import('../src/hooks/useSafeQuery')
      expect(useSafeQuery).toBeDefined()
      expect(typeof useSafeQuery).toBe('function')
    })

    it('should export useSafePaginatedQuery hook', async () => {
      const { useSafePaginatedQuery } = await import('../src/hooks/useSafeQuery')
      expect(useSafePaginatedQuery).toBeDefined()
      expect(typeof useSafePaginatedQuery).toBe('function')
    })
  })

  describe('Loading Components', () => {
    it('should export LoadingWithTimeout component', async () => {
      const { LoadingWithTimeout } = await import('../src/components/LoadingWithTimeout')
      expect(LoadingWithTimeout).toBeDefined()
      expect(typeof LoadingWithTimeout).toBe('function')
    })

    it('should export useLoadingWithTimeout hook', async () => {
      const { useLoadingWithTimeout } = await import('../src/components/LoadingWithTimeout')
      expect(useLoadingWithTimeout).toBeDefined()
      expect(typeof useLoadingWithTimeout).toBe('function')
    })
  })
})
