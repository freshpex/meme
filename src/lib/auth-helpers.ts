/**
 * Simple auth helpers for Supabase
 */

/**
 * Clear authentication data from storage
 * This is a thorough cleanup that ensures all auth-related tokens are removed
 */
export const clearAuthData = () => {
  // Comprehensive list of patterns for Supabase auth keys
  const authKeyPatterns = [
    'supabase.auth',
    'sb-',
    'memeverse_',
    'access-token',
    'refresh-token',
    'auth-token',
    'session',
    'token'
  ];
  
  try {
    // Clear from localStorage with thorough pattern matching
    if (typeof localStorage !== 'undefined') {
      const keysToRemove = [];
      
      // First collect all keys to remove (to avoid modification during iteration)
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && authKeyPatterns.some(pattern => key.toLowerCase().includes(pattern))) {
          keysToRemove.push(key);
        }
      }
      
      // Then remove all collected keys
      keysToRemove.forEach(key => {
        try {
          localStorage.removeItem(key);
        } catch (err) {
          console.warn(`Failed to remove key ${key} from localStorage`, err);
        }
      });
    }
    
    // Clear from sessionStorage with thorough pattern matching
    if (typeof sessionStorage !== 'undefined') {
      const keysToRemove = [];
      
      // First collect all keys to remove
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && authKeyPatterns.some(pattern => key.toLowerCase().includes(pattern))) {
          keysToRemove.push(key);
        }
      }
      
      // Then remove all collected keys
      keysToRemove.forEach(key => {
        try {
          sessionStorage.removeItem(key);
        } catch (err) {
          console.warn(`Failed to remove key ${key} from sessionStorage`, err);
        }
      });
    }
    
    // Also clear cookies that might contain auth information
    if (typeof document !== 'undefined') {
      const cookies = document.cookie.split(';');
      
      cookies.forEach(cookie => {
        const cookieName = cookie.split('=')[0].trim();
        if (authKeyPatterns.some(pattern => cookieName.toLowerCase().includes(pattern))) {
          document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
        }
      });
    }
  } catch (e) {
    console.error('Error clearing auth data:', e);
  }
};
