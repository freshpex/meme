# Authentication Testing Guide

## Manual Testing Steps

### 1. Initial Login Test
1. Start the development server: `npm run dev`
2. Navigate to the login page
3. Enter valid credentials and login
4. Verify you're redirected to the home page
5. Verify the user profile icon appears in the header

### 2. Tab Switching Test
1. While logged in, open a new tab (keep the app tab open)
2. Switch to the new tab for 5-10 minutes
3. Switch back to the app tab
4. Navigate to any page (News, Admin Dashboard, Profile, etc.)
5. **Expected:** Page loads immediately without hanging
6. **Expected:** No "Please login again" message

### 3. Browser Minimize Test
1. While logged in, minimize the browser window
2. Wait for 5-10 minutes
3. Restore the browser window
4. Try to fetch data (navigate to News, Animations, etc.)
5. **Expected:** Data loads immediately without issues
6. **Expected:** User remains authenticated

### 4. Page Refresh Test
1. While logged in, navigate to the Admin Dashboard or Profile page
2. Press F5 or Ctrl+R to refresh the page
3. **Expected:** Page reloads and user remains logged in
4. **Expected:** No redirect to login page
5. **Expected:** Data loads normally

### 5. Long Session Test
1. Login to the application
2. Leave the browser tab open for 1+ hour (you can work on other things)
3. Come back and try to navigate or fetch data
4. **Expected:** Supabase automatically refreshes the token
5. **Expected:** User remains authenticated
6. **Expected:** No manual login required

### 6. Logout Test
1. Click the "Sign Out" button
2. **Expected:** Redirected to login page
3. **Expected:** Session cleared from localStorage
4. Try to navigate to a protected route (e.g., /admin)
5. **Expected:** Redirected back to login page

## Console Verification

Open browser DevTools → Console and verify:

### On Initial Load:
```
Auth state changed: INITIAL_SESSION
```
or
```
Auth state changed: SIGNED_IN
```

### On Tab Switch/Return (if token was refreshed):
```
Auth state changed: TOKEN_REFRESHED
```

### On Logout:
```
Auth state changed: SIGNED_OUT
```

## LocalStorage Verification

Open browser DevTools → Application → Local Storage

### After Login:
Should see Supabase auth keys like:
- `sb-<project-ref>-auth-token`

### After Logout:
Should NOT see any `sb-*` or auth-related keys

## What Should NOT Happen

❌ Infinite loading spinners  
❌ "Session Issue" error messages  
❌ Forced re-login after tab switch  
❌ CORS errors in console  
❌ "Failed to fetch" errors on data requests  
❌ Blank pages after refresh  

## What SHOULD Happen

✅ Smooth authentication flow  
✅ Automatic token refresh in background  
✅ User stays logged in across tab switches  
✅ User stays logged in after page refresh  
✅ Data loads immediately on page navigation  
✅ Clean console logs (no errors)  

## Common Issues (If Any)

### Issue: Still seeing loading issues
**Check:**
1. Ensure you're using the latest code (git pull)
2. Clear browser cache and localStorage
3. Restart the dev server
4. Check Supabase dashboard for any service issues

### Issue: CORS errors
**Solution:**
- This is a Supabase configuration issue, not a code issue
- Add your domain to Supabase Dashboard → Authentication → URL Configuration

### Issue: "Invalid refresh token"
**Solution:**
- Sign out completely
- Clear localStorage
- Sign in again with fresh credentials
