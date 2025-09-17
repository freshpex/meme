# Fixing Supabase RLS and Authentication Issues

This guide explains how to fix the Row Level Security (RLS) issues and authentication problems in your MemeVerse app.

## Problem 1: Infinite Recursion in Profiles Policy

**Error:** `infinite recursion detected in policy for relation "profiles"`

This happens because there's a circular dependency in your policy. The policy is trying to check if the user is an admin by querying the profiles table, but that's the table the policy is protecting, causing an infinite loop.

## Problem 2: RLS Violation When Creating Profiles

**Error:** `new row violates row-level security policy for table "profiles"`

This happens because newly registered users don't have permission to create their own profile record.

## Solution

### Step 1: Run the SQL Fix Script

Execute the SQL in `database/fix_profiles_policies.sql` in your Supabase SQL Editor:

```sql
-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS profiles_select_policy ON profiles;
DROP POLICY IF EXISTS profiles_update_policy ON profiles;
DROP POLICY IF EXISTS profiles_insert_policy ON profiles;

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view profiles - Fixed to avoid recursion
CREATE POLICY profiles_select_policy ON public.profiles 
  FOR SELECT USING (
    auth.uid() = id OR -- Users can view their own profile
    auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin') -- Admins can view all profiles
  );

-- Create policy for users to update their own profile
CREATE POLICY profiles_update_policy ON public.profiles 
  FOR UPDATE USING (auth.uid() = id);

-- Create policy for newly registered users to insert their profile
CREATE POLICY profiles_insert_policy ON public.profiles 
  FOR INSERT WITH CHECK (auth.uid() = id);
```

### Step 2: Check Authentication Webhook Settings

If you're using a Supabase authentication webhook, make sure it's correctly configured. You might want to check your Supabase project settings:

1. Go to Authentication > URL Configuration
2. Make sure the Site URL is correct
3. Check that the redirect URLs include your application URLs

### Step 3: Set Up Admin Users

For creating admin users, you'll need to:

1. First, create a regular user through sign-up
2. Then use the SQL editor to update their role:

```sql
UPDATE profiles
SET role = 'admin'
WHERE id = 'USER_UUID';
```

Or directly via the Supabase dashboard under Authentication > Users > Select user > Edit metadata.

## Testing the Fix

After implementing these fixes:

1. Try registering a new user
2. Log in with that user
3. Check that the profile is created correctly
4. Verify that the user can access their profile page

If you still encounter issues, check the browser console for specific error messages and adjust the RLS policies accordingly.

## Additional Recommendations

1. **Add Error Handling:** Make sure your client code handles authentication errors gracefully.
2. **Use Supabase Auth Helpers:** Consider using Supabase's auth helpers for your framework.
3. **Check Deployment Environment:** Make sure environment variables are correctly set in your production environment.