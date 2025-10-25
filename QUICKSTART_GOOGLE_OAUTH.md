# Quick Start: Google OAuth Integration

This is a quick reference guide. For detailed setup instructions, see `GOOGLE_OAUTH_SETUP.md`.

## ⚡ Quick Setup (5 minutes)

### 1. Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new OAuth 2.0 Client ID (Web application)
3. Add these redirect URIs:
   - **Local**: `http://127.0.0.1:54321/auth/v1/callback`
   - **Production**: `https://your-project-ref.supabase.co/auth/v1/callback`
4. Copy your **Client ID** and **Client Secret**

### 2. Configure Environment Variables

Create a `.env.local` file in your project root:

```bash
# Required for Next.js
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Required for Google OAuth
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=your-client-secret
```

### 3. Start Supabase (Local Development)

```bash
# Start Supabase with the updated config
npx supabase start

# Or restart if already running
npx supabase restart
```

### 4. Start Your App

```bash
npm run dev
```

### 5. Test It

1. Navigate to `http://localhost:3000/signin`
2. Click "Sign in with Google"
3. Sign in with your Google account
4. You should be redirected to `/dashboard`

## 🎯 What Was Integrated

### Files Created/Modified:

1. **`src/app/api/auth/callback/route.ts`** ✅ Created
   - Handles OAuth callback from Google
   - Exchanges auth code for session
   - Redirects to dashboard

2. **`supabase/config.toml`** ✅ Modified
   - Enabled Google OAuth provider
   - Configured client ID and secret from environment variables

3. **`src/app/signin/page.tsx`** ✅ Modified
   - Updated redirect URL to use callback handler

4. **`src/app/signup/page.tsx`** ✅ Modified
   - Updated redirect URL to use callback handler

### How It Works:

```
User clicks "Sign in with Google"
    ↓
Supabase redirects to Google OAuth
    ↓
User signs in with Google
    ↓
Google redirects back to Supabase callback URL
    ↓
Supabase redirects to your app callback handler
    ↓
App exchanges code for session
    ↓
User redirected to dashboard (logged in!)
```

## 🔧 For Production (Supabase Cloud)

Instead of using the local `config.toml`, configure in the Supabase Dashboard:

1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Navigate to **Authentication** > **Providers**
4. Enable **Google**
5. Enter your Google OAuth credentials
6. Make sure the redirect URL in Google Console includes:
   `https://your-project-ref.supabase.co/auth/v1/callback`

## 🐛 Common Issues

### "redirect_uri_mismatch"
- Make sure `http://127.0.0.1:54321/auth/v1/callback` is in your Google Console redirect URIs
- Not `http://localhost:54321` - use `127.0.0.1` specifically

### OAuth not working locally
- Restart Supabase after config changes: `npx supabase restart`
- Check that environment variables are loaded
- Verify your Google credentials are correct

### Works locally but not in production
- Update redirect URIs in Google Console to include your production URL
- Configure Google OAuth in Supabase Dashboard (not just config.toml)
- Ensure environment variables are set in your production environment

## 📚 Additional Resources

- Full setup guide: `GOOGLE_OAUTH_SETUP.md`
- [Supabase Auth Docs](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [Next.js Auth Best Practices](https://nextjs.org/docs/authentication)

## ✅ Checklist

- [ ] Created Google OAuth credentials
- [ ] Added redirect URIs to Google Console
- [ ] Created `.env.local` with credentials
- [ ] Restarted Supabase local instance
- [ ] Tested sign-in flow
- [ ] Sign-in redirects to dashboard successfully

That's it! You now have Google Sign-In fully integrated. 🎉


