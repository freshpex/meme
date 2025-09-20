/**
 * Auth utilities with additional error handling and recovery
 * This file provides enhanced versions of the basic Supabase auth functions
 */
import { supabase } from './supabase';
import { clearAuthData, robustTokenRefresh } from './auth-helpers';

/**
 * Enhanced sign in with better error handling and recovery
 */
export const enhancedSignIn = async (email: string, password: string) => {
  // First, clear any existing auth data to prevent conflicts
  clearAuthData();
  
  try {
    // Attempt login with Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      console.error('Sign in error:', error);
      return { data, error, success: false };
    }
    
    if (!data?.session) {
      console.error('No session returned after sign in');
      return { 
        data, 
        error: new Error('No session returned'), 
        success: false 
      };
    }
    
    // Session validation check
    try {
      const { data: sessionCheck } = await supabase.auth.getSession();
      
      if (!sessionCheck.session) {
        // Try to refresh the session
        const { success } = await robustTokenRefresh();
        if (!success) {
          return { 
            data, 
            error: new Error('Session validation failed'), 
            success: false 
          };
        }
      }
    } catch (validationErr) {
      console.error('Session validation error:', validationErr);
      // Continue anyway, but log the error
    }
    
    return { data, error: null, success: true };
  } catch (err) {
    console.error('Unexpected error in enhanced sign in:', err);
    return { 
      data: null, 
      error: err instanceof Error ? err : new Error('Unknown error during sign in'),
      success: false
    };
  }
};

/**
 * Enhanced sign out with cleanup
 */
export const enhancedSignOut = async () => {
  try {
    // First try the normal sign out
    const { error } = await supabase.auth.signOut();
    
    // Always clear auth data regardless of API result
    clearAuthData();
    
    if (error) {
      console.error('Error during sign out:', error);
      return { error, success: false };
    }
    
    return { error: null, success: true };
  } catch (err) {
    console.error('Unexpected error during sign out:', err);
    
    // Still try to clear local data even if API call fails
    clearAuthData();
    
    return { 
      error: err instanceof Error ? err : new Error('Unknown error during sign out'),
      success: false
    };
  }
};

/**
 * Enhanced get current user with error recovery
 */
export const enhancedGetCurrentUser = async () => {
  try {
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Error getting session:', error);
      
      // Try to refresh the session
      const { success, session } = await robustTokenRefresh();
      if (success && session) {
        return session.user;
      }
      
      return null;
    }
    
    return data.session?.user || null;
  } catch (err) {
    console.error('Error in enhanced get current user:', err);
    return null;
  }
};
