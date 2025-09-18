# Supabase Storage Setup Guide for MemeVerse

## Required Storage Buckets

To ensure proper functioning of the MemeVerse application, you need to create the following storage buckets in your Supabase project:

1. `memes` - For storing meme images
2. `animations` - For storing animation files
3. `comics` - For storing comic book images

## How to Set Up Buckets

1. Log in to your Supabase dashboard
2. Go to the "Storage" section in the left sidebar
3. Click "Create bucket" button
4. For each bucket, create with the exact name specified above
5. Select the appropriate privacy settings (recommended: "Authenticated uploads only")

## Bucket Permissions

For security, set up the following bucket policies:

### For each bucket (memes, animations, comics):

1. **Upload Policy (Admin only):**
   ```sql
   ((bucket_id = 'memes' OR bucket_id = 'animations' OR bucket_id = 'comics') 
   AND auth.role() = 'authenticated' 
   AND (auth.uid() IN (SELECT id FROM auth.users WHERE raw_user_meta_data->>'role' = 'admin')))
   ```

2. **Download Policy (Public access):**
   ```sql
   ((bucket_id = 'memes' OR bucket_id = 'animations' OR bucket_id = 'comics'))
   ```

## Testing Storage Setup

To ensure your storage setup is working correctly:

1. Log in to the MemeVerse admin dashboard
2. Try uploading a test image in the Content Manager
3. If successful, you'll see the image URL in the database and it should display correctly in the application
4. If you encounter errors, check the browser console for detailed error messages

## Troubleshooting

If you encounter issues:

1. **Upload Errors:**
   - Verify your Supabase API keys are correctly set in your .env file
   - Check that the bucket names match exactly: 'memes', 'animations', 'comics'
   - Ensure the user role has appropriate permissions

2. **URL Access Errors:**
   - Verify public access policy is properly configured
   - Check network tab in browser developer tools for 403 errors