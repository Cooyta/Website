# Mock Data Removal Plan

## Status: IN PROGRESS

### ✅ Fixed
1. `src/integrations/supabase/client.ts` - USE_MOCK now environment-based
2. `src/components/AIRecommendations.tsx` - Now uses real database queries
3. `src/pages/ProductDetail.tsx` - Removed mock fallback, uses database only
4. `src/pages/Profile.tsx` - Purchases and wishlist now fetch from database

### 🔄 In Progress
5. `src/pages/Profile.tsx` - Still needs final touches

### ⚠️ Needs Fixing
6. `src/lib/utils.ts` - Uses expandedMockData
7. `src/pages/Admin.tsx` - Uses expandedMockData
8. `src/components/UserHoverCard.tsx` - Uses expandedSellers
9. `src/components/Trending.tsx` - Uses expandedMockData
10. `src/components/SidebarFilters.tsx` - Uses mockProducts
11. `src/components/FeaturedBar.tsx` - Uses mockProducts
12. `src/components/FeedActivity.tsx` - Uses expandedSellers
13. `src/components/ProductCard.tsx` - Uses expandedSellers
14. `src/components/RightSidebar.tsx` - Uses mockFeedData
15. `src/pages/Discounts.tsx` - Uses mockProducts
16. `src/components/LeftSidebar.tsx` - Uses categoryTree from mockData (may be OK if it's just structure)
17. `src/data/mockPosts.ts` - Uses expandedSellers

## Strategy
- Replace all mock data imports with Supabase queries
- Use React Query for data fetching where appropriate
- Add loading states
- Add error handling
- Keep mock data files for development/testing only (not imported in production code)

