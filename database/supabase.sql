CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'user')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Set up Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view their own profile
CREATE POLICY profiles_select_policy ON public.profiles 
  FOR SELECT USING (auth.uid() = id OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Create policy for users to update their own profile
CREATE POLICY profiles_update_policy ON public.profiles 
  FOR UPDATE USING (auth.uid() = id);

-- Create indexes
CREATE INDEX idx_profiles_role ON public.profiles(role);


-- Create memes table
CREATE TABLE public.memes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  image_url TEXT NOT NULL,
  alt_text TEXT,
  category TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.memes ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY memes_select_policy ON public.memes FOR SELECT USING (true);

CREATE POLICY memes_insert_policy ON public.memes 
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY memes_update_policy ON public.memes 
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY memes_delete_policy ON public.memes 
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Create indexes
CREATE INDEX idx_memes_category ON public.memes(category);
CREATE INDEX idx_memes_tags ON public.memes USING GIN(tags);


-- Create animations table
CREATE TABLE public.animations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  animation_url TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL,
  duration INTEGER,
  category TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.animations ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY animations_select_policy ON public.animations FOR SELECT USING (true);

CREATE POLICY animations_insert_policy ON public.animations 
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY animations_update_policy ON public.animations 
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY animations_delete_policy ON public.animations 
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Create indexes
CREATE INDEX idx_animations_category ON public.animations(category);
CREATE INDEX idx_animations_tags ON public.animations USING GIN(tags);


-- Create comics table
CREATE TABLE public.comics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  cover_url TEXT NOT NULL,
  pages INTEGER NOT NULL,
  author TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.comics ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY comics_select_policy ON public.comics FOR SELECT USING (true);

CREATE POLICY comics_insert_policy ON public.comics 
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY comics_update_policy ON public.comics 
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY comics_delete_policy ON public.comics 
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Create indexes
CREATE INDEX idx_comics_category ON public.comics(category);
CREATE INDEX idx_comics_tags ON public.comics USING GIN(tags);
CREATE INDEX idx_comics_author ON public.comics(author);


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


-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all relevant tables
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_memes_updated_at
BEFORE UPDATE ON memes
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_animations_updated_at
BEFORE UPDATE ON animations
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comics_updated_at
BEFORE UPDATE ON comics
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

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