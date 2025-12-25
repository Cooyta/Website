# Developer Onboarding Guide

## Quick Start

### Prerequisites
- Node.js 18+ (20.x recommended)
- npm 9+ or pnpm
- Git
- VS Code (recommended) with extensions:
  - ESLint
  - Prettier
  - Tailwind CSS IntelliSense
  - TypeScript + JavaScript

### Environment Setup

1. Clone the repository:
```bash
git clone <repo-url>
cd Website
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Copy example env file
cp .env.example .env.local

# Required variables:
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. Start the development server:
```bash
npm run dev
```

5. Access the app at `http://localhost:5173`

---

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── ui/          # shadcn/ui primitives
│   └── ...          # Feature components
├── contexts/        # React contexts (Auth, User, Cart, etc.)
├── hooks/           # Custom React hooks
├── integrations/    # External service integrations
│   └── supabase/    # Supabase client and types
├── lib/             # Utility functions
├── pages/           # Route components
│   ├── admin/       # Admin panel pages
│   └── seller/      # Seller dashboard pages
├── styles/          # Global styles
├── types/           # TypeScript type definitions
└── App.tsx          # Router configuration

supabase/
├── functions/       # Edge Functions (Deno)
├── migrations/      # Database migrations
└── types.ts         # Generated database types

public/              # Static assets
scripts/             # Build and utility scripts
```

---

## Development Workflow

### Git Branching Strategy
- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - New features (e.g., `feature/shipping-profiles`)
- `fix/*` - Bug fixes
- `hotfix/*` - Urgent production fixes

### Commit Style
Use conventional commits:
```
feat: add shipping profile management
fix: resolve cart calculation error
docs: update API documentation
refactor: simplify checkout flow
test: add unit tests for useCart hook
```

### Code Review Expectations
- All PRs require at least one approval
- Tests must pass
- No linting errors
- Update documentation if needed

---

## Running Tests

### Unit Tests (Vitest)
```bash
# Run all tests
npm run test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### E2E Tests (Playwright)
```bash
# Run E2E tests
npm run test:e2e

# Interactive mode
npm run test:e2e:ui
```

### Single Test File
```bash
npx vitest run src/components/LoadingSpinner.test.tsx
```

---

## Common Tasks

### Adding a New Page
1. Create component in `src/pages/`
2. Add route in `src/App.tsx`
3. Add to navigation if needed

### Adding a New API Hook
1. Create hook in `src/hooks/`
2. Use `@tanstack/react-query` for data fetching
3. Handle loading, error, and success states

### Creating Database Migrations
```bash
# Generate new migration
npx supabase migration new my_migration_name

# Apply migrations locally
npx supabase db push

# Generate updated types
npx supabase gen types typescript --local > src/supabase/types.ts
```

---

## Troubleshooting

### "Loading is taking longer than expected"

**Symptoms:**
- Spinner appears indefinitely
- Message: "Loading is taking longer than expected. There might be a connection issue."

**Common Causes:**
1. **Missing environment variables** - Check `.env.local` has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
2. **Supabase connection issues** - Check Supabase dashboard for service status
3. **Auth token expired** - Clear localStorage and refresh
4. **Network issues** - Check browser DevTools Network tab

**Debugging Steps:**
```javascript
// In browser console:
localStorage.clear()
location.reload()

// Check Supabase connection:
import { checkSupabaseConnection } from '@/integrations/supabase/client'
const status = await checkSupabaseConnection()
console.log(status)
```

### Build Errors

**TypeScript errors:**
```bash
# Check for type errors
npx tsc --noEmit
```

**Lint errors:**
```bash
npm run lint
```

### Database Errors

**RLS Policy errors:**
- Check if user is authenticated
- Verify RLS policies in Supabase dashboard
- Check browser console for specific error messages

---

## Security Guidelines

### What NEVER to Log
- Passwords or password hashes
- API keys or secrets
- Full credit card numbers
- Personal identification numbers
- Session tokens (partial OK for debugging)

### Secrets Handling
- Never commit secrets to git
- Use environment variables
- Use Supabase Vault for sensitive data
- Rotate keys if exposed

### Permissions Mental Model
```
User -> Profile -> Role -> Permissions
                      |
                      +-> Seller permissions
                      +-> Admin permissions
                      +-> Moderator permissions
```

RLS policies enforce data access at database level.

---

## Performance Tips

### Avoid Common Mistakes
1. **N+1 queries** - Use `.select('*, related(*)')` for joins
2. **Missing indexes** - Check query performance in Supabase
3. **Large bundle** - Use lazy loading for pages
4. **Unnecessary rerenders** - Use `useMemo`, `useCallback`

### Monitoring
- Check Vercel Analytics in production
- Use React DevTools Profiler
- Monitor Supabase query performance

---

## Deployment

### Staging
1. Push to `develop` branch
2. Vercel auto-deploys preview
3. Test at preview URL

### Production
1. Merge `develop` to `main`
2. Vercel auto-deploys production
3. Monitor for errors in Sentry

### Migrations Safety Checklist
- [ ] Test migration locally first
- [ ] Backup production data
- [ ] Run during low-traffic period
- [ ] Have rollback plan ready
- [ ] Monitor after deployment

---

## Getting Help

- Check existing documentation
- Search GitHub issues
- Ask in team Slack/Discord
- Review similar implementations in codebase
