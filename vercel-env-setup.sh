#!/bin/bash

# Vercel Environment Variables Setup Script
# Run this to add all environment variables to Vercel at once

echo "🔧 Setting up Vercel Environment Variables..."
echo ""
echo "Make sure you have Vercel CLI installed:"
echo "  npm i -g vercel"
echo ""
echo "Then run: vercel login"
echo ""

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "❌ .env.local file not found!"
    echo "Please create .env.local with your environment variables first."
    exit 1
fi

echo "📋 Add these commands to set your environment variables in Vercel:"
echo ""
echo "# Required Variables"
echo "vercel env add NEXT_PUBLIC_SUPABASE_URL production preview development"
echo "vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production preview development"
echo "vercel env add SUPABASE_SERVICE_ROLE_KEY production preview development"
echo ""
echo "# Google OAuth"
echo "vercel env add SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID production preview development"
echo "vercel env add SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET production preview development"
echo ""
echo "# Azure Speech"
echo "vercel env add AZURE_SPEECH_KEY production preview development"
echo "vercel env add AZURE_SPEECH_REGION production preview development"
echo ""
echo "# AssemblyAI"
echo "vercel env add ASSEMBLYAI_API_KEY production preview development"
echo ""
echo "# Gemini"
echo "vercel env add GEMINI_API_KEY production preview development"
echo ""
echo "# Optional"
echo "vercel env add OPENAI_API_KEY production preview development"
echo ""
echo "When prompted, paste the value from your .env.local file"
echo ""
echo "After adding all variables, redeploy:"
echo "  vercel --prod"


