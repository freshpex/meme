-- SQL schema for new content types: News, Movies, TV Series, and Anime
-- Execute these in your Supabase SQL Editor to create the new tables

-- =====================================================
-- NEWS TABLE
-- =====================================================
CREATE TABLE public.news (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT NOT NULL,
  author TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  published_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;

-- Create policies for news
CREATE POLICY news_select_policy ON public.news FOR SELECT USING (true);

CREATE POLICY news_insert_policy ON public.news 
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY news_update_policy ON public.news 
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY news_delete_policy ON public.news 
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Create indexes for news
CREATE INDEX idx_news_category ON public.news(category);
CREATE INDEX idx_news_tags ON public.news USING GIN(tags);
CREATE INDEX idx_news_author ON public.news(author);
CREATE INDEX idx_news_published_date ON public.news(published_date);

-- =====================================================
-- MOVIES TABLE
-- =====================================================
CREATE TABLE public.movies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  poster_url TEXT NOT NULL,
  trailer_url TEXT,
  director TEXT NOT NULL,
  genre TEXT NOT NULL,
  release_year INTEGER NOT NULL,
  rating DECIMAL(3,1) CHECK (rating >= 0 AND rating <= 10),
  description TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.movies ENABLE ROW LEVEL SECURITY;

-- Create policies for movies
CREATE POLICY movies_select_policy ON public.movies FOR SELECT USING (true);

CREATE POLICY movies_insert_policy ON public.movies 
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY movies_update_policy ON public.movies 
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY movies_delete_policy ON public.movies 
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Create indexes for movies
CREATE INDEX idx_movies_genre ON public.movies(genre);
CREATE INDEX idx_movies_tags ON public.movies USING GIN(tags);
CREATE INDEX idx_movies_director ON public.movies(director);
CREATE INDEX idx_movies_release_year ON public.movies(release_year);
CREATE INDEX idx_movies_rating ON public.movies(rating);

-- =====================================================
-- TV SERIES TABLE
-- =====================================================
CREATE TABLE public.series (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  poster_url TEXT NOT NULL,
  trailer_url TEXT,
  creator TEXT NOT NULL,
  genre TEXT NOT NULL,
  seasons INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL CHECK (status IN ('ongoing', 'completed', 'cancelled', 'upcoming')),
  description TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.series ENABLE ROW LEVEL SECURITY;

-- Create policies for series
CREATE POLICY series_select_policy ON public.series FOR SELECT USING (true);

CREATE POLICY series_insert_policy ON public.series 
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY series_update_policy ON public.series 
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY series_delete_policy ON public.series 
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Create indexes for series
CREATE INDEX idx_series_genre ON public.series(genre);
CREATE INDEX idx_series_tags ON public.series USING GIN(tags);
CREATE INDEX idx_series_creator ON public.series(creator);
CREATE INDEX idx_series_status ON public.series(status);
CREATE INDEX idx_series_seasons ON public.series(seasons);

-- =====================================================
-- ANIME TABLE
-- =====================================================
CREATE TABLE public.anime (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  poster_url TEXT NOT NULL,
  trailer_url TEXT,
  studio TEXT NOT NULL,
  genre TEXT NOT NULL,
  episodes INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL CHECK (status IN ('ongoing', 'completed', 'upcoming')),
  description TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.anime ENABLE ROW LEVEL SECURITY;

-- Create policies for anime
CREATE POLICY anime_select_policy ON public.anime FOR SELECT USING (true);

CREATE POLICY anime_insert_policy ON public.anime 
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY anime_update_policy ON public.anime 
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY anime_delete_policy ON public.anime 
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Create indexes for anime
CREATE INDEX idx_anime_genre ON public.anime(genre);
CREATE INDEX idx_anime_tags ON public.anime USING GIN(tags);
CREATE INDEX idx_anime_studio ON public.anime(studio);
CREATE INDEX idx_anime_status ON public.anime(status);
CREATE INDEX idx_anime_episodes ON public.anime(episodes);

-- =====================================================
-- UPDATE EXISTING TRIGGERS FOR NEW TABLES
-- =====================================================

-- Add updated_at triggers for new tables
CREATE TRIGGER update_news_updated_at
BEFORE UPDATE ON news
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_movies_updated_at
BEFORE UPDATE ON movies
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_series_updated_at
BEFORE UPDATE ON series
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_anime_updated_at
BEFORE UPDATE ON anime
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- STORAGE BUCKET POLICIES
-- =====================================================

-- Note: Create these storage buckets in Supabase Dashboard:
-- 1. news (for news article images)
-- 2. movies (for movie posters and trailers)
-- 3. series (for TV series posters and trailers)  
-- 4. anime (for anime posters and trailers)

-- Storage policies for news bucket
-- Run these in SQL Editor after creating the 'news' bucket:
/*
CREATE POLICY "Public read access for news" ON storage.objects
  FOR SELECT USING (bucket_id = 'news');

CREATE POLICY "Admin upload access for news" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'news' AND
    auth.role() = 'authenticated' AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );
*/

-- Storage policies for movies bucket
-- Run these in SQL Editor after creating the 'movies' bucket:
/*
CREATE POLICY "Public read access for movies" ON storage.objects
  FOR SELECT USING (bucket_id = 'movies');

CREATE POLICY "Admin upload access for movies" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'movies' AND
    auth.role() = 'authenticated' AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );
*/

-- Storage policies for series bucket
-- Run these in SQL Editor after creating the 'series' bucket:
/*
CREATE POLICY "Public read access for series" ON storage.objects
  FOR SELECT USING (bucket_id = 'series');

CREATE POLICY "Admin upload access for series" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'series' AND
    auth.role() = 'authenticated' AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );
*/

-- Storage policies for anime bucket
-- Run these in SQL Editor after creating the 'anime' bucket:
/*
CREATE POLICY "Public read access for anime" ON storage.objects
  FOR SELECT USING (bucket_id = 'anime');

CREATE POLICY "Admin upload access for anime" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'anime' AND
    auth.role() = 'authenticated' AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );
*/