#!/bin/bash
# =============================================================================
# BOR PLATFORM - DEVELOPMENT CHECKLIST SCRIPT
# =============================================================================
# This script lists commands to verify the project is in working state.
# Run these commands in your terminal to ensure everything works.
#
# Usage (Unix/Mac): chmod +x scripts/dev-checklist.sh && ./scripts/dev-checklist.sh
# Usage (Windows): Run commands manually in PowerShell/Git Bash
# =============================================================================

echo "============================================"
echo "BOR PLATFORM - DEV CHECKLIST"
echo "============================================"
echo ""

# -----------------------------------------------------------------------------
# STEP 1: INSTALL DEPENDENCIES
# -----------------------------------------------------------------------------
# This downloads all required packages from npm
echo "1. INSTALL DEPENDENCIES"
echo "   Run: npm install"
echo ""

# -----------------------------------------------------------------------------
# STEP 2: CHECK ENVIRONMENT VARIABLES
# -----------------------------------------------------------------------------
# Make sure .env.local exists with required variables
echo "2. CHECK ENVIRONMENT"
echo "   Verify these files exist:"
echo "   - .env.local (copy from .env.example)"
echo "   Required variables:"
echo "   - VITE_SUPABASE_URL"
echo "   - VITE_SUPABASE_ANON_KEY"
echo ""

# -----------------------------------------------------------------------------
# STEP 3: RUN LINTER
# -----------------------------------------------------------------------------
# ESLint checks code style and catches common errors
echo "3. RUN LINTER"
echo "   Run: npm run lint"
echo "   Expected: No errors (warnings OK)"
echo ""

# -----------------------------------------------------------------------------
# STEP 4: RUN TYPE CHECK
# -----------------------------------------------------------------------------
# TypeScript checks for type errors
echo "4. RUN TYPE CHECK"
echo "   Run: npx tsc --noEmit"
echo "   Expected: No errors"
echo ""

# -----------------------------------------------------------------------------
# STEP 5: RUN UNIT TESTS
# -----------------------------------------------------------------------------
# Vitest runs component and utility tests
echo "5. RUN UNIT TESTS"
echo "   Run: npm run test"
echo "   Expected: All tests pass"
echo ""

# -----------------------------------------------------------------------------
# STEP 6: BUILD FOR PRODUCTION
# -----------------------------------------------------------------------------
# Vite compiles the app for deployment
echo "6. BUILD FOR PRODUCTION"
echo "   Run: npm run build"
echo "   Expected: Successful build in dist/ folder"
echo ""

# -----------------------------------------------------------------------------
# STEP 7: START DEV SERVER
# -----------------------------------------------------------------------------
# Run the development server locally
echo "7. START DEV SERVER"
echo "   Run: npm run dev"
echo "   Expected: Server starts at http://localhost:8081"
echo ""

# -----------------------------------------------------------------------------
# STEP 8: MANUAL SMOKE TEST
# -----------------------------------------------------------------------------
# Quick manual checks to verify core functionality
echo "8. MANUAL SMOKE TEST"
echo "   Check these flows:"
echo "   [ ] Home page loads (should redirect to /login if not logged in)"
echo "   [ ] Login form appears"
echo "   [ ] Can create account / sign in"
echo "   [ ] Onboarding wizard shows for new users"
echo "   [ ] After onboarding, home page shows feed"
echo "   [ ] Left sidebar navigation works"
echo "   [ ] Currency switcher works"
echo "   [ ] Language switcher works"
echo ""

# -----------------------------------------------------------------------------
# STEP 9: DATABASE MIGRATIONS (if using local Supabase)
# -----------------------------------------------------------------------------
echo "9. DATABASE MIGRATIONS (optional - for local Supabase)"
echo "   Run: npx supabase db push"
echo "   This applies all migrations to local database"
echo ""

# -----------------------------------------------------------------------------
# STEP 10: SEED TEST DATA (optional)
# -----------------------------------------------------------------------------
echo "10. SEED TEST DATA (optional)"
echo "    Run: npm run seed"
echo "    This populates the database with sample data"
echo ""

echo "============================================"
echo "CHECKLIST COMPLETE"
echo "============================================"
echo ""
echo "Quick command to run all automated checks:"
echo "  npm install && npm run lint && npm run test && npm run build"
echo ""
