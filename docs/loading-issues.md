# Loading Issues - Root Causes & Solutions

This document explains why components can get stuck loading and how to prevent it.

---

## 🔍 Identified Root Causes

### 1. Missing Error Handling in useEffect

**Problem:**
```tsx
useEffect(() => {
  setLoading(true)
  fetchData() // If this throws, loading stays true forever
}, [])
```

**Fix:**
```tsx
useEffect(() => {
  let mounted = true
  
  const fetch = async () => {
    try {
      setLoading(true)
      const data = await fetchData()
      if (mounted) setData(data)
    } catch (err) {
      if (mounted) setError(err.message)
    } finally {
      if (mounted) setLoading(false)
    }
  }
  
  fetch()
  return () => { mounted = false }
}, [])
```

### 2. No Timeout on Fetch Operations

**Problem:**
Network requests can hang indefinitely. If the server doesn't respond, the UI stays loading.

**Fix:**
- Use `AbortController` with timeout
- Set maximum wait time (15 seconds is reasonable)
- Show retry button after timeout

### 3. Conditional Rendering Before Data Ready

**Problem:**
```tsx
// This crashes if profile is null
return <div>{profile.name}</div>
```

**Fix:**
```tsx
if (loading) return <Skeleton />
if (error) return <ErrorMessage />
if (!profile) return <EmptyState />
return <div>{profile.name}</div>
```

### 4. Dependency Loops in useCallback/useEffect

**Problem:**
```tsx
const fetch = useCallback(async () => {
  const data = await getData()
  setItems(data) // items changes, triggering useEffect
}, [items]) // BUG: items in deps causes infinite loop

useEffect(() => {
  fetch()
}, [fetch])
```

**Fix:**
- Remove state from dependency array if it's set inside the callback
- Use refs for values that shouldn't trigger re-renders

### 5. Waiting for Auth Before Fetching

**Problem:**
```tsx
useEffect(() => {
  if (!user) return // Never fetches if auth is slow
  fetchData()
}, [user])
```

**Fix:**
- Wait for `authLoading` to be false, not just `user` to exist
- Show loading state while auth resolves
- Have a timeout on auth resolution

### 6. Silent Failures in Supabase Queries

**Problem:**
```tsx
const { data } = await supabase.from('posts').select('*')
// If this fails, data is null but no error shown
```

**Fix:**
```tsx
const { data, error } = await supabase.from('posts').select('*')
if (error) {
  console.error('Query failed:', error)
  setError(error.message)
  return
}
```

---

## ✅ The Safe Pattern: useSafeQuery

We created `src/hooks/useSafeQuery.ts` that prevents all these issues:

```tsx
import { useSafeQuery } from '@/hooks/useSafeQuery'

const MyComponent = () => {
  const { data, loading, error, refetch, timedOut } = useSafeQuery({
    queryFn: async () => {
      const { data, error } = await supabase.from('posts').select('*')
      if (error) throw new Error(error.message)
      return data
    },
    timeoutMs: 10000,    // Max 10 seconds
    retryCount: 2,        // Retry twice before giving up
    enabled: !!user,      // Only run when user exists
    deps: [user?.id],     // Re-run when user changes
  })

  if (loading) return <Skeleton />
  if (error) return <ErrorMessage message={error} onRetry={refetch} />
  if (timedOut) return <TimeoutMessage onRetry={refetch} />
  
  return <DataDisplay data={data} />
}
```

### Features of useSafeQuery:

| Feature | Description |
|---------|-------------|
| **Timeout** | Automatically fails after specified time |
| **Retry** | Retries with exponential backoff |
| **Cancel on Unmount** | Uses AbortController to prevent memory leaks |
| **Loading State** | Properly managed, never stuck |
| **Error Handling** | Catches all errors, provides message |
| **Refetch** | Manual retry capability |
| **Dependencies** | Re-runs when deps change |

---

## 📋 Checklist for New Components

Before submitting any component that fetches data:

- [ ] Loading state has a timeout (max 15 seconds)
- [ ] Error state is displayed with retry option
- [ ] `finally` block sets `loading = false`
- [ ] useEffect cleanup function exists
- [ ] No infinite loops in dependency arrays
- [ ] Null/undefined data is handled gracefully
- [ ] Auth loading is checked before user-dependent queries

---

## 🛠️ Components Already Fixed

| Component | Issue | Fix Applied |
|-----------|-------|-------------|
| `Home.tsx` | Posts could load forever | Added LoadingWithTimeout |
| `Feed.tsx` | No timeout on post fetch | Added 15s timeout |
| `RightSidebar.tsx` | Activity could fail silently | Added error state + retry |
| `usePosts.ts` | Missing error handling | Added try/catch + isMounted |
| `usePlatformStats.ts` | No timeout | Uses Promise.allSettled |
| `AuthContext.tsx` | Could hang on getSession | 10s timeout |
| `UserContext.tsx` | Profile load could loop | 15s max wait + retry limit |

---

## 🚨 Red Flags to Watch For

When reviewing code, these patterns indicate potential loading issues:

```tsx
// 🚩 No error handling
useEffect(() => {
  fetchData()
}, [])

// 🚩 No loading timeout
const [loading, setLoading] = useState(true)
// ...never set to false on timeout

// 🚩 Missing isMounted check
useEffect(() => {
  fetch().then(data => setData(data)) // May update unmounted component
}, [])

// 🚩 Dependency on state that's set in the callback
const fetch = useCallback(() => {
  setItems([...items, newItem])
}, [items]) // Will cause infinite loop

// 🚩 Conditional early return without loading check
if (!user) return null // User might just be loading
```

---

## 🔧 Quick Fixes

### Add Timeout to Any Loading State

```tsx
useEffect(() => {
  if (!loading) return
  
  const timeout = setTimeout(() => {
    setLoading(false)
    setError('Request timed out')
  }, 15000)
  
  return () => clearTimeout(timeout)
}, [loading])
```

### Add Error Boundary

```tsx
<ErrorBoundary fallback={<ErrorFallback />}>
  <MyComponent />
</ErrorBoundary>
```

### Use LoadingWithTimeout Component

```tsx
<LoadingWithTimeout
  loading={loading}
  error={error}
  timeoutMs={10000}
  onRetry={refetch}
  loadingMessage="Loading data..."
>
  <DataDisplay data={data} />
</LoadingWithTimeout>
```

---

## 📝 Testing Loading States

When testing, verify:

1. **Initial load** - Shows loading skeleton
2. **Success** - Shows data, loading disappears
3. **Error** - Shows error message with retry
4. **Timeout** - Shows timeout message after delay
5. **Unmount during load** - No console errors
6. **Refetch** - Works correctly after error

```tsx
// In smoke tests
it('should not stay loading forever', async () => {
  render(<MyComponent />)
  
  // Should not be loading after 20 seconds
  await waitFor(() => {
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  }, { timeout: 20000 })
})
```
