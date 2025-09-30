/**
 * Token refresh mechanism for Supabase authentication
 * This handles automatic token refresh when returning to the app after inactivity
 */
import { supabase } from './supabase';

// Time in milliseconds to consider the app as "inactive" (5 minutes)
const INACTIVITY_THRESHOLD = 5 * 60 * 1000;

// Track when the user was last active
let lastActiveTime = Date.now();

// Update the last active time whenever the user interacts with the page
const updateLastActiveTime = () => {
  lastActiveTime = Date.now();
};

// Handle visibility changes (tab switching, minimizing, etc.)
const handleVisibilityChange = async () => {
  // If the page is visible (user returned to the tab)
  if (document.visibilityState === 'visible') {
    const currentTime = Date.now();
    const inactiveTime = currentTime - lastActiveTime;
    
    // If the user has been inactive for longer than the threshold
    if (inactiveTime > INACTIVITY_THRESHOLD) {
      console.log('App was inactive, refreshing session...');
      await refreshSession();
    }
    
    // Update the active time
    updateLastActiveTime();
  }
};

// Refresh the Supabase session
const refreshSession = async () => {
  try {
    // First check if we have a session
    const { data: sessionData } = await supabase.auth.getSession();
    
    if (sessionData?.session) {
      // Try to refresh the session
      const { error } = await supabase.auth.refreshSession();
      
      if (error) {
        console.error('Error refreshing session:', error);
        return false;
      }
      
      return true;
    }
    return false;
  } catch (error) {
    console.error('Failed to refresh session:', error);
    return false;
  }
};

// Initialize the token refresh mechanism
export const initTokenRefresh = () => {
  if (typeof window === 'undefined') return;
  
  // Add visibility change listener
  document.addEventListener('visibilitychange', handleVisibilityChange);
  
  // Add user activity listeners
  const activityEvents = ['mousedown', 'keydown', 'touchstart', 'click'];
  activityEvents.forEach(eventType => {
    document.addEventListener(eventType, updateLastActiveTime, { passive: true });
  });
  
  // Set up periodic checks for session validity (every 4 minutes)
  // This helps ensure the session stays valid even during long periods of activity
  setInterval(async () => {
    if (document.visibilityState === 'visible') {
      const { data } = await supabase.auth.getSession();
      if (data?.session) {
        // If we have less than 5 minutes left on the session, refresh it
        const expiresAt = data.session.expires_at;
        if (expiresAt) {
          const expiresInMs = expiresAt * 1000 - Date.now();
          if (expiresInMs < 5 * 60 * 1000) {
            console.log('Session expiring soon, refreshing...');
            await refreshSession();
          }
        }
      }
    }
  }, 4 * 60 * 1000);
  
  // Initial check on page load
  refreshSession();
  
  return () => {
    // Cleanup function
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    activityEvents.forEach(eventType => {
      document.removeEventListener(eventType, updateLastActiveTime);
    });
  };
};

// Export the refresh function for manual use
export const manualRefreshSession = refreshSession;