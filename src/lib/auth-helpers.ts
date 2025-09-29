import { supabase, getCurrentUser } from './supabase';

/**
 * Check if the Supabase connection is active
 * @returns Object with connection status and any error
 */
export const checkSupabaseConnection = async () => {
  try {
    const { error } = await supabase.auth.getSession();
    return { isConnected: !error, error };
  } catch (err) {
    console.error('Supabase connection check failed:', err);
    return { isConnected: false, error: err };
  }
};

/**
 * Clear authentication data from local storage
 * Use this to resolve stuck authentication states
 */
export const clearAuthData = () => {
  try {
    // Clear auth tokens from local storage
    localStorage.removeItem('supabase.auth.token');
    localStorage.removeItem('sb-refresh-token');
    localStorage.removeItem('sb-access-token');
    
    // Clear any related items that might be causing persistence issues
    const localStorageKeys = Object.keys(localStorage);
    localStorageKeys.forEach(key => {
      if (key.startsWith('supabase.auth.') || key.startsWith('sb-')) {
        localStorage.removeItem(key);
      }
    });
    
    return { success: true };
  } catch (err) {
    console.error('Error clearing auth data:', err);
    return { success: false, error: err };
  }
};

/**
 * Perform a full sign out with cleanup
 * This ensures all tokens and session data are properly removed
 */
export const fullSignOut = async () => {
  try {
    // First try the normal sign out
    await supabase.auth.signOut();
    
    // Then clear any remaining data
    clearAuthData();
    
    return { success: true };
  } catch (err) {
    console.error('Error during full sign out:', err);
    // Still try to clear local data even if the API call fails
    clearAuthData();
    return { success: false, error: err };
  }
};

/**
 * Check if user has a valid session without triggering profile fetching
 * This is useful for quick authentication status checks
 */
export const hasValidSession = async () => {
  try {
    const user = await getCurrentUser();
    return !!user;
  } catch (err) {
    console.error('Error checking session validity:', err);
    return false;
  }
};

/**
 * Check if local storage has any auth tokens but the session is invalid
 * This is useful to detect when tokens are present but expired/invalid
 */
export const hasStaleSession = async (): Promise<boolean> => {
  // Check if we have any auth tokens in local storage
  const hasAuthToken = Object.keys(localStorage).some(key => 
    key.startsWith('sb-') || key.startsWith('supabase.auth.')
  );
  
  if (!hasAuthToken) {
    return false; // No tokens, no stale session
  }
  
  try {
    // Try to get session
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      const message = (error.message || '').toLowerCase();
      const isTransient =
        error.name === 'AuthRetryableFetchError' ||
        message.includes('network') ||
        message.includes('fetch') ||
        message.includes('connection') ||
        message.includes('timeout');

      if (isTransient || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        console.warn('Transient issue while checking session, keeping auth tokens intact:', error);
        return false;
      }

      return true;
    }

    // If we have tokens but no valid session, it's stale
    return !data.session;
  } catch (err) {
    console.error('Error checking session validity:', err);
    // Treat unexpected runtime issues as transient to avoid logging the user out unnecessarily
    return false;
  }
};

/**
 * Attempt to refresh the session
 * @returns Success status, session data, and any error
 */
export const refreshSession = async (): Promise<{ success: boolean, session?: any, error?: any }> => {
  try {
    // First try to get the current session
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    
    // If we already have a valid session, return it
    if (sessionData?.session && !sessionError) {
      console.log('Session already valid, no refresh needed');
      return { success: true, session: sessionData.session };
    }
    
    console.log('Attempting to refresh session...');
    
    // Try to refresh the session
    const { data, error } = await supabase.auth.refreshSession();
    
    if (error) {
      console.error('Session refresh error:', error);
      return { success: false, error };
    }
    
    if (!data.session) {
      console.error('No session returned after refresh');
      return { success: false, error: new Error('No session after refresh') };
    }
    
    console.log('Session refreshed successfully');
    return { success: true, session: data.session };
  } catch (err) {
    console.error('Session refresh failed with exception:', err);
    return { success: false, error: err };
  }
};

/**
 * Detects if we're in a cycle of authentication attempts
 * Uses sessionStorage to track login attempts within a short time window
 * @returns boolean indicating if we're in an auth cycle
 */
export const detectAuthCycle = (): boolean => {
  try {
    const now = Date.now();
    const authAttempts = sessionStorage.getItem('auth_attempts');
    let attempts = authAttempts ? JSON.parse(authAttempts) : [];
    
    // Keep only attempts from the last 60 seconds
    attempts = attempts.filter((time: number) => now - time < 60000);
    
    // Add current attempt
    attempts.push(now);
    
    // Save back to session storage
    sessionStorage.setItem('auth_attempts', JSON.stringify(attempts));
    
    // If we have 3 or more attempts in the last minute, we're in a cycle
    return attempts.length >= 3;
  } catch (err) {
    console.error('Error detecting auth cycle:', err);
    return false;
  }
};

/**
 * Check if browser storage is working properly
 * This helps detect issues with cookies and localStorage that could affect auth
 * @returns Object with status and any error
 */
export const checkBrowserStorage = (): { isWorking: boolean, error?: any } => {
  try {
    // Test localStorage
    const testKey = `test_storage_${Date.now()}`;
    localStorage.setItem(testKey, 'test');
    const testValue = localStorage.getItem(testKey);
    localStorage.removeItem(testKey);
    
    // Test sessionStorage
    const sessionTestKey = `test_session_${Date.now()}`;
    sessionStorage.setItem(sessionTestKey, 'test');
    const sessionTestValue = sessionStorage.getItem(sessionTestKey);
    sessionStorage.removeItem(sessionTestKey);
    
    const isLocalStorageWorking = testValue === 'test';
    const isSessionStorageWorking = sessionTestValue === 'test';
    
    return { 
      isWorking: isLocalStorageWorking && isSessionStorageWorking,
      error: isLocalStorageWorking && isSessionStorageWorking ? 
        undefined : 
        { localStorage: isLocalStorageWorking, sessionStorage: isSessionStorageWorking }
    };
  } catch (err) {
    console.error('Browser storage check failed:', err);
    return { isWorking: false, error: err };
  }
};

/**
 * Attempts a robust token refresh with multiple retry attempts
 * @returns Object with success status and session data
 */
export const robustTokenRefresh = async (): Promise<{ success: boolean, session?: any }> => {
  const maxAttempts = 3;
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  if (isOffline) {
    console.warn('Skipping token refresh because the device is offline.');
    return { success: false };
  }

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      console.log(`Token refresh attempt ${attempt + 1}/3`);

      // Try to refresh the token
      const { data, error } = await supabase.auth.refreshSession();
      
      if (error) {
        console.error(`Token refresh attempt ${attempt + 1} failed:`, error);
        const message = (error.message || '').toLowerCase();
        const isTransient =
          error.name === 'AuthRetryableFetchError' ||
          message.includes('network') ||
          message.includes('fetch') ||
          message.includes('connection') ||
          message.includes('timeout');
        
        if (!isTransient) {
          return { success: false };
        }
        // Wait a bit before the next attempt
        if (attempt < maxAttempts - 1) {
          await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
        }
        continue;
      }
      
      if (!data.session) {
        console.error(`Token refresh attempt ${attempt + 1} - No session returned`);
        if (attempt < 2) {
          await new Promise(r => setTimeout(r, 1000));
        }
        continue;
      }
      
      console.log('Token refresh successful');
      return { success: true, session: data.session };
    } catch (err) {
      console.error(`Unexpected error in token refresh attempt ${attempt + 1}:`, err);
      if (attempt < maxAttempts - 1) {
        await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
      }
    }
  }
  
  // If we get here, all refresh attempts failed
  console.error('All token refresh attempts failed');
  return { success: false };
}
