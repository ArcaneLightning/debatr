# Google OAuth Setup Guide

This guide will help you set up Google Sign-In for your ForensIQ application.

## Prerequisites

- A Google account
- Access to [Google Cloud Console](https://console.cloud.google.com/)
- Your Supabase project URL

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click on the project dropdown at the top
3. Click "New Project"
4. Enter a project name (e.g., "ForensIQ Auth")
5. Click "Create"

## Step 2: Configure OAuth Consent Screen

1. In the Google Cloud Console, navigate to "APIs & Services" > "OAuth consent screen"
2. Select "External" user type (unless you have a Google Workspace)
3. Click "Create"
4. Fill in the required fields:
   - **App name**: ForensIQ (or your app name)
   - **User support email**: Your email
   - **Developer contact email**: Your email
5. Click "Save and Continue"
6. On the "Scopes" page, click "Add or Remove Scopes"
7. Add the following scopes:
   - `./auth/userinfo.email`
   - `./auth/userinfo.profile`
   - `openid`
8. Click "Update" then "Save and Continue"
9. Click "Save and Continue" on the Test Users page
10. Review and click "Back to Dashboard"

## Step 3: Create OAuth 2.0 Credentials

1. Navigate to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Select "Web application" as the application type
4. Enter a name (e.g., "ForensIQ Web Client")
5. Add the following to **Authorized JavaScript origins**:
   - For local development: `http://localhost:3000` and `http://127.0.0.1:54321`
   - For production: Your production URL (e.g., `https://yourdomain.com`)
6. Add the following to **Authorized redirect URIs**:
   - For local development: `http://127.0.0.1:54321/auth/v1/callback`
   - For production: `https://your-project-ref.supabase.co/auth/v1/callback`
7. Click "Create"
8. **Save your Client ID and Client Secret** - you'll need these!

## Step 4: Configure Supabase (Local Development)

### For Local Development:

1. Create a `.env.local` file in your project root (if it doesn't exist):

```bash
# Add to .env.local
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=your-client-secret-here
```

2. The `supabase/config.toml` file has already been configured to use Google OAuth

3. Restart your Supabase local instance:

```bash
npx supabase stop
npx supabase start
```

### For Production (Supabase Cloud):

1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Navigate to "Authentication" > "Providers"
4. Find "Google" in the list and click to expand it
5. Toggle "Enable Sign in with Google" to ON
6. Enter your **Client ID** and **Client Secret** from Google
7. The callback URL should be: `https://your-project-ref.supabase.co/auth/v1/callback`
8. Click "Save"

## Step 5: Update Your Environment Variables

1. Create a `.env.local` file in your project root:

```bash
cp .env.example .env.local
```

2. Fill in your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Step 6: Test Google Sign-In

1. Start your development server:

```bash
npm run dev
```

2. Navigate to `http://localhost:3000/signin`
3. Click "Sign in with Google"
4. You should be redirected to Google's sign-in page
5. After signing in, you should be redirected back to your dashboard

## Troubleshooting

### Error: "redirect_uri_mismatch"

This means the redirect URI in your Google Console doesn't match what Supabase is sending. Make sure:
- For local: `http://127.0.0.1:54321/auth/v1/callback` is in your Authorized redirect URIs
- For production: `https://your-project-ref.supabase.co/auth/v1/callback` is in your Authorized redirect URIs

### Error: "OAuth client not found"

- Double-check your Client ID and Client Secret
- Make sure there are no extra spaces or characters
- Verify the credentials are saved in Supabase correctly

### Sign-in works but redirects to wrong page

- Check the `redirectTo` option in your sign-in code
- Verify the callback handler at `/api/auth/callback/route.ts` is working

### Local development with Supabase

If you're running Supabase locally:
- Make sure to add `http://127.0.0.1:54321` to your Google OAuth Authorized JavaScript origins
- Use the local callback URL: `http://127.0.0.1:54321/auth/v1/callback`
- Restart Supabase after updating config: `npx supabase restart`

## Security Best Practices

1. **Never commit credentials**: Keep your Client Secret in `.env.local` (which is in `.gitignore`)
2. **Use environment variables**: Always use `env()` in config files
3. **Restrict redirect URIs**: Only add the exact URLs you need
4. **Review OAuth scopes**: Only request the minimum scopes needed
5. **Monitor usage**: Regularly check your Google Cloud Console for unusual activity

## Additional Resources

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [Google OAuth 2.0 Docs](https://developers.google.com/identity/protocols/oauth2)
- [Next.js Authentication](https://nextjs.org/docs/authentication)

## Need Help?

If you encounter any issues:
1. Check the browser console for errors
2. Check your Supabase logs
3. Verify all redirect URIs match exactly
4. Make sure your Google Cloud project is enabled


