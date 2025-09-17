-- Fix for infinite recursion in profiles policies

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS profiles_select_policy ON profiles;
DROP POLICY IF EXISTS profiles_update_policy ON profiles;
DROP POLICY IF EXISTS profiles_insert_policy ON profiles;

-- Create policy for users to view profiles (avoiding recursion)
CREATE POLICY profiles_select_policy ON public.profiles 
  FOR SELECT USING (
    auth.uid() = id OR -- Users can view their own profile
    auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin') -- Admins can view all profiles
  );

-- Create policy for users to update their own profile
CREATE POLICY profiles_update_policy ON public.profiles 
  FOR UPDATE USING (auth.uid() = id);

-- Create policy for users to insert their own profile
CREATE POLICY profiles_insert_policy ON public.profiles 
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Fix memes table policies
DROP POLICY IF EXISTS memes_insert_policy ON memes;
DROP POLICY IF EXISTS memes_update_policy ON memes;
DROP POLICY IF EXISTS memes_delete_policy ON memes;

CREATE POLICY memes_insert_policy ON public.memes 
  FOR INSERT WITH CHECK (
    auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin')
  );

CREATE POLICY memes_update_policy ON public.memes 
  FOR UPDATE USING (
    auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin')
  );

CREATE POLICY memes_delete_policy ON public.memes 
  FOR DELETE USING (
    auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin')
  );

-- Fix animations table policies
DROP POLICY IF EXISTS animations_insert_policy ON animations;
DROP POLICY IF EXISTS animations_update_policy ON animations;
DROP POLICY IF EXISTS animations_delete_policy ON animations;

CREATE POLICY animations_insert_policy ON public.animations 
  FOR INSERT WITH CHECK (
    auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin')
  );

CREATE POLICY animations_update_policy ON public.animations 
  FOR UPDATE USING (
    auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin')
  );

CREATE POLICY animations_delete_policy ON public.animations 
  FOR DELETE USING (
    auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin')
  );

-- Fix comics table policies
DROP POLICY IF EXISTS comics_insert_policy ON comics;
DROP POLICY IF EXISTS comics_update_policy ON comics;
DROP POLICY IF EXISTS comics_delete_policy ON comics;

CREATE POLICY comics_insert_policy ON public.comics 
  FOR INSERT WITH CHECK (
    auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin')
  );

CREATE POLICY comics_update_policy ON public.comics 
  FOR UPDATE USING (
    auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin')
  );

CREATE POLICY comics_delete_policy ON public.comics 
  FOR DELETE USING (
    auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin')
  );

-- Make sure admin users have the correct metadata
-- Replace 'YOUR-ADMIN-USER-ID' with your actual admin user ID
-- UPDATE auth.users
-- SET raw_user_meta_data = jsonb_set(raw_user_meta_data, '{role}', '"admin"')
-- WHERE id = 'YOUR-ADMIN-USER-ID';