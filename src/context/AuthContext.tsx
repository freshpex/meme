import { createContext, useContext, useEffect, useState, useRef } from 'react';
import type { ReactNode } from 'react';
import { supabase, getProfile, signOut as supabaseSignOut, setCachedAuthUser } from '../lib/supabase';
import type { Profile } from '../lib/supabase';
import { clearAuthData } from '../lib/auth-helpers';

type AuthContextType = {
  user: any | null;
  profile: Profile | null;
  isAdmin: boolean;
  isLoading: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const defaultAuthContext: AuthContextType = {
  user: null,
  profile: null,
  isAdmin: false,
  isLoading: true,
  signOut: async () => {},
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const initializingRef = useRef(false);
  const profileFetchedRef = useRef(false);

  // Initialize auth on mount - simplified without timeout race conditions
  useEffect(() => {
    let mounted = true;
    
    const initializeAuth = async () => {
      // Prevent double initialization
      if (initializingRef.current) {
        return;
      }
      
      initializingRef.current = true;
      
      try {
        // Get current session from Supabase - trust the library's own timeout handling
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error getting session:', error);
          setCachedAuthUser(null);
          if (mounted) {
            setUser(null);
            setProfile(null);
            setIsAdmin(false);
          }
          return;
        }
        
        if (data?.session && mounted) {
          setUser(data.session.user);
          setCachedAuthUser(data.session.user);
          
          // Get profile data - use fallback immediately if database fails
          try {
            const userProfile = await getProfile(data.session.user);
            if (mounted) {
              if (userProfile) {
                setProfile(userProfile);
                setIsAdmin(userProfile.role === 'admin');
                profileFetchedRef.current = true;
              } else {
                // Fallback to session metadata if profile unavailable
                const fallbackProfile: Profile = {
                  id: data.session.user.id,
                  email: data.session.user.email || '',
                  username: data.session.user.user_metadata?.username || '',
                  role: (data.session.user.user_metadata?.role as 'admin' | 'user') || 'user',
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                };
                setProfile(fallbackProfile);
                setIsAdmin(fallbackProfile.role === 'admin');
                profileFetchedRef.current = true;
              }
            }
          } catch (profileError) {
            console.error('Error fetching profile:', profileError);
            // Don't fail auth if profile fetch fails - use metadata instead
            if (mounted) {
              const fallbackProfile: Profile = {
                id: data.session.user.id,
                email: data.session.user.email || '',
                username: data.session.user.user_metadata?.username || '',
                role: (data.session.user.user_metadata?.role as 'admin' | 'user') || 'user',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              };
              setProfile(fallbackProfile);
              setIsAdmin(fallbackProfile.role === 'admin');
              profileFetchedRef.current = true;
            }
          }
        } else if (mounted) {
          setCachedAuthUser(null);
          setUser(null);
          setProfile(null);
          setIsAdmin(false);
          profileFetchedRef.current = false;
        }
      } catch (e) {
        console.error('Auth initialization error:', e);
        if (mounted) {
          setCachedAuthUser(null);
          setUser(null);
          setProfile(null);
          setIsAdmin(false);
          profileFetchedRef.current = false;
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
          initializingRef.current = false;
        }
      }
    };

    // Run auth initialization
    initializeAuth();

    // Set up listener for auth changes - Supabase handles token refresh automatically
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;
        
        if (event === 'SIGNED_IN' && session) {
          setUser(session.user);
          setCachedAuthUser(session.user);
          
          // Get profile only if not already fetched
          if (!profileFetchedRef.current) {
            try {
              const userProfile = await getProfile(session.user);
              if (mounted) {
                if (userProfile) {
                  setProfile(userProfile);
                  setIsAdmin(userProfile.role === 'admin');
                } else {
                  const fallbackProfile: Profile = {
                    id: session.user.id,
                    email: session.user.email || '',
                    username: session.user.user_metadata?.username || '',
                    role: (session.user.user_metadata?.role as 'admin' | 'user') || 'user',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                  };
                  setProfile(fallbackProfile);
                  setIsAdmin(fallbackProfile.role === 'admin');
                }
                profileFetchedRef.current = true;
              }
            } catch (err) {
              console.error('Error fetching profile after sign in:', err);
              if (mounted) {
                const fallbackProfile: Profile = {
                  id: session.user.id,
                  email: session.user.email || '',
                  username: session.user.user_metadata?.username || '',
                  role: (session.user.user_metadata?.role as 'admin' | 'user') || 'user',
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                };
                setProfile(fallbackProfile);
                setIsAdmin(fallbackProfile.role === 'admin');
                profileFetchedRef.current = true;
              }
            }
          }
        } 
        else if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
          setIsAdmin(false);
          profileFetchedRef.current = false;
          setCachedAuthUser(null);
        }
        else if (event === 'TOKEN_REFRESHED' && session) {
          // Supabase automatically refreshed the token, just update the user
          setUser(session.user);
          setCachedAuthUser(session.user);
          // Profile should still be valid, no need to refetch
        }
        else if (event === 'USER_UPDATED' && session) {
          setUser(session.user);
          setCachedAuthUser(session.user);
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
      setCachedAuthUser(null);
    } catch (err) {
      console.error('Sign out error:', err);
      
      // Force clean up even if API call fails
      clearAuthData();
      setUser(null);
      setProfile(null);
      setIsAdmin(false);
      setCachedAuthUser(null);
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
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.warn('useAuth was called outside of an AuthProvider. Returning default auth state.');
    return defaultAuthContext;
  }
  return context;
};

// Fast refresh warning can be ignored - this pattern of exporting both
// the provider and hook together is intentional and commonly used
