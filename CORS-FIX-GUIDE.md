# CORS Configuration Fix Guide

## The Problem

Users are experiencing CORS errors when using the application:

```
Access to fetch at 'https://fkxlyupjrjoahbypsptp.supabase.co/auth/v1/token?grant_type=password' 
from origin 'http://localhost:5173' has been blocked by CORS policy: 
Response to preflight request doesn't pass access control check: 
The value of the 'Access-Control-Allow-Origin' header in the response must not be 
the wildcard '*' when the request's credentials mode is 'include'.
```

This error occurs because:
1. Your Supabase project is configured to return `Access-Control-Allow-Origin: *` (wildcard)
2. The browser is making credentialed requests (with cookies/auth headers)
3. Browsers reject wildcard CORS headers for credentialed requests for security reasons

## The Solution

You **MUST** configure your Supabase project to whitelist specific origins instead of using a wildcard.

### Step 1: Configure Supabase Dashboard

1. Go to your [Supabase Dashboard](https://app.supabase.com)
2. Select your project (`fkxlyupjrjoahbypsptp` in your case)
3. Navigate to **Settings** → **API** (or **Authentication** → **URL Configuration**)
4. Find the **CORS Origins** or **Allowed Origins** section
5. Add the following origins (one per line):
   ```
   http://localhost:5173
   http://localhost:3000
   http://127.0.0.1:5173
   ```
6. For production, also add your deployed domains:
   ```
   https://your-app.vercel.app
   https://your-custom-domain.com
   ```
7. **Remove** any wildcard `*` entries if present
8. Click **Save**

### Step 2: Clear Browser Cache

After updating Supabase settings:
1. Close all browser tabs with your app
2. Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
3. Restart the browser
4. Try again

### Step 3: Verify the Fix

1. Open the app in a fresh browser window
2. Open Developer Tools → Network tab
3. Try to log in
4. Check that the auth requests succeed without CORS errors

## Code Changes Made

In addition to the Supabase configuration fix, the following code improvements were made to handle session issues better:

### 1. Updated `src/lib/supabase.ts`
- Added explicit storage key for session persistence
- Configured client with proper headers
- Added timeouts to `getCurrentUser()` and `getProfile()` to prevent infinite hanging

### 2. Updated `src/context/AuthContext.tsx`
- Added timeout protection for session initialization
- Better error handling for invalid/expired sessions
- Automatic cleanup of corrupted auth data
- Prevents double initialization
- Better logging for debugging

### 3. Key Improvements
- **Timeout Protection**: All auth-related fetches now have 5-10 second timeouts
- **Invalid Session Detection**: Automatically clears corrupted/expired sessions
- **Better Error Handling**: Network errors won't cause infinite loading states
- **Logging**: Added comprehensive console logging for debugging

## Why This Happens

### Root Cause
Supabase's default CORS configuration uses a wildcard (`*`) for simplicity during development. However, when the browser makes authenticated requests (which include cookies or Authorization headers), browsers enforce a stricter CORS policy that requires specific origins to be whitelisted.

### When It Occurs
- Tab switches/minimization: Browser may suspend network requests
- Page refresh: New auth token needs to be fetched
- Token expiration: Automatic token refresh triggers
- Any time authentication state changes

## Testing

After applying the fix, test these scenarios:

1. **Login** ✓
   - Sign in with valid credentials
   - Verify you can access protected pages

2. **Tab Switch** ✓
   - Switch to another tab for 1-2 minutes
   - Come back to the app
   - Navigate to any page (Memes, News, etc.)
   - Data should load normally

3. **Page Refresh** ✓
   - Refresh the page (F5 or Ctrl+R)
   - User should stay logged in
   - Data should load without requiring re-login

4. **Browser Minimize** ✓
   - Minimize browser for a few minutes
   - Restore the window
   - App should work normally

5. **Long Session** ✓
   - Leave the app open for 1+ hour
   - Come back and navigate
   - Token should auto-refresh seamlessly

## Troubleshooting

### Still seeing CORS errors after configuration?

1. **Check Supabase Dashboard**
   - Verify the origins are saved correctly
   - Check there's no wildcard (`*`) in the list
   - Ensure no typos in the URLs (http vs https, ports, etc.)

2. **Clear Everything**
   ```bash
   # In browser
   - Clear all cookies
   - Clear localStorage
   - Clear cache
   - Close all tabs
   - Restart browser
   ```

3. **Check Environment Variables**
   ```bash
   # Verify your .env file has correct values
   VITE_SUPABASE_URL=https://fkxlyupjrjoahbypsptp.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

4. **Restart Dev Server**
   ```bash
   # Stop the dev server
   Ctrl+C
   
   # Clear vite cache
   rm -rf node_modules/.vite
   
   # Restart
   npm run dev
   ```

### Still experiencing infinite loading?

1. **Check Browser Console**
   - Look for network errors
   - Check if auth tokens are being set in localStorage
   - Verify auth state change events are firing

2. **Check Network Tab**
   - See which requests are failing
   - Check response status codes
   - Look for timeout errors

3. **Try Incognito Mode**
   - This rules out browser extension interference
   - Fresh localStorage state

## Additional Notes

### Session Persistence
- Sessions are stored in `localStorage` under key `sb-auth-token`
- Tokens automatically refresh before expiration
- Default token lifetime: ~1 hour (configurable in Supabase)
- Refresh token lifetime: ~30 days (configurable in Supabase)

### Security
- The CORS whitelist ensures only your domains can make requests
- Tokens are stored securely in browser localStorage
- All communication with Supabase uses HTTPS in production

## Support

If you continue experiencing issues after following this guide:

1. Check [Supabase Documentation](https://supabase.com/docs/guides/auth)
2. Review [Supabase CORS Guide](https://supabase.com/docs/guides/api/cors)
3. Check the browser console for specific error messages
4. Verify your Supabase project is active and not paused
