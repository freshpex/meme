# Admin Dashboard Authentication Fix

## Problem Statement

Users experienced timeout errors and unexpected redirects to "/" when:
- Refreshing the admin dashboard page
- Switching browser tabs and returning to the admin dashboard
- Minimizing the browser and coming back to the admin dashboard

The errors shown in console were:
```
Auth initialization error: Error: Session fetch timeout
Unexpected error in getProfile: Error: Profile fetch timeout
Auth state changed: INITIAL_SESSION User: <user-id>
```

This issue was **specific to the admin dashboard** and did not occur on other pages like profile, memes, etc.

## Root Cause Analysis

The issue was caused by the `AuthContext` re-initialization behavior:

1. **Aggressive Re-initialization**: On every component mount, the `AuthContext` would try to re-initialize authentication
2. **Timeout Without Fallback**: When session or profile fetch timed out, the auth state was cleared completely
3. **Double Initialization Guard**: The `initializingRef` prevented retries during timeouts, but didn't preserve existing auth state
4. **Missing INITIAL_SESSION Handler**: The auth state change listener didn't handle the `INITIAL_SESSION` event, causing redundant fetches

## Solution Implemented

### Key Changes in `src/context/AuthContext.tsx`

1. **Added `hasInitializedRef` tracking**
   - Tracks whether authentication has been successfully initialized
   - Prevents redundant re-initialization when user data is already available

2. **Skip Re-initialization for Valid Sessions**
   ```typescript
   if (hasInitializedRef.current && user) {
     console.log('Auth already initialized with valid user, skipping re-init');
     setIsLoading(false);
     return;
   }
   ```

3. **Use Cached User on Timeout**
   - When session fetch times out, use cached user data instead of clearing state
   - Creates fallback profile from user metadata
   - Prevents unnecessary logouts due to temporary network issues

4. **Preserve Profile on Timeout**
   - On profile fetch timeout, use existing profile if available
   - Creates fallback profile from session metadata
   - Don't fail authentication just because profile fetch failed

5. **Handle INITIAL_SESSION Event**
   - Added handler for `INITIAL_SESSION` auth state change event
   - Prevents redundant profile fetches during initialization
   - Only fetches profile if not already available

6. **Reset Flags on Sign Out**
   - Properly reset `hasInitializedRef` and `profileFetchedRef` on sign out
   - Ensures clean state for next sign in

## Benefits

- **No More False Logouts**: Users stay authenticated even if profile fetch times out
- **Better Performance**: Avoids redundant auth checks when data is already available
- **Resilient to Network Issues**: Temporary network problems don't cause full auth failure
- **Consistent Behavior**: Admin dashboard now behaves the same as other protected pages

## Testing Recommendations

To verify the fix:

1. **Refresh Test**: Log in to admin dashboard, then refresh the page multiple times
2. **Tab Switch Test**: Switch to another browser tab for 30+ seconds, then return
3. **Minimize Test**: Minimize browser for a minute, then restore and check admin dashboard
4. **Network Simulation**: Use browser dev tools to throttle network and test timeout handling

Expected behavior:
- User remains authenticated on admin dashboard after refresh/tab switch
- No console errors about session or profile timeouts
- No unexpected redirects to "/"
- Loading spinner shows briefly but user stays on admin page

## Implementation Details

### Before
```typescript
// Old behavior: Clear state on timeout
if (error) {
  console.error('Error getting session:', error);
  setCachedAuthUser(null);
  return;
}
```

### After
```typescript
// New behavior: Use cached user on timeout
if (error) {
  console.error('Error getting session:', error);
  const cachedAuthUser = getCachedAuthUser();
  if (cachedAuthUser && mounted) {
    console.log('Using cached user due to session fetch error');
    setUser(cachedAuthUser);
    // Create fallback profile from cached user...
    hasInitializedRef.current = true;
  } else {
    setCachedAuthUser(null);
  }
  return;
}
```

## Related Files

- `src/context/AuthContext.tsx` - Main authentication context (modified)
- `src/lib/supabase.ts` - Supabase client and auth helpers (exports `getCachedAuthUser`)
- `src/components/AdminRoute.tsx` - Admin route protection (unchanged, uses AuthContext)
- `src/pages/AdminDashboard.tsx` - Admin dashboard page (unchanged)

## Notes

- The fix maintains backward compatibility
- No breaking changes to the AuthContext API
- All existing components using `useAuth()` hook continue to work
- The cached user approach is already used throughout the codebase
