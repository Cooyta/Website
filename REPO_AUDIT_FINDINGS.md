# Repository Audit Findings (March 29, 2026)

This audit is based on static code review plus repository checks (`npm run lint`, `npx vitest run`, and `npm run build`).

## Critical

1. **Edge auth function has runtime-breaking variable bug**  
   In `supabase/functions/auth-with-rate-limit/index.ts`, the function creates `supabaseClient` but later calls `supabase.auth...` for `signin`, `signup`, and `otp`. `supabase` is undefined in this file, so auth actions will throw at runtime. It also returns a placeholder success path for `verify-2fa`, so 2FA verification is not actually implemented in this endpoint.

2. **Backend API endpoints have no authentication/authorization checks**  
   `backend/index.js` exposes profiles, notifications, products, stats, and search with no auth middleware or per-user authorization checks. Example: `/api/notifications/:userId` returns data for any supplied user ID.

3. **Production-like secrets are stored in Kubernetes ConfigMaps**  
   `k8s/environments/prod/configmap.yaml` stores `STRIPE_SECRET_KEY`, `JWT_SECRET`, and SMTP credentials in a ConfigMap rather than Secret resources. This is a high-risk pattern even if placeholders are currently used.

## High

4. **Auth flow uses hardcoded Google redirect URL**  
   `src/contexts/AuthContext.tsx` hardcodes `redirectTo: 'https://cooyta.vercel.app/auth/v1/callback'`, which can break non-production environments and can cause auth callback mismatch.

5. **Login UX/auth logic mutates username into fake email domain**  
   `src/pages/Auth.tsx` converts non-email login input to `${identifier}@test.com`, which is not a valid production username-auth strategy and will cause confusing login failures.

6. **API key hashing is explicitly weak**  
   `src/lib/apiKeys.ts` uses a custom non-cryptographic hash and even comments that it is only for demo use. This is not suitable for secure API key storage/verification in production.

7. **CORS is overly permissive in auth edge function**  
   `supabase/functions/auth-with-rate-limit/index.ts` sets `Access-Control-Allow-Origin: *`, which is too broad for auth endpoints and should be restricted to allowed origins.

## Medium

8. **Test suite has multiple failing smoke tests (9 failures) and hangs without timeout guard**  
   `tests/smoke.test.ts` fails 9 tests in current run and required a command-level timeout (`timeout 120s npx vitest run`) because the process did not terminate cleanly on its own.

9. **Smoke tests are brittle/partially stale**  
   `tests/smoke.test.ts` expects `useLoadingWithTimeout` to be exported from `src/components/LoadingWithTimeout`, but that file exports `LoadingWithTimeout` and no hook. This mismatch indicates test drift.

10. **Build has very large JavaScript chunks**  
    `npm run build` reports bundles near ~1 MB minified (`dist/assets/index-2Y7gV449.js` at ~990 kB), indicating performance risk for first-load time and mobile UX.

11. **Supabase client fallback can hide misconfiguration in production**  
    `src/integrations/supabase/client.ts` falls back to placeholder URL/key instead of hard-failing startup. This can mask deploy config issues until runtime behavior fails in less obvious ways.

## Low / Maintainability

12. **Mixed style conventions and inconsistent formatting**  
    Repository contains both single-quote/no-semicolon and double-quote/semicolon styles in core app files (`src/App.tsx`, `src/main.tsx`, `src/contexts/AuthContext.tsx`), increasing maintenance overhead.

13. **Backup artifact committed in source tree**  
    `supabase/functions/auth-with-rate-limit/index.ts.bak_20251117` is checked into the repo; this is usually accidental and can cause confusion about source of truth.

---

## Commands run

- `npm run lint` ✅ (no lint errors)
- `timeout 120s npx vitest run` ❌ (9 smoke test failures, process timed out)
- `npm run build` ✅ (build succeeds, but warns about oversized chunks)
