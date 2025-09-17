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