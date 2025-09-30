import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient, User } from '@supabase/supabase-js';

// Replace these with your actual Supabase URL and anon key
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase URL or anon key. Check your environment variables.');
}

// Create Supabase client with proper configuration to avoid CORS issues
// The key fix: use default fetch without credentials mode for most requests
// Session persistence is handled via localStorage, not cookies
const createSupabaseClient = () => createClient(supabaseUrl, supabaseAnonKey, {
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

const globalForSupabase = globalThis as unknown as {
  __memeverseSupabase?: SupabaseClient;
};

// Ensure only one instance exists - check if already created
if (!globalForSupabase.__memeverseSupabase) {
  globalForSupabase.__memeverseSupabase = createSupabaseClient();
}

export const supabase = globalForSupabase.__memeverseSupabase;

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

// Enhance getCurrentUser with better error handling
export const getCurrentUser = async () => {
  try {
    // Add timeout protection for session fetch (5 seconds)
    const sessionPromise = supabase.auth.getSession();
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Session fetch timeout')), 5000)
    );
    
    const result = await Promise.race([sessionPromise, timeoutPromise]) as Awaited<typeof sessionPromise>;
    const { data, error } = result;
    
    if (error) {
      console.error('Error getting session:', error);
      return cachedUser;
    }

    if (data?.session?.user) {
      cachedUser = data.session.user;
      return data.session.user;
    }
    
    return cachedUser;
  } catch (err) {
    console.error('Unexpected error in getCurrentUser:', err);
    // On unexpected error, return cached user if available
    return cachedUser;
  }
};

// Improved getProfile with more robust error handling and fallback
export const getProfile = async (sessionUser?: User) => {
  const user = sessionUser ?? await getCurrentUser();
  if (!user) return null;
  
  try {
    // Add timeout protection for profile fetch (5 seconds)
    const profilePromise = supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();
    
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Profile fetch timeout')), 5000)
    );
    
    const result = await Promise.race([profilePromise, timeoutPromise]) as Awaited<typeof profilePromise>;
    const { data, error } = result;
      
    if (error) {
      if (error.code && error.code !== 'PGRST116') { // PGRST116 is "no rows returned" error
        console.error('Error fetching profile:', error);
      }
      
      if (error.code === 'PGRST116' || error.message?.toLowerCase().includes('no rows')) {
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
        
        // Try to insert the profile using upsert to handle duplicates with timeout protection
        const upsertPromise = supabase
          .from('profiles')
          .upsert([defaultProfile], { onConflict: 'id' })
          .select()
          .maybeSingle();
        
        const upsertTimeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Profile upsert timeout')), 5000)
        );
        
        try {
          const upsertResult = await Promise.race([upsertPromise, upsertTimeoutPromise]) as Awaited<typeof upsertPromise>;
          const { error: insertError, data: insertedData } = upsertResult;
          
          if (insertError && insertError.code && insertError.code !== 'PGRST116') {
            console.error('Error creating default profile:', insertError);
          }
          
          return (insertedData as Profile) ?? defaultProfile;
        } catch (upsertErr) {
          console.error('Profile upsert failed or timed out:', upsertErr);
          // Return default profile even if upsert fails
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
  const { data: existingFav, error: existingError } = await supabase
    .from('favorites')
    .select('*')
    .eq('user_id', user.id)
    .eq('content_id', contentId)
    .eq('content_type', contentType)
    .maybeSingle();

  if (existingError && existingError.code && existingError.code !== 'PGRST116') {
    console.error('Error checking existing favorite:', existingError);
  }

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

  const { data, error } = await supabase
    .from('favorites')
    .select('id')
    .eq('user_id', user.id)
    .eq('content_id', contentId)
    .eq('content_type', contentType)
    .maybeSingle();

  if (error && error.code && error.code !== 'PGRST116') {
    console.error('Error checking favorite status:', error);
  }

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