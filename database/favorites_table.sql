-- Create favorites table
CREATE TABLE IF NOT EXISTS public.favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content_id TEXT NOT NULL,
    content_type TEXT NOT NULL CHECK (content_type IN ('meme', 'animation', 'comic')),
    title TEXT NOT NULL,
    thumbnail_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, content_id, content_type)
);

-- Set up RLS (Row Level Security) for favorites table
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- Allow users to view only their favorites
CREATE POLICY favorites_select_policy 
    ON public.favorites FOR SELECT 
    USING (auth.uid() = user_id);

-- Allow users to insert only their own favorites
CREATE POLICY favorites_insert_policy 
    ON public.favorites FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

-- Allow users to delete only their own favorites
CREATE POLICY favorites_delete_policy 
    ON public.favorites FOR DELETE 
    USING (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON public.favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_content ON public.favorites(content_id, content_type);