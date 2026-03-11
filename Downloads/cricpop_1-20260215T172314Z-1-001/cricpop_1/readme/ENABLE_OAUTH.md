# Enable Google & Facebook OAuth in Supabase

## 🎯 Quick Setup Guide

Follow these steps to enable Google and Facebook sign-in for your Cricket Reel Generator app.

---

## 📱 Step 1: Enable Google OAuth

### 1.1 Go to Supabase Dashboard
1. Open [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Select your project: **deptqpxrvukspvlyuxhz**
3. Click **Authentication** in the left sidebar
4. Click **Providers**

### 1.2 Enable Google Provider
1. Find **Google** in the list
2. Toggle it **ON** (enable it)
3. You'll see two fields:
   - **Client ID**
   - **Client Secret**

### 1.3 Get Google OAuth Credentials

#### Option A: Quick Test (Development Only)
For testing, you can use Supabase's development credentials:
- Just enable Google and save
- Supabase provides test credentials automatically

#### Option B: Production Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Go to **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth 2.0 Client ID**
5. Configure OAuth consent screen if prompted
6. Application type: **Web application**
7. Add authorized redirect URIs:
   ```
   https://deptqpxrvukspvlyuxhz.supabase.co/auth/v1/callback
   ```
8. Copy **Client ID** and **Client Secret**
9. Paste them into Supabase Google provider settings
10. Click **Save**

---

## 📘 Step 2: Enable Facebook OAuth

### 2.1 Enable Facebook Provider in Supabase
1. In Supabase Dashboard > Authentication > Providers
2. Find **Facebook** in the list
3. Toggle it **ON**

### 2.2 Get Facebook App Credentials

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click **My Apps** > **Create App**
3. Choose app type: **Consumer**
4. Fill in app details:
   - App name: **Cricket Reel Generator**
   - Contact email: Your email
5. Once created, go to **Settings** > **Basic**
6. Copy **App ID** and **App Secret**
7. Add Facebook Login:
   - Click **Add Product**
   - Select **Facebook Login**
   - Choose **Web**
8. Configure OAuth redirect:
   - Go to Facebook Login > Settings
   - Add Valid OAuth Redirect URI:
     ```
     https://deptqpxrvukspvlyuxhz.supabase.co/auth/v1/callback
     ```
9. Go back to Supabase
10. Paste **App ID** as Client ID
11. Paste **App Secret** as Client Secret
12. Click **Save**

---

## ⚡ Step 3: Quick Enable (For Testing)

If you just want to test quickly without setting up credentials:

### Supabase Built-in OAuth (Development)
1. Go to Supabase Dashboard
2. Authentication > Providers
3. Enable **Google** - just toggle ON and Save
4. Enable **Facebook** - just toggle ON and Save

Supabase will use their test credentials for development.

⚠️ **Note:** For production, you MUST use your own OAuth credentials.

---

## ✅ Step 4: Verify Setup

After enabling providers in Supabase:

1. Go to Authentication > Providers in Supabase
2. Check that you see:
   - ✅ Google (Enabled)
   - ✅ Facebook (Enabled)

---

## 🔧 Step 5: Update Your Code

Once OAuth is enabled in Supabase, I'll update your code to re-enable the OAuth buttons.

**Current Status:** OAuth code is commented out in `signup.py`

**What I'll do:**
1. Uncomment the Google OAuth handler
2. Uncomment the Facebook OAuth handler
3. Make the buttons fully functional

---

## 📋 Checklist

Before asking me to update the code, make sure:

- [ ] I've enabled Google in Supabase Dashboard
- [ ] I've enabled Facebook in Supabase Dashboard
- [ ] Both providers show as "Enabled" in Supabase
- [ ] I've added the callback URL (if using custom credentials)

---

## 🚀 What to Tell Me

Once you've enabled the providers in Supabase, just say:

**"OAuth is enabled in Supabase"** or **"I've enabled Google and Facebook"**

And I'll immediately uncomment the code to make it work!

---

## ⚠️ Important Notes

### Development vs Production

**For Development/Testing:**
- Just toggle providers ON in Supabase
- Supabase handles OAuth for you
- Quick and easy

**For Production:**
- Need your own Google/Facebook app
- More secure
- Better branding (shows your app name)

### Callback URL Format

Always use this format for Supabase:
```
https://[YOUR-PROJECT-REF].supabase.co/auth/v1/callback
```

Your callback URL:
```
https://deptqpxrvukspvlyuxhz.supabase.co/auth/v1/callback
```

---

## 🆘 Troubleshooting

### "Provider not enabled" error
- Check Supabase Dashboard > Authentication > Providers
- Make sure toggle is GREEN (enabled)
- Click Save after enabling

### OAuth redirects but doesn't work
- Check callback URL is correct
- Make sure it ends with `/auth/v1/callback`
- No trailing slash

### "Invalid credentials" error
- If using custom credentials, double-check Client ID and Secret
- Make sure you copied them correctly
- Try regenerating credentials in Google/Facebook console

---

## 💡 Recommended: Start with Google Only

1. Enable just Google first (easier setup)
2. Test it works
3. Then enable Facebook

This way you can troubleshoot one at a time!

---

## Ready?

1. Go to Supabase Dashboard now
2. Enable the providers
3. Come back and tell me: **"OAuth is enabled"**
4. I'll update the code immediately! 🚀
