#!/usr/bin/env node

/**
 * Setup script for creating Supabase storage buckets for the new content types
 * Run this script after setting up the database tables to create the storage buckets
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:');
  console.error('   - VITE_SUPABASE_URL');
  console.error('   - VITE_SUPABASE_SERVICE_ROLE_KEY');
  console.error('\nPlease add these to your .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const buckets = [
  { name: 'news', description: 'Storage for news article images' },
  { name: 'movies', description: 'Storage for movie posters and trailers' }, 
  { name: 'series', description: 'Storage for TV series posters and trailers' },
  { name: 'anime', description: 'Storage for anime posters and trailers' }
];

async function createBuckets() {
  console.log('🚀 Setting up Supabase storage buckets for new content types...\n');

  for (const bucket of buckets) {
    try {
      console.log(`Creating bucket: ${bucket.name}`);
      
      const { data, error } = await supabase.storage.createBucket(bucket.name, {
        public: true,
        allowedMimeTypes: ['image/*', 'video/*'],
        fileSizeLimit: 10485760 // 10MB
      });

      if (error) {
        if (error.message.includes('already exists')) {
          console.log(`✅ Bucket "${bucket.name}" already exists`);
        } else {
          console.log(`❌ Error creating bucket "${bucket.name}":`, error.message);
        }
      } else {
        console.log(`✅ Created bucket "${bucket.name}" successfully`);
      }
    } catch (error) {
      console.log(`❌ Error creating bucket "${bucket.name}":`, error.message);
    }
    console.log('');
  }

  console.log('✅ Storage bucket setup complete!\n');
  
  console.log('📋 Next steps:');
  console.log('1. Go to your Supabase Dashboard > Storage');
  console.log('2. Verify that all buckets are created and public');
  console.log('3. Test uploading content through the admin dashboard\n');

  console.log('💡 Storage policies are automatically applied via SQL triggers.');
  console.log('   If you encounter permission issues, ensure your user has admin role in the profiles table.\n');
}

createBuckets().catch(console.error);