#!/usr/bin/env node

/**
 * Comprehensive setup script for creating all required Supabase storage buckets
 * This script ensures that all buckets required by MemeVerse are properly created
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Connection details
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:');
  console.error('   - VITE_SUPABASE_URL');
  console.error('   - VITE_SUPABASE_SERVICE_ROLE_KEY');
  console.error('\nPlease add these to your .env file');
  process.exit(1);
}

// Connect to Supabase
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Define all required buckets for the MemeVerse application
const buckets = [
  // Original content types
  {
    name: 'memes',
    description: 'Storage for meme images',
    public: true,
    allowedMimeTypes: ['image/*'],
    fileSizeLimit: 10485760 // 10MB
  },
  {
    name: 'animations',
    description: 'Storage for animations and GIFs',
    public: true,
    allowedMimeTypes: ['image/gif', 'video/*'],
    fileSizeLimit: 10485760 // 10MB
  },
  {
    name: 'comics',
    description: 'Storage for comic book covers and pages',
    public: true,
    allowedMimeTypes: ['image/*'],
    fileSizeLimit: 10485760 // 10MB
  },
  
  // New content types
  {
    name: 'news',
    description: 'Storage for news article images',
    public: true,
    allowedMimeTypes: ['image/*'],
    fileSizeLimit: 10485760 // 10MB
  },
  {
    name: 'movies',
    description: 'Storage for movie posters and trailers',
    public: true,
    allowedMimeTypes: ['image/*'],
    fileSizeLimit: 10485760 // 10MB
  }, 
  {
    name: 'series',
    description: 'Storage for TV series posters and trailers',
    public: true,
    allowedMimeTypes: ['image/*'],
    fileSizeLimit: 10485760 // 10MB
  },
  {
    name: 'anime',
    description: 'Storage for anime posters and trailers',
    public: true,
    allowedMimeTypes: ['image/*'],
    fileSizeLimit: 10485760 // 10MB
  }
];

async function createBuckets() {
  console.log('🚀 Setting up ALL Supabase storage buckets for MemeVerse...\n');
  
  // First check for existing buckets
  console.log('🔍 Checking existing storage buckets...');
  const { data: existingBuckets, error: listError } = await supabase.storage.listBuckets();
  
  if (listError) {
    console.error('❌ Error listing buckets:', listError.message);
    if (listError.message.includes('JWT')) {
      console.error('   This is likely due to an invalid or expired service role key.');
    }
    process.exit(1);
  }
  
  const existingBucketNames = existingBuckets ? existingBuckets.map(b => b.name) : [];
  console.log(`   Found ${existingBucketNames.length} existing buckets: ${existingBucketNames.join(', ') || 'none'}\n`);

  // Create each bucket if it doesn't exist
  const results = {
    created: [],
    alreadyExists: [],
    failed: []
  };

  for (const bucket of buckets) {
    try {
      console.log(`📁 Processing bucket: ${bucket.name}`);
      
      if (existingBucketNames.includes(bucket.name)) {
        console.log(`   ✅ Bucket "${bucket.name}" already exists`);
        results.alreadyExists.push(bucket.name);
        continue;
      }
      
      console.log(`   Creating bucket "${bucket.name}"...`);
      const { data, error } = await supabase.storage.createBucket(bucket.name, {
        public: bucket.public,
        allowedMimeTypes: bucket.allowedMimeTypes,
        fileSizeLimit: bucket.fileSizeLimit
      });

      if (error) {
        console.log(`   ❌ Error creating bucket "${bucket.name}": ${error.message}`);
        results.failed.push({name: bucket.name, error: error.message});
      } else {
        console.log(`   ✅ Created bucket "${bucket.name}" successfully`);
        results.created.push(bucket.name);
      }
    } catch (error) {
      console.log(`   ❌ Unexpected error with bucket "${bucket.name}": ${error.message}`);
      results.failed.push({name: bucket.name, error: error.message});
    }
    console.log('');
  }

  // Create basic SQL policies file if it doesn't exist
  const sqlPoliciesFile = path.join(__dirname, 'storage-policies.sql');
  if (!fs.existsSync(sqlPoliciesFile)) {
    console.log('📝 Generating storage policies SQL file...');
    
    const sqlContent = `-- Storage Policies for MemeVerse buckets
-- Run this in Supabase SQL Editor if you encounter permission issues

-- Public read access for all buckets
${buckets.map(b => `CREATE POLICY "Public read access for ${b.name}" 
  ON storage.objects FOR SELECT USING (bucket_id = '${b.name}');\n`).join('\n')}

-- Admin upload access for all buckets
${buckets.map(b => `CREATE POLICY "Admin upload access for ${b.name}" 
  ON storage.objects FOR INSERT WITH CHECK (
    bucket_id = '${b.name}' AND
    auth.role() = 'authenticated' AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );\n`).join('\n')}

-- Admin delete access for all buckets
${buckets.map(b => `CREATE POLICY "Admin delete access for ${b.name}" 
  ON storage.objects FOR DELETE USING (
    bucket_id = '${b.name}' AND
    auth.role() = 'authenticated' AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );\n`).join('\n')}
`;
    
    fs.writeFileSync(sqlPoliciesFile, sqlContent);
    console.log(`   ✅ Created SQL policies file: ${sqlPoliciesFile}\n`);
  }

  // Summary
  console.log('📊 Summary:');
  console.log(`   ✅ Buckets created: ${results.created.length > 0 ? results.created.join(', ') : 'none'}`);
  console.log(`   ℹ️ Buckets already existing: ${results.alreadyExists.length > 0 ? results.alreadyExists.join(', ') : 'none'}`);
  console.log(`   ❌ Buckets failed: ${results.failed.length > 0 ? results.failed.map(f => f.name).join(', ') : 'none'}\n`);
  
  if (results.failed.length > 0) {
    console.log('⚠️ Some buckets could not be created:');
    results.failed.forEach(f => {
      console.log(`   - ${f.name}: ${f.error}`);
    });
    console.log('');
  }

  console.log('✅ Storage bucket setup process completed!\n');
  
  console.log('📋 Next steps:');
  console.log('1. Go to your Supabase Dashboard > Storage');
  console.log('2. Verify that all buckets are created and marked as public');
  console.log('3. If you have permission issues, run the generated storage-policies.sql in SQL Editor');
  console.log('4. Restart your application and test uploading content through the admin dashboard\n');

  console.log('💡 Troubleshooting tips:');
  console.log('   - If uploads fail, check browser console for specific error messages');
  console.log('   - Ensure your user has admin role in the profiles table');
  console.log('   - Verify that all storage policies are properly applied');
  console.log('   - Check that your .env file contains valid Supabase credentials\n');
}

// Run the setup
createBuckets().catch(err => {
  console.error('❌ Unhandled error:', err);
  process.exit(1);
});
