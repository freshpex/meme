import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:');
  console.error('   VITE_SUPABASE_URL:', supabaseUrl ? '✓ Set' : '❌ Missing');
  console.error('   VITE_SUPABASE_SERVICE_ROLE_KEY or VITE_SUPABASE_ANON_KEY:', supabaseServiceKey ? '✓ Set' : '❌ Missing');
  console.error('\nPlease check your .env file and ensure these variables are set.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const buckets = [
  {
    name: 'news',
    description: 'Storage for news article images',
    public: true,
    allowedMimeTypes: ['image/*'],
    fileSizeLimit: 10485760, // 10MB
  },
  {
    name: 'movies',
    description: 'Storage for movie posters and media',
    public: true,
    allowedMimeTypes: ['image/*'],
    fileSizeLimit: 10485760, // 10MB
  },
  {
    name: 'series',
    description: 'Storage for TV series posters and media',
    public: true,
    allowedMimeTypes: ['image/*'],
    fileSizeLimit: 10485760, // 10MB
  },
  {
    name: 'anime',
    description: 'Storage for anime posters and media',
    public: true,
    allowedMimeTypes: ['image/*'],
    fileSizeLimit: 10485760, // 10MB
  },
];

async function setupStorageBuckets() {
  console.log('🚀 Setting up Supabase storage buckets for new content types...\n');
  
  for (const bucket of buckets) {
    console.log(`📁 Creating bucket: ${bucket.name}`);
    
    try {
      // Check if bucket already exists
      const { data: existingBuckets, error: listError } = await supabase.storage.listBuckets();
      
      if (listError) {
        console.log(`⚠️  Could not check existing buckets: ${listError.message}`);
      } else {
        const bucketExists = existingBuckets?.some(b => b.name === bucket.name);
        if (bucketExists) {
          console.log(`✓ Bucket "${bucket.name}" already exists, skipping creation`);
          continue;
        }
      }
      
      // Create the bucket
      const { data, error } = await supabase.storage.createBucket(bucket.name, {
        public: bucket.public,
        allowedMimeTypes: bucket.allowedMimeTypes,
        fileSizeLimit: bucket.fileSizeLimit,
      });
      
      if (error) {
        console.log(`✗ Error creating bucket "${bucket.name}": ${error.message}`);
        
        // Provide specific guidance for common errors
        if (error.message.includes('row-level security')) {
          console.log(`   💡 This might be due to RLS policies. Try using the service role key instead of anon key.`);
        }
      } else {
        console.log(`✓ Successfully created bucket: ${bucket.name}`);
      }
    } catch (err) {
      console.log(`✗ Unexpected error creating bucket "${bucket.name}":`, err);
    }
    
    console.log(''); // Add spacing between buckets
  }
  
  console.log('✅ Storage bucket setup complete!\n');
  
  // Provide SQL policies that need to be set up
  console.log('⚠️  IMPORTANT: You need to set up the following policies in Supabase SQL Editor:\n');
  
  for (const bucket of buckets) {
    console.log(`-- Storage policies for ${bucket.name} bucket`);
    console.log(`CREATE POLICY "Public read access for ${bucket.name}" ON storage.objects`);
    console.log(`  FOR SELECT USING (bucket_id = '${bucket.name}');`);
    console.log('');
    console.log(`CREATE POLICY "Admin upload access for ${bucket.name}" ON storage.objects`);
    console.log(`  FOR INSERT WITH CHECK (`);
    console.log(`    bucket_id = '${bucket.name}' AND`);
    console.log(`    auth.role() = 'authenticated' AND`);
    console.log(`    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')`);
    console.log(`  );`);
    console.log('');
    console.log(`CREATE POLICY "Admin delete access for ${bucket.name}" ON storage.objects`);
    console.log(`  FOR DELETE USING (`);
    console.log(`    bucket_id = '${bucket.name}' AND`);
    console.log(`    auth.role() = 'authenticated' AND`);
    console.log(`    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')`);
    console.log(`  );`);
    console.log('\n' + '='.repeat(60) + '\n');
  }
  
  console.log('📋 Instructions:');
  console.log('1. Copy and paste the SQL policies above into your Supabase SQL Editor');
  console.log('2. Execute them to enable proper access controls');
  console.log('3. Make sure your admin users have the role "admin" in the profiles table');
  console.log('4. Test file uploads through the admin dashboard');
  console.log('\n✨ All done! Your new content types are ready to use.');
}

// Error handling for the script
setupStorageBuckets().catch((error) => {
  console.error('💥 Script execution failed:', error);
  process.exit(1);
});