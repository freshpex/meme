# Fixing Profile Loading and Infinite Recursion Issues

There are two major issues that need to be fixed:

## Issue 1: Permission Denied for auth.users Table

The error `permission denied for table users` is occurring because the RLS policies are trying to access the `auth.users` table, but your Supabase client doesn't have permission to access this table directly.

## Issue 2: Infinite Recursion in RLS Policies

The profile page keeps loading indefinitely because of an infinite recursion in the Row Level Security (RLS) policies. This happens when the policies reference the profiles table itself in a circular way.

## How to Fix These Issues

### Step 1: Apply the SQL Fixes

1. Go to your Supabase dashboard and open the SQL Editor
2. Copy the contents of `database/fix_profile_policies.sql`
3. Paste it into a new SQL query
4. Execute the query

This will update all your RLS policies to avoid both infinite recursion and direct auth.users access issues.

### Step 2: Set Admin User Metadata

You need to set the role in the user metadata for admin users:

1. Get your admin user's UUID from the Supabase Authentication dashboard
2. Run the following SQL in the SQL Editor (replacing `YOUR-ADMIN-USER-ID` with the actual UUID):

```sql
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(raw_user_meta_data, '{role}', '"admin"')
WHERE id = 'YOUR-ADMIN-USER-ID';
```

### Step 3: Clear Local Storage and Cache

1. In your browser, open Developer Tools (F12)
2. Go to Application → Storage → Local Storage
3. Clear the local storage for your app
4. Clear your browser cache
5. Try logging in again

### Step 4: Check Your Code Changes

The code has been updated to:
- Avoid directly accessing the auth.users table
- Handle permission errors gracefully
- Get user metadata directly from the session

## Why This Solution Works

1. We've changed how we check for admin privileges by using the user metadata from the current session instead of querying auth.users
2. We've modified RLS policies to avoid circular references
3. We've made the profile creation process more resilient to errors

## Verifying the Fix

After applying these changes:
1. Login to your application
2. You should be redirected to your profile page and it should load properly
3. Check the browser console - there should be no permission errors
4. Admin features should work for users with admin role in their metadata