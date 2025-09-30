import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { supabase, getProfile, signOut as supabaseSignOut } from '../lib/supabase';
import type { Profile } from '../lib/supabase';
import { clearAuthData } from '../lib/auth-helpers';
import { initTokenRefresh, manualRefreshSession } from '../lib/token-refresh';

type AuthContextType = {
  user: any | null;
  profile: Profile | null;
  isAdmin: boolean;
  isLoading: boolean;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Initialize token refresh mechanism
  useEffect(() => {
    // Initialize token refresh on mount
    const cleanup = initTokenRefresh();
    return cleanup;
  }, []);

  // Initialize auth on first load
  useEffect(() => {
    let mounted = true;
    
    const initializeAuth = async () => {
      try {
        // Get current session from Supabase
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error getting session:', error);
          return;
        }
        
        if (data?.session && mounted) {
          setUser(data.session.user);
          
          // Get profile data
          const userProfile = await getProfile();
          if (userProfile && mounted) {
            setProfile(userProfile);
            setIsAdmin(userProfile.role === 'admin');
          }
        }
      } catch (e) {
        console.error('Auth initialization error:', e);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    // Run auth initialization
    initializeAuth();

    // Set up listener for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;
        
        if (event === 'SIGNED_IN' && session) {
          setUser(session.user);
          
          // Get profile
          const userProfile = await getProfile();
          if (userProfile && mounted) {
            setProfile(userProfile);
            setIsAdmin(userProfile.role === 'admin');
          }
        } 
        else if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
          setIsAdmin(false);
        }
      }
    );

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    try {
      // Sign out with Supabase
      await supabaseSignOut();
      
      // Clear stored tokens
      clearAuthData();
      
      // Update state
      setUser(null);
      setProfile(null);
      setIsAdmin(false);
    } catch (err) {
      console.error('Sign out error:', err);
      
      // Force clean up even if API call fails
      clearAuthData();
      setUser(null);
      setProfile(null);
      setIsAdmin(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        isLoading,
        signOut: handleSignOut,
        refreshSession: manualRefreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
