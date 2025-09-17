# MemeVerse: Fixing Infinite Recursion in Supabase RLS Policies

## Overview of the Issue

The application was experiencing an infinite recursion error in the Supabase Row Level Security (RLS) policies. This occurred because the profiles table policies were referencing the profiles table itself in admin role checks, creating a circular dependency:

```
infinite recursion detected in policy for relation "profiles"
```

## Root Cause Analysis

When a policy for the `profiles` table tries to check if the current user is an admin by querying the `profiles` table itself, it creates a circular reference:

1. The application tries to read from the `profiles` table
2. The RLS policy for `profiles` activates and checks if the user is an admin
3. To check admin status, it queries the `profiles` table again
4. This triggers the RLS policy again, creating an infinite loop

## Step-by-Step Fix

### 1. Change Admin Role Check Approach

The key fix is to change how we check for admin roles:

**Old approach (causes recursion):**
```sql
auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
```

**New approach (avoids recursion):**
```sql
auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin')
```

This change means we're now checking the user metadata in the `auth.users` table instead of querying the `profiles` table, which breaks the circular dependency.

### 2. Update All RLS Policies

We've updated RLS policies for all tables:
- profiles
- memes
- animations
- comics
- favorites

The fix_profile_policies.sql file contains all the updated policies.

### 3. Update User Registration Flow

We've ensured that our registration flow properly sets:
- User metadata with role information
- Creates corresponding profile record

### 4. Update isAdmin Helper Function

The `isAdmin` function in supabase.ts has been updated to check the user metadata directly:

```typescript
export const isAdmin = async () => {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return false;
  
  const userMetadata = data.user.user_metadata || {};
  return userMetadata.role === 'admin';
};
```

## How to Apply This Fix to Your Supabase Instance

1. Login to your Supabase dashboard
2. Navigate to the SQL Editor
3. Open a new query
4. Copy and paste the contents of the `fix_profile_policies.sql` file
5. Execute the query
6. Check that your admin user has the appropriate role metadata:
   ```sql
   SELECT id, raw_user_meta_data FROM auth.users WHERE id = 'YOUR_ADMIN_USER_ID';
   ```
7. If needed, update your admin user's metadata:
   ```sql
   UPDATE auth.users
   SET raw_user_meta_data = jsonb_set(raw_user_meta_data, '{role}', '"admin"')
   WHERE id = 'YOUR_ADMIN_USER_ID';
   ```

## Documentation Updates

We've updated several documentation files to reflect these changes:

1. `database/migration_guide.md`: Updated with proper RLS policy patterns and admin setup instructions
2. `database/supabase_setup_guide.md`: New file with detailed instructions for fixing RLS issues
3. `database/fix_profile_policies.sql`: SQL script to apply all policy changes at once

## Testing the Fix

After applying these changes:

1. Log in as an admin user
2. Verify you can access the profile page without infinite loading
3. Verify you can perform admin actions (add/edit/delete content)
4. Test with a regular user account to ensure they can access only their own profile

## Long-Term Prevention

To prevent similar issues in the future:

1. Always avoid circular references in RLS policies
2. Store role information in both user metadata and profile record
3. Use the auth.users table for role checks in RLS policies
4. Test RLS policies thoroughly with different user roles

This comprehensive fix ensures your application will avoid infinite recursion issues while maintaining proper security through Row Level Security.