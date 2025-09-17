import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { supabase, getCurrentUser, getProfile, signOut } from '../lib/supabase';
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
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    const initializeAuth = async () => {
      try {
        setIsLoading(true);
        const currentUser = await getCurrentUser();
        setUser(currentUser);

        if (currentUser) {
          try {
            const userProfile = await getProfile();
            setProfile(userProfile);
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
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        // Ensure loading state is turned off even if there are errors
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Set up listener for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_, session) => {
        setUser(session?.user ?? null);
        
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
  }, []);

  const handleSignOut = async () => {
    try {
      const { error } = await signOut();
      if (error) {
        console.error('Error signing out:', error);
        throw error;
      }
      setUser(null);
      setProfile(null);
    } catch (err) {
      console.error('Sign out process failed:', err);
      throw err;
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
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};