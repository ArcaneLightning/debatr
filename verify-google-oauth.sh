#!/bin/bash

# Google OAuth Setup Verification Script
# This script checks if your Google OAuth integration is properly configured

echo "🔍 Verifying Google OAuth Setup..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check counters
PASSED=0
FAILED=0

# Function to print check results
check_pass() {
    echo -e "${GREEN}✓${NC} $1"
    ((PASSED++))
}

check_fail() {
    echo -e "${RED}✗${NC} $1"
    ((FAILED++))
}

check_warn() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# 1. Check if .env.local exists
echo "1. Checking environment configuration..."
if [ -f ".env.local" ]; then
    check_pass ".env.local file exists"
    
    # Check for required variables
    if grep -q "NEXT_PUBLIC_SUPABASE_URL" .env.local && ! grep -q "your-project-ref" .env.local; then
        check_pass "NEXT_PUBLIC_SUPABASE_URL is configured"
    else
        check_fail "NEXT_PUBLIC_SUPABASE_URL is not properly configured"
    fi
    
    if grep -q "NEXT_PUBLIC_SUPABASE_ANON_KEY" .env.local && ! grep -q "your-anon-key" .env.local; then
        check_pass "NEXT_PUBLIC_SUPABASE_ANON_KEY is configured"
    else
        check_fail "NEXT_PUBLIC_SUPABASE_ANON_KEY is not properly configured"
    fi
    
    if grep -q "SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID" .env.local && ! grep -q "your-google-client-id" .env.local; then
        check_pass "Google Client ID is configured"
    else
        check_fail "Google Client ID is not properly configured"
    fi
    
    if grep -q "SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET" .env.local && ! grep -q "your-google-client-secret" .env.local; then
        check_pass "Google Client Secret is configured"
    else
        check_fail "Google Client Secret is not properly configured"
    fi
else
    check_fail ".env.local file not found"
    check_warn "Copy env.template to .env.local and fill in your credentials"
fi

echo ""

# 2. Check if OAuth callback handler exists
echo "2. Checking OAuth callback handler..."
if [ -f "src/app/api/auth/callback/route.ts" ]; then
    check_pass "OAuth callback handler exists"
else
    check_fail "OAuth callback handler not found"
fi

echo ""

# 3. Check Supabase configuration
echo "3. Checking Supabase configuration..."
if [ -f "supabase/config.toml" ]; then
    check_pass "supabase/config.toml exists"
    
    if grep -q "\[auth.external.google\]" supabase/config.toml; then
        check_pass "Google OAuth section exists in config"
        
        if grep -q "enabled = true" supabase/config.toml | grep -A 5 "\[auth.external.google\]"; then
            check_pass "Google OAuth is enabled"
        else
            check_fail "Google OAuth is not enabled in config"
        fi
    else
        check_fail "Google OAuth section not found in config"
    fi
else
    check_fail "supabase/config.toml not found"
fi

echo ""

# 4. Check if Supabase is running (if local)
echo "4. Checking Supabase status (local)..."
if command -v npx &> /dev/null; then
    if npx supabase status &> /dev/null; then
        check_pass "Supabase is running locally"
    else
        check_warn "Supabase is not running (run: npx supabase start)"
    fi
else
    check_warn "npx not found, skipping Supabase status check"
fi

echo ""

# 5. Check if development server is running
echo "5. Checking development server..."
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    check_pass "Development server is running on port 3000"
else
    check_warn "Development server is not running (run: npm run dev)"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Summary:"
echo -e "${GREEN}Passed:${NC} $PASSED"
echo -e "${RED}Failed:${NC} $FAILED"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed!${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Make sure your Google OAuth credentials are added to Google Cloud Console"
    echo "2. Verify redirect URIs in Google Console match your Supabase URL"
    echo "3. Test sign-in at http://localhost:3000/signin"
else
    echo -e "${RED}✗ Some checks failed${NC}"
    echo ""
    echo "Please review the failed checks above and:"
    echo "1. Read QUICKSTART_GOOGLE_OAUTH.md for quick setup"
    echo "2. Read GOOGLE_OAUTH_SETUP.md for detailed instructions"
    echo "3. Copy env.template to .env.local and configure your credentials"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"


