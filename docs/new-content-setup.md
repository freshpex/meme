# New Content Types Setup Guide

This guide will help you set up the new content types (News, Movies, TV Series, and Anime) in your MemeVerse application.

## Overview

The MemeVerse application now supports 7 content types:
- **Memes** (existing)
- **Animations** (existing) 
- **Comics** (existing)
- **News** (new)
- **Movies** (new)
- **TV Series** (new) 
- **Anime** (new)

## Setup Instructions

### Step 1: Database Tables

1. Open your Supabase Dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `database/new-content-types.sql`
4. Execute the SQL to create:
   - `news` table with policies and indexes
   - `movies` table with policies and indexes
   - `series` table with policies and indexes
   - `anime` table with policies and indexes

### Step 2: Storage Buckets

#### Option A: Using the Setup Script (Recommended)

1. Ensure you have your Supabase service role key in your `.env` file:
   ```
   VITE_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
   ```

2. Run the setup script:
   ```bash
   npm run setup:buckets
   ```

#### Option B: Manual Setup

1. Go to Supabase Dashboard > Storage
2. Create the following buckets with these settings:
   - **Bucket Name**: `news`
     - Public: ✅ Yes
     - File size limit: 10MB
     - Allowed MIME types: `image/*`
   
   - **Bucket Name**: `movies` 
     - Public: ✅ Yes
     - File size limit: 10MB
     - Allowed MIME types: `image/*`
   
   - **Bucket Name**: `series`
     - Public: ✅ Yes  
     - File size limit: 10MB
     - Allowed MIME types: `image/*`
   
   - **Bucket Name**: `anime`
     - Public: ✅ Yes
     - File size limit: 10MB
     - Allowed MIME types: `image/*`

### Step 3: Storage Policies

If you created buckets manually, you'll need to add storage policies. In the SQL Editor, run:

```sql
-- Storage policies for news bucket
CREATE POLICY "Public read access for news" ON storage.objects
  FOR SELECT USING (bucket_id = 'news');

CREATE POLICY "Admin upload access for news" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'news' AND
    auth.role() = 'authenticated' AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Storage policies for movies bucket  
CREATE POLICY "Public read access for movies" ON storage.objects
  FOR SELECT USING (bucket_id = 'movies');

CREATE POLICY "Admin upload access for movies" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'movies' AND
    auth.role() = 'authenticated' AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Storage policies for series bucket
CREATE POLICY "Public read access for series" ON storage.objects
  FOR SELECT USING (bucket_id = 'series');

CREATE POLICY "Admin upload access for series" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'series' AND
    auth.role() = 'authenticated' AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Storage policies for anime bucket
CREATE POLICY "Public read access for anime" ON storage.objects
  FOR SELECT USING (bucket_id = 'anime');

CREATE POLICY "Admin upload access for anime" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'anime' AND
    auth.role() = 'authenticated' AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );
```

## Content Type Details

### News
- **Purpose**: News articles and blog posts
- **Required Fields**: Title, Author, Category, Content, Image
- **Optional Fields**: Published Date, Tags
- **Categories**: Technology, Entertainment, Sports, Politics, Science, Health, Business

### Movies  
- **Purpose**: Movie database with posters and information
- **Required Fields**: Title, Director, Genre, Release Year, Poster Image
- **Optional Fields**: Rating (0-10), Trailer URL, Description, Tags
- **Genres**: Action, Comedy, Drama, Horror, Romance, Sci-Fi, Thriller, Adventure

### TV Series
- **Purpose**: Television series database
- **Required Fields**: Title, Creator, Genre, Seasons, Status, Poster Image  
- **Optional Fields**: Trailer URL, Description, Tags
- **Status Options**: ongoing, completed, cancelled, upcoming
- **Genres**: Drama, Comedy, Action, Crime, Mystery, Romance, Sci-Fi, Fantasy

### Anime
- **Purpose**: Anime series and movies database
- **Required Fields**: Title, Studio, Genre, Episodes, Status, Poster Image
- **Optional Fields**: Trailer URL, Description, Tags  
- **Status Options**: ongoing, completed, upcoming
- **Genres**: Shonen, Seinen, Shoujo, Josei, Isekai, Mecha, Romance, Horror

## Admin Dashboard Features

### Enhanced Mobile Experience
- ✅ Responsive design for all screen sizes
- ✅ Touch-friendly buttons and interactions
- ✅ Optimized spacing and typography
- ✅ Horizontal scrolling tab navigation
- ✅ Improved modal layouts for mobile

### File Upload Improvements
- ✅ Drag & drop file upload
- ✅ Image preview with progress indicator
- ✅ File size validation (10MB limit)
- ✅ Upload timeout protection (30 seconds)
- ✅ Better error messaging
- ✅ Upload progress feedback

### Content Management
- ✅ Grid and table view modes
- ✅ Advanced search and filtering
- ✅ Smooth animations and transitions
- ✅ Bulk operations support
- ✅ Rich form validation

## Troubleshooting

### Upload Issues
1. **File not uploading**: Check that storage buckets exist and are public
2. **Permission denied**: Ensure your user has `admin` role in profiles table
3. **File too large**: Maximum file size is 10MB
4. **Timeout errors**: Check your internet connection and file size

### Database Issues
1. **Table not found**: Ensure you ran the SQL setup script
2. **Permission errors**: Check RLS policies are properly configured
3. **Missing columns**: Verify all tables were created with correct schema

### Storage Issues
1. **Bucket not found**: Create missing storage buckets
2. **Access denied**: Check storage policies are configured
3. **CORS errors**: Ensure buckets are marked as public

## Testing

After setup, test the new features:

1. Log in as an admin user
2. Navigate to Admin Dashboard
3. Try each new content type:
   - Create a news article
   - Add a movie entry
   - Create a TV series entry  
   - Add an anime entry
4. Test file uploads for each type
5. Verify content displays correctly in grid and table views

## Support

If you encounter issues:
1. Check the browser console for error messages
2. Verify Supabase dashboard for proper table/bucket setup
3. Test with different file types and sizes
4. Ensure your user has admin privileges

The enhanced admin dashboard now provides a comprehensive content management system with full mobile responsiveness and modern UX patterns.