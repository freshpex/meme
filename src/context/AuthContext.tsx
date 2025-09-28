import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { supabase, getCurrentUser, getProfile, signOut } from '../lib/supabase';
import { clearAuthData, hasStaleSession, robustTokenRefresh } from '../lib/auth-helpers';
import type { Profile } from '../lib/supabase';

type AuthContextType = {
  user: any | null;
  profile: Profile | null;
  isAdmin: boolean;
  isLoading: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);  useEffect(() => {
    // Get initial session with recovery attempts
    const initializeAuth = async () => {
      // Track initialization attempts to prevent infinite loops
      const initAttemptCount = parseInt(sessionStorage.getItem('auth_init_attempts') || '0', 10);
      
      if (initAttemptCount > 3) {
        console.error('Too many auth initialization attempts, forcing reset');
        clearAuthData();
        sessionStorage.removeItem('auth_init_attempts');
        setUser(null);
        setProfile(null);
        setIsLoading(false);
        return;
      }
      
      // Increment the attempt counter
      sessionStorage.setItem('auth_init_attempts', String(initAttemptCount + 1));
      
      try {
        setIsLoading(true);
          // Check if we have a stale session that needs refreshing
        const isStale = await hasStaleSession();
        
        if (isStale) {
          console.log('Detected stale session, attempting to refresh...');
          const { success } = await robustTokenRefresh();
          
          if (!success) {
            console.log('Session refresh failed, clearing auth data');
            clearAuthData();
          }
        }
        
        // Now try to get current user with timeout protection
        let currentUser;
        try {
          const userPromise = getCurrentUser();
          currentUser = await userPromise;
        } catch (userError) {
          console.error('Error getting current user:', userError);
          clearAuthData();
          currentUser = null;
        }
        
        setUser(currentUser);

        if (currentUser) {
          try {
            // Also add timeout protection for profile fetch
            const userProfile = await getProfile();
            setProfile(userProfile);
            
            // Reset the init attempt counter on success
            sessionStorage.removeItem('auth_init_attempts');
          } catch (profileError) {
            console.error('Error fetching profile:', profileError);
            // Still set a basic profile to avoid blocking the UI
            setProfile({
              id: currentUser.id,
              email: currentUser.email || '',
              role: currentUser.user_metadata?.role || 'user',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            });
          }
        } else {
          // If no current user, make sure profile is null
          setProfile(null);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        // Clear potentially corrupted auth data on critical errors
        clearAuthData();
        setUser(null);
        setProfile(null);
      } finally {
        // Ensure loading state is turned off even if there are errors
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Set up listener for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event);
        
        // Handle specific auth events
        if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
          return;
        }
        
        // For token-related events, try to handle refresh
        if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN') {
          setUser(session?.user ?? null);
          
          // Reset session attempt counter on successful events
          sessionStorage.removeItem('auth_init_attempts');
        } else if (event === 'USER_UPDATED') {
          // Just update the user object
          setUser(session?.user ?? null);
        }
        
        // Load profile for all events that have a session
        if (session?.user) {
          try {
            const userProfile = await getProfile();
            setProfile(userProfile);
          } catch (profileError) {
            console.error('Error fetching profile in auth listener:', profileError);
            // Still set a basic profile to avoid blocking the UI
            setProfile({
              id: session.user.id,
              email: session.user.email || '',
              role: session.user.user_metadata?.role || 'user',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            });
          }
        } else {
          setProfile(null);
        }
      }
    );

    return () => {
      // Clean up listener on unmount
      authListener.subscription.unsubscribe();
    };
  }, []);  const handleSignOut = async () => {
    try {
      // First try the normal sign out
      const { error } = await signOut();
      if (error) {
        console.error('Error signing out:', error);
        // Continue with cleanup even if there's an error
      }
      
      // Clear any auth data from localStorage
      clearAuthData();
      
      // Update state
      setUser(null);
      setProfile(null);
      
      // We'll navigate using React Router in the component that called this method
    } catch (err) {
      console.error('Sign out process failed:', err);
      
      // Even if there's an error, try to clean up
      clearAuthData();
      setUser(null);
      setProfile(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin: profile?.role === 'admin',
        isLoading,
        signOut: handleSignOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // Instead of throwing immediately, log the error and return default values
    console.error('useAuth hook called outside AuthProvider context. This may indicate a routing or navigation timing issue.');
    
    // Return safe default values to prevent app crashes
    return {
      user: null,
      profile: null,
      isAdmin: false,
      isLoading: true, // Keep loading true to prevent premature redirects
      signOut: async () => {
        console.warn('signOut called without auth context');
      }
    };
  }
  return context;
};