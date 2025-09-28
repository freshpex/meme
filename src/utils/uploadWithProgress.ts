import { supabase } from '../lib/supabase';

export interface UploadProgressCallback {
  (progress: number): void;
}

export interface UploadOptions {
  onProgress?: UploadProgressCallback;
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
}

export class UploadError extends Error {
  public code: string;
  public retryable: boolean;
  
  constructor(
    message: string, 
    code: string = 'UPLOAD_ERROR',
    retryable: boolean = false
  ) {
    super(message);
    this.name = 'UploadError';
    this.code = code;
    this.retryable = retryable;
  }
}

/**
 * Upload file to Supabase storage with real-time progress tracking
 * Designed to work reliably on mobile devices and handle network issues
 */
export async function uploadFileWithProgress(
  file: File,
  bucket: string,
  options: UploadOptions = {}
): Promise<string> {
  const {
    onProgress = () => {},
    maxRetries = 3,
    retryDelay = 1000,
    timeout = 60000, // 60 seconds
  } = options;

  // Validate inputs
  if (!file) {
    throw new UploadError('No file provided', 'NO_FILE');
  }

  if (!bucket) {
    throw new UploadError('No bucket specified', 'NO_BUCKET');
  }

  // File size validation (10MB limit)
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new UploadError('File size too large. Maximum size is 10MB.', 'FILE_TOO_LARGE');
  }

  const fileExt = file.name.split('.').pop() || '';
  const fileName = `${Date.now()}.${fileExt}`;

  let retryCount = 0;

  while (retryCount <= maxRetries) {
    try {
      onProgress(5); // Start progress
      
      // Get the upload URL and headers
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new UploadError('Authentication required', 'NO_AUTH');
      }

      onProgress(10);

      // Create FormData for upload
      const formData = new FormData();
      formData.append('file', file);

      // Get the storage URL from environment
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseAnonKey) {
        throw new UploadError('Supabase configuration missing', 'CONFIG_ERROR');
      }

      const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${fileName}`;

      onProgress(15);

      return new Promise<string>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        // Set timeout
        const timeoutId = setTimeout(() => {
          xhr.abort();
          reject(new UploadError('Upload timeout', 'TIMEOUT', true));
        }, timeout);

        // Track upload progress
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            // Map upload progress to 15-85% range
            const uploadProgress = 15 + (event.loaded / event.total) * 70;
            onProgress(Math.round(uploadProgress));
          }
        });

        // Handle upload completion
        xhr.addEventListener('load', async () => {
          clearTimeout(timeoutId);
          
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              onProgress(90);

              // Get the public URL
              const { data: { publicUrl } } = supabase.storage
                .from(bucket)
                .getPublicUrl(fileName);

              if (!publicUrl || !publicUrl.includes(fileName)) {
                throw new UploadError('Failed to generate public URL', 'URL_GENERATION_FAILED');
              }

              onProgress(100);
              resolve(publicUrl);
            } catch (error) {
              reject(new UploadError(
                error instanceof Error ? error.message : 'Failed to get public URL',
                'URL_GENERATION_FAILED'
              ));
            }
          } else {
            let errorMessage = `Upload failed with status ${xhr.status}`;
            
            try {
              const response = JSON.parse(xhr.responseText);
              if (response.error) {
                errorMessage = response.error;
              }
            } catch {
              // Use default message
            }

            // Determine if error is retryable
            const retryable = xhr.status >= 500 || xhr.status === 408 || xhr.status === 429;
            reject(new UploadError(errorMessage, `HTTP_${xhr.status}`, retryable));
          }
        });

        // Handle network errors
        xhr.addEventListener('error', () => {
          clearTimeout(timeoutId);
          reject(new UploadError(
            'Network error occurred during upload',
            'NETWORK_ERROR',
            true
          ));
        });

        // Handle abort
        xhr.addEventListener('abort', () => {
          clearTimeout(timeoutId);
          reject(new UploadError('Upload was cancelled', 'ABORTED'));
        });

        // Set up the request
        xhr.open('POST', uploadUrl, true);
        xhr.setRequestHeader('Authorization', `Bearer ${session.access_token}`);
        xhr.setRequestHeader('apikey', supabaseAnonKey);
        
        // Additional headers for better mobile compatibility
        xhr.setRequestHeader('X-Client-Info', 'supabase-js-web');
        xhr.setRequestHeader('Cache-Control', 'no-cache');

        // Send the request
        xhr.send(formData);
      });

    } catch (error) {
      onProgress(0); // Reset progress on error
      
      const uploadError = error instanceof UploadError ? error : 
        new UploadError(
          error instanceof Error ? error.message : 'Unknown error',
          'UNKNOWN_ERROR',
          true
        );

      // Check if we should retry
      if (uploadError.retryable && retryCount < maxRetries) {
        retryCount++;
        console.warn(`Upload attempt ${retryCount} failed, retrying in ${retryDelay}ms...`, uploadError);
        
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, retryDelay * retryCount));
        continue;
      }

      // No more retries, throw the error
      throw uploadError;
    }
  }

  // This shouldn't be reached, but TypeScript needs it
  throw new UploadError('Maximum retries exceeded', 'MAX_RETRIES_EXCEEDED');
}

/**
 * Utility function to check network connectivity
 */
export function isOnline(): boolean {
  return navigator.onLine;
}

/**
 * Wait for network connectivity
 */
export function waitForOnline(timeout: number = 30000): Promise<void> {
  return new Promise((resolve, reject) => {
    if (navigator.onLine) {
      resolve();
      return;
    }

    const timeoutId = setTimeout(() => {
      window.removeEventListener('online', onOnline);
      reject(new Error('Network timeout'));
    }, timeout);

    const onOnline = () => {
      clearTimeout(timeoutId);
      window.removeEventListener('online', onOnline);
      resolve();
    };

    window.addEventListener('online', onOnline);
  });
}