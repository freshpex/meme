import { createClient } from '@supabase/supabase-js';
import type { User } from '@supabase/supabase-js';

// Replace these with your actual Supabase URL and anon key
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase URL or anon key. Check your environment variables.');
}

// Create Supabase client with proper configuration to avoid CORS issues
// The key fix: use default fetch without credentials mode for most requests
// Session persistence is handled via localStorage, not cookies
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    // Use localStorage for session persistence (default behavior)
    // This avoids the need for credentials: 'include' on every request
    storageKey: 'sb-auth-token',
  },
  global: {
    // Use standard fetch without forcing credentials mode
    // This prevents CORS issues with wildcard headers
    headers: {
      'X-Client-Info': 'supabase-js-web',
    },
  },
});

let cachedUser: User | null = null;

export const setCachedAuthUser = (user: User | null) => {
  cachedUser = user;
};

export const getCachedAuthUser = () => cachedUser;

// Define types for our database tables
export type Meme = {
  id: string;
  title: string;
  image_url: string;
  alt_text?: string;
  category: string;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type Animation = {
  id: string;
  title: string;
  animation_url: string;
  thumbnail_url: string;
  duration: number;
  category: string;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type ComicBook = {
  id: string;
  title: string;
  cover_url: string;
  pages: number;
  author: string;
  category: string;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type News = {
  id: string;
  title: string;
  content: string;
  image_url: string;
  author: string;
  category: string;
  tags: string[];
  published_date: string;
  created_at: string;
  updated_at: string;
};

export type Movie = {
  id: string;
  title: string;
  poster_url: string;
  trailer_url?: string;
  director: string;
  genre: string;
  release_year: number;
  rating?: number;
  description?: string;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type Series = {
  id: string;
  title: string;
  poster_url: string;
  trailer_url?: string;
  creator: string;
  genre: string;
  seasons: number;
  status: 'ongoing' | 'completed' | 'cancelled' | 'upcoming';
  description?: string;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type Anime = {
  id: string;
  title: string;
  poster_url: string;
  trailer_url?: string;
  studio: string;
  genre: string;
  episodes: number;
  status: 'ongoing' | 'completed' | 'upcoming';
  description?: string;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type Profile = {
  id: string;
  username?: string;
  email: string;
  role: 'admin' | 'user';
  created_at: string;
  updated_at: string;
};

// Authentication helper functions
export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};

export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Supabase sign out error:', error);
    }
    return { error };
  } catch (err) {
    console.error('Unexpected error during sign out:', err);
    return { error: err as Error };
  }
};

// Add connection check function
export const checkSupabaseConnection = async () => {
  try {
    const { error } = await supabase.auth.getSession();
    return { isConnected: !error, error };
  } catch (err) {
    console.error('Supabase connection check failed:', err);
    return { isConnected: false, error: err };
  }
};

// Enhance getCurrentUser with better error handling and timeout
export const getCurrentUser = async () => {
  try {
    // Add timeout to prevent hanging
    const sessionPromise = supabase.auth.getSession();
    const timeoutPromise = new Promise<{ timedOut: true }>((resolve) => 
      setTimeout(() => resolve({ timedOut: true }), 20000)
    );
    
    const result = await Promise.race([
      sessionPromise,
      timeoutPromise
    ]);

    if ('timedOut' in result) {
      console.warn('Session fetch timed out, falling back to cached user');
      return cachedUser;
    }

    const { data, error } = result as Awaited<ReturnType<typeof supabase.auth.getSession>>;
    
    if (error) {
      console.error('Error getting session:', error);
      return cachedUser;
    }

    if (data.session?.user) {
      cachedUser = data.session.user;
    }
    
    return data.session?.user || cachedUser;
  } catch (err) {
    console.error('Unexpected error in getCurrentUser:', err);
    // On unexpected error, return cached user if available
    return cachedUser;
  }
};

// Improved getProfile with more robust error handling and timeout
export const getProfile = async (sessionUser?: User) => {
  const user = sessionUser ?? await getCurrentUser();
  if (!user) return null;
  
  try {
    // Add timeout to profile fetch to prevent hanging
    const profilePromise = supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Profile fetch timeout')), 5000)
    );
    
    const { data, error } = await Promise.race([
      profilePromise,
      timeoutPromise
    ]) as Awaited<typeof profilePromise>;
      
    if (error) {
      if (error.code !== 'PGRST116') { // PGRST116 is "no rows returned" error
        console.error('Error fetching profile:', error);
      }
      
      if (error.code === 'PGRST116') { // Only create a new profile if it doesn't exist
        // Create a default profile without trying to access auth.users (which requires special permission)
        const defaultProfile: Profile = {
          id: user.id,
          email: user.email || '',
          username: user.user_metadata?.username || '',
          // Use the user metadata from the session user object directly
          role: (user.user_metadata?.role as 'admin' | 'user') || 'user',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        // Try to insert the profile using upsert to handle duplicates
        try {
          const insertPromise = supabase
            .from('profiles')
            .upsert([defaultProfile], { onConflict: 'id' })
            .select()
            .single();
          
          const insertTimeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Profile insert timeout')), 5000)
          );
          
          const { error: insertError, data: insertedData } = await Promise.race([
            insertPromise,
            insertTimeoutPromise
          ]) as Awaited<typeof insertPromise>;
            
          if (insertError) {
            console.error('Error creating default profile:', insertError);
            // If we get an error here, return the default profile anyway
            return defaultProfile;
          }
          
          return insertedData as Profile;
        } catch (insertErr) {
          console.error('Profile insert timed out or failed:', insertErr);
          return defaultProfile;
        }
      }
      
      // For other errors, return a fallback profile from user metadata
      return {
        id: user.id,
        email: user.email || '',
        username: user.user_metadata?.username || '',
        role: (user.user_metadata?.role as 'admin' | 'user') || 'user',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }
    
    if (data) {
      return data as Profile;
    }
    
    return null;
  } catch (err) {
    console.error('Unexpected error in getProfile:', err);
    // Even if there's an error, return a fallback profile
    return {
      id: user.id,
      email: user.email || '',
      username: user.user_metadata?.username || '',
      role: (user.user_metadata?.role as 'admin' | 'user') || 'user',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }
};

// Updated to check the user metadata from the session to avoid permission issues
export const isAdmin = async () => {
  const user = await getCurrentUser();
  if (!user) return false;
  
  // Get role directly from user session metadata
  const userMetadata = user.user_metadata || {};
  return userMetadata.role === 'admin';
};

// Favorites helper functions
export const addFavorite = async (contentId: string, contentType: 'meme' | 'animation' | 'comic', title: string, thumbnailUrl: string) => {
  const user = await getCurrentUser();
  if (!user) return { error: new Error('User not authenticated') };

  // Check if already in favorites
  const { data: existingFav } = await supabase
    .from('favorites')
    .select('*')
    .eq('user_id', user.id)
    .eq('content_id', contentId)
    .eq('content_type', contentType)
    .single();

  if (existingFav) {
    return { data: existingFav, error: null };
  }

  const { data, error } = await supabase
    .from('favorites')
    .insert({
      user_id: user.id,
      content_id: contentId,
      content_type: contentType,
      title,
      thumbnail_url: thumbnailUrl,
    })
    .select()
    .single();

  return { data, error };
};

export const removeFavorite = async (contentId: string, contentType: 'meme' | 'animation' | 'comic') => {
  const user = await getCurrentUser();
  if (!user) return { error: new Error('User not authenticated') };

  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('user_id', user.id)
    .eq('content_id', contentId)
    .eq('content_type', contentType);

  return { error };
};

export const checkIsFavorite = async (contentId: string, contentType: 'meme' | 'animation' | 'comic') => {
  const user = await getCurrentUser();
  if (!user) return false;

  const { data } = await supabase
    .from('favorites')
    .select('id')
    .eq('user_id', user.id)
    .eq('content_id', contentId)
    .eq('content_type', contentType)
    .single();

  return !!data;
};

export const getFavorites = async () => {
  const user = await getCurrentUser();
  if (!user) return { data: [], error: new Error('User not authenticated') };

  const { data, error } = await supabase
    .from('favorites')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return { data, error };
};