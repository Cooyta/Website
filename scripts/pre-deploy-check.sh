#!/bin/bash
# ============================================
# Pre-Deployment Safety Check Script
# ============================================
# Run this before deploying to production
# Usage: ./scripts/pre-deploy-check.sh
# ============================================

set -e

echo "🔍 Bor Platform - Pre-Deployment Safety Check"
echo "============================================"
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ERRORS=0
WARNINGS=0

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to print status
print_status() {
    if [ "$1" = "pass" ]; then
        echo -e "${GREEN}✓${NC} $2"
    elif [ "$1" = "fail" ]; then
        echo -e "${RED}✗${NC} $2"
        ERRORS=$((ERRORS + 1))
    elif [ "$1" = "warn" ]; then
        echo -e "${YELLOW}⚠${NC} $2"
        WARNINGS=$((WARNINGS + 1))
    fi
}

# ============================================
# Step 1: Check Node.js
# ============================================
echo "📦 Checking Node.js..."
if command_exists node; then
    NODE_VERSION=$(node --version)
    print_status "pass" "Node.js installed: $NODE_VERSION"
else
    print_status "fail" "Node.js not found"
fi

# ============================================
# Step 2: Check npm
# ============================================
echo ""
echo "📦 Checking npm..."
if command_exists npm; then
    NPM_VERSION=$(npm --version)
    print_status "pass" "npm installed: $NPM_VERSION"
else
    print_status "fail" "npm not found"
fi

# ============================================
# Step 3: Check dependencies installed
# ============================================
echo ""
echo "📦 Checking dependencies..."
if [ -d "node_modules" ]; then
    print_status "pass" "node_modules exists"
else
    print_status "fail" "node_modules not found - run 'npm install'"
fi

# ============================================
# Step 4: Check for uncommitted changes
# ============================================
echo ""
echo "📝 Checking git status..."
if command_exists git; then
    if [ -d ".git" ]; then
        UNCOMMITTED=$(git status --porcelain 2>/dev/null | wc -l)
        if [ "$UNCOMMITTED" -gt 0 ]; then
            print_status "warn" "You have $UNCOMMITTED uncommitted changes"
        else
            print_status "pass" "Working directory clean"
        fi
    else
        print_status "warn" "Not a git repository"
    fi
else
    print_status "warn" "git not available"
fi

# ============================================
# Step 5: Run linter
# ============================================
echo ""
echo "🔍 Running linter..."
if npm run lint > /dev/null 2>&1; then
    print_status "pass" "Linter passed"
else
    print_status "fail" "Linter failed - fix errors before deploying"
fi

# ============================================
# Step 6: Run tests
# ============================================
echo ""
echo "🧪 Running tests..."
if npm run test > /dev/null 2>&1; then
    print_status "pass" "Tests passed"
else
    print_status "fail" "Tests failed - fix before deploying"
fi

# ============================================
# Step 7: Try building
# ============================================
echo ""
echo "🏗️  Running build..."
if npm run build > /dev/null 2>&1; then
    print_status "pass" "Build successful"
    
    # Check build output
    if [ -f "dist/index.html" ]; then
        print_status "pass" "dist/index.html exists"
    else
        print_status "fail" "dist/index.html not found after build"
    fi
else
    print_status "fail" "Build failed - check errors above"
fi

# ============================================
# Step 8: Check environment variables
# ============================================
echo ""
echo "🔐 Checking environment variables..."

# Check for .env.example
if [ -f ".env.example" ]; then
    print_status "pass" ".env.example exists"
else
    print_status "warn" ".env.example not found"
fi

# Warn if .env files with secrets might be committed
if [ -f ".env" ]; then
    # Check if .env is in .gitignore
    if grep -q "^\.env$" .gitignore 2>/dev/null; then
        print_status "pass" ".env is in .gitignore"
    else
        print_status "fail" ".env exists but NOT in .gitignore - secrets may be exposed!"
    fi
fi

# ============================================
# Step 9: Check vercel.json
# ============================================
echo ""
echo "⚙️  Checking Vercel configuration..."
if [ -f "vercel.json" ]; then
    print_status "pass" "vercel.json exists"
    
    # Check for required fields
    if grep -q '"outputDirectory"' vercel.json; then
        print_status "pass" "outputDirectory configured"
    else
        print_status "warn" "outputDirectory not set in vercel.json"
    fi
    
    if grep -q '"buildCommand"' vercel.json; then
        print_status "pass" "buildCommand configured"
    else
        print_status "warn" "buildCommand not set in vercel.json"
    fi
else
    print_status "warn" "vercel.json not found - using Vercel defaults"
fi

# ============================================
# Summary
# ============================================
echo ""
echo "============================================"
if [ $ERRORS -gt 0 ]; then
    echo -e "${RED}❌ FAILED: $ERRORS error(s), $WARNINGS warning(s)${NC}"
    echo "Fix the errors above before deploying."
    exit 1
elif [ $WARNINGS -gt 0 ]; then
    echo -e "${YELLOW}⚠️  PASSED WITH WARNINGS: $WARNINGS warning(s)${NC}"
    echo "Consider addressing warnings before deploying."
    exit 0
else
    echo -e "${GREEN}✅ ALL CHECKS PASSED${NC}"
    echo "Safe to deploy!"
    exit 0
fi
