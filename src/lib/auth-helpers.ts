/**
 * Simple auth helpers for Supabase
 */

/**
 * Clear authentication data from storage
 */
export const clearAuthData = () => {
  // Simple pattern matching for auth-related keys
  const authKeyPatterns = [
    'supabase.auth',
    'sb-',
    'memeverse_'
  ];
  
  try {
    // Clear from localStorage
    if (typeof localStorage !== 'undefined') {
      Object.keys(localStorage).forEach(key => {
        if (authKeyPatterns.some(pattern => key.includes(pattern))) {
          localStorage.removeItem(key);
        }
      });
    }
    
    // Clear from sessionStorage
    if (typeof sessionStorage !== 'undefined') {
      Object.keys(sessionStorage).forEach(key => {
        if (authKeyPatterns.some(pattern => key.includes(pattern))) {
          sessionStorage.removeItem(key);
        }
      });
    }
  } catch (e) {
    console.error('Error clearing auth data:', e);
  }
};
