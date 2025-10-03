import { createContext, useContext, useEffect, useState, useRef } from 'react';
import type { ReactNode } from 'react';
import { supabase, getProfile, signOut as supabaseSignOut, setCachedAuthUser, getCachedAuthUser } from '../lib/supabase';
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
  const hasInitializedRef = useRef(false);

  // Initialize auth on mount - simple approach with better error handling
  useEffect(() => {
    let mounted = true;
    
    const initializeAuth = async () => {
      // Prevent double initialization
      if (initializingRef.current) {
        console.log('Auth initialization already in progress');
        return;
      }
      
      // If already initialized and we have user data, skip re-initialization
      if (hasInitializedRef.current && user) {
        console.log('Auth already initialized with valid user, skipping re-init');
        setIsLoading(false);
        return;
      }
      
      initializingRef.current = true;
      
      try {
        console.log('Initializing authentication...');
        
        // Get current session from Supabase with timeout protection
        const sessionPromise = supabase.auth.getSession();
        const timeoutPromise = new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('Session fetch timeout')), 10000)
        );
        
        const result = await Promise.race([sessionPromise, timeoutPromise]) as Awaited<typeof sessionPromise>;
        const { data, error } = result;
        
        if (error) {
          console.error('Error getting session:', error);
          // Don't clear cached user on error - might be temporary network issue
          const cachedAuthUser = getCachedAuthUser();
          if (cachedAuthUser && mounted) {
            // Use cached user and create fallback profile
            console.log('Using cached user due to session fetch error');
            setUser(cachedAuthUser);
            const fallbackProfile: Profile = {
              id: cachedAuthUser.id,
              email: cachedAuthUser.email || '',
              username: cachedAuthUser.user_metadata?.username || '',
              role: (cachedAuthUser.user_metadata?.role as 'admin' | 'user') || 'user',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };
            setProfile(fallbackProfile);
            setIsAdmin(fallbackProfile.role === 'admin');
            profileFetchedRef.current = true;
            hasInitializedRef.current = true;
          } else {
            setCachedAuthUser(null);
          }
          return;
        }
        
        if (data?.session && mounted) {
          console.log('Session found, user ID:', data.session.user.id);
          setUser(data.session.user);
          setCachedAuthUser(data.session.user);
          
          // Get profile data - use existing profile if fetch fails
          try {
            const userProfile = await getProfile(data.session.user);
            if (mounted) {
              if (userProfile) {
                setProfile(userProfile);
                setIsAdmin(userProfile.role === 'admin');
                profileFetchedRef.current = true;
                hasInitializedRef.current = true;
                console.log('Profile loaded, role:', userProfile.role);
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
                hasInitializedRef.current = true;
              }
            }
          } catch (profileError) {
            console.error('Error fetching profile:', profileError);
            // Don't fail auth if profile fetch fails - use existing profile or fallback
            if (mounted) {
              if (!profile) {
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
              }
              profileFetchedRef.current = true;
              hasInitializedRef.current = true;
            }
          }
        } else {
          console.log('No active session found');
          setCachedAuthUser(null);
          setUser(null);
          setProfile(null);
          setIsAdmin(false);
          profileFetchedRef.current = false;
          hasInitializedRef.current = true;
        }
      } catch (e) {
        console.error('Auth initialization error:', e);
        // On timeout or error, try to use cached user if available
        const cachedAuthUser = getCachedAuthUser();
        if (mounted && cachedAuthUser) {
          console.log('Using cached user due to initialization error');
          setUser(cachedAuthUser);
          if (!profile) {
            const fallbackProfile: Profile = {
              id: cachedAuthUser.id,
              email: cachedAuthUser.email || '',
              username: cachedAuthUser.user_metadata?.username || '',
              role: (cachedAuthUser.user_metadata?.role as 'admin' | 'user') || 'user',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };
            setProfile(fallbackProfile);
            setIsAdmin(fallbackProfile.role === 'admin');
          }
          profileFetchedRef.current = true;
          hasInitializedRef.current = true;
        } else if (mounted) {
          setCachedAuthUser(null);
          setUser(null);
          setProfile(null);
          setIsAdmin(false);
          profileFetchedRef.current = false;
          hasInitializedRef.current = true;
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
        
        console.log('Auth state changed:', event, session ? `User: ${session.user.id}` : 'No session');
        
        if (event === 'SIGNED_IN' && session) {
          setUser(session.user);
          setCachedAuthUser(session.user);
          
          // Get profile only if not already fetched or if this is a new sign-in
          if (!profileFetchedRef.current || event === 'SIGNED_IN') {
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
              // On error, use existing profile or create fallback
              if (mounted && !profile) {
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
          }
        } 
        else if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
          setIsAdmin(false);
          profileFetchedRef.current = false;
          hasInitializedRef.current = false;
          setCachedAuthUser(null);
        }
        else if (event === 'TOKEN_REFRESHED' && session) {
          // Supabase automatically refreshed the token, just update the user
          console.log('Token refreshed successfully');
          setUser(session.user);
          setCachedAuthUser(session.user);
          // Profile should still be valid, no need to refetch
        }
        else if (event === 'USER_UPDATED' && session) {
          setUser(session.user);
          setCachedAuthUser(session.user);
        }
        else if (event === 'INITIAL_SESSION' && session) {
          // This happens during initialization - don't refetch if we already have data
          console.log('Initial session loaded');
          if (!user || !profile) {
            setUser(session.user);
            setCachedAuthUser(session.user);
            
            if (!profileFetchedRef.current) {
              try {
                const userProfile = await getProfile(session.user);
                if (mounted && userProfile) {
                  setProfile(userProfile);
                  setIsAdmin(userProfile.role === 'admin');
                  profileFetchedRef.current = true;
                }
              } catch (err) {
                console.error('Error fetching profile on initial session:', err);
                // Use fallback profile
                if (mounted && !profile) {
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
      profileFetchedRef.current = false;
      hasInitializedRef.current = false;
    } catch (err) {
      console.error('Sign out error:', err);
      
      // Force clean up even if API call fails
      clearAuthData();
      setUser(null);
      setProfile(null);
      setIsAdmin(false);
      setCachedAuthUser(null);
      profileFetchedRef.current = false;
      hasInitializedRef.current = false;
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
