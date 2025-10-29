# 🚀 Vercel Deployment Guide

## Current Issue: Missing Environment Variables

Your build is failing because Supabase environment variables aren't set in Vercel.

## ✅ Quick Fix (2 minutes)

### Step 1: Go to Vercel Dashboard

1. Visit [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click on your **cursor-speech** project
3. Go to **Settings** → **Environment Variables**

### Step 2: Add ALL Environment Variables

Copy the values from your `.env.local` file and add each one:

#### Supabase (REQUIRED - causes the current error)
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
```

#### Google OAuth (REQUIRED for Google Sign-In)
```
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID
SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET
```

#### API Keys (REQUIRED for features)
```
AZURE_SPEECH_KEY
AZURE_SPEECH_REGION
ASSEMBLYAI_API_KEY
GEMINI_API_KEY
```

#### Optional
```
OPENAI_API_KEY
```

**Important:** 
- For each variable, check all three boxes: ✅ Production ✅ Preview ✅ Development
- Paste the exact value from your `.env.local` file
- No quotes needed - just paste the raw value

### Step 3: Redeploy

After adding all variables:

1. Go to **Deployments** tab
2. Click the **three dots** on the failed deployment
3. Click **"Redeploy"**

OR just push a new commit:

```bash
git commit --allow-empty -m "Trigger redeploy"
git push origin main
```

---

## 📸 Screenshot Guide

### Where to Add Variables:

```
Vercel Dashboard
  └─ Your Project (cursor-speech)
      └─ Settings
          └─ Environment Variables
              └─ [Add Variable button]
```

### For Each Variable:

1. **Key**: `NEXT_PUBLIC_SUPABASE_URL`
2. **Value**: `https://yourproject.supabase.co` (from your .env.local)
3. **Environments**: Check all three boxes
   - ✅ Production
   - ✅ Preview  
   - ✅ Development
4. Click **"Save"**

Repeat for all variables above.

---

## 🎯 Alternative: Use Vercel CLI

If you prefer the command line:

### Install Vercel CLI
```bash
npm i -g vercel
vercel login
```

### Link Project
```bash
vercel link
```

### Add Variables (one at a time)
```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL production preview development
# When prompted, paste the value from your .env.local

vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production preview development
# When prompted, paste the value

# Repeat for all variables...
```

### Or use the helper script:
```bash
./vercel-env-setup.sh
```
This shows you all the commands - just copy/paste each one.

---

## ✅ Verification

After adding all variables and redeploying:

1. Build should complete successfully ✅
2. Visit your Vercel URL: `https://your-app.vercel.app`
3. Test Google Sign-In
4. Check all features work

---

## 🐛 Still Having Issues?

### Build logs show other errors?

Check the Vercel deployment logs:
1. Go to **Deployments** tab
2. Click on the failed deployment
3. Look at the **Build Logs**
4. The error will tell you exactly what's missing

### Environment variable not working?

- Make sure there are no extra spaces in the value
- Make sure you selected all three environments
- Try redeploying after saving

### Google OAuth not working in production?

1. Update Google Console redirect URIs to include:
   ```
   https://YOUR-SUPABASE-PROJECT.supabase.co/auth/v1/callback
   ```
2. Update Google Console JavaScript origins to include:
   ```
   https://your-app.vercel.app
   ```
3. Configure Google OAuth in Supabase Dashboard (not just .env.local)

---

## 📝 Checklist

- [ ] All environment variables added to Vercel
- [ ] All three environments selected for each variable
- [ ] Redeployed after adding variables
- [ ] Build completed successfully
- [ ] Site loads at Vercel URL
- [ ] Google Sign-In works
- [ ] All features functional

---

**Next Step:** Go to Vercel Dashboard → Settings → Environment Variables and add all the variables from your `.env.local` file!


