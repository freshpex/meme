import { createClient } from '@supabase/supabase-js';

// Replace these with your actual Supabase URL and anon key
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase URL or anon key. Check your environment variables.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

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
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const { data } = await supabase.auth.getSession();
  return data.session?.user || null;
};

export const getProfile = async () => {
  const user = await getCurrentUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }

  return data as Profile;
};

export const isAdmin = async () => {
  const profile = await getProfile();
  return profile?.role === 'admin';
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