import { supabase } from '../lib/supabase';

export interface UploadProgressCallback {
  (progress: number): void;
}

export interface UploadOptions {
  onProgress?: UploadProgressCallback;
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
  maxFileSizeMb?: number;
}

export class UploadError extends Error {
  public code: string;
  public retryable: boolean;

  constructor(message: string, code: string = 'UPLOAD_ERROR', retryable: boolean = false) {
    super(message);
    this.name = 'UploadError';
    this.code = code;
    this.retryable = retryable;
  }
}

/**
 * Upload file to Supabase storage with progress tracking using XMLHttpRequest.
 * This implementation is browser-native and behaves identically on desktop and mobile.
 */
export async function uploadFileWithProgress(
  file: File,
  bucket: string,
  options: UploadOptions = {}
): Promise<string> {
  const {
    onProgress = () => {},
    maxRetries = 3,
    retryDelay = 2000,
    timeout = 180_000,
    maxFileSizeMb = 40, // allow larger mobile captures while staying under Supabase limits
  } = options;

  if (!file) {
    throw new UploadError('No file provided', 'NO_FILE');
  }

  if (!bucket) {
    throw new UploadError('No bucket specified', 'NO_BUCKET');
  }

  const maxSize = maxFileSizeMb * 1024 * 1024;
  if (file.size > maxSize) {
    throw new UploadError(`File size too large. Maximum size is ${maxFileSizeMb}MB.`, 'FILE_TOO_LARGE');
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) {
    throw new UploadError(sessionError.message, 'SESSION_ERROR');
  }

  const session = sessionData.session;
  if (!session) {
    throw new UploadError('Authentication required. Please log in again.', 'NO_AUTH');
  }

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new UploadError('Supabase configuration missing.', 'CONFIG_ERROR');
  }

  const fileExtension = file.name.split('.').pop() || 'bin';
  const uniqueSuffix = Math.random().toString(36).slice(2, 10);
  const fileName = `${Date.now()}-${uniqueSuffix}.${fileExtension}`;

  let attempt = 0;

  while (attempt <= maxRetries) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      onProgress(5);

      const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${fileName}`;

      const publicUrl = await new Promise<string>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        const abortTimer = window.setTimeout(() => {
          xhr.abort();
          reject(new UploadError('Upload timeout', 'TIMEOUT', true));
        }, timeout);

        xhr.upload.addEventListener('progress', (event) => {
          if (!event.lengthComputable) {
            return;
          }

          const progress = Math.max(5, Math.min(95, (event.loaded / event.total) * 100));
          onProgress(Math.round(progress));
        });

        xhr.addEventListener('load', async () => {
          clearTimeout(abortTimer);

          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              onProgress(98);
              const { data: urlData } = supabase.storage
                .from(bucket)
                .getPublicUrl(fileName);

              if (!urlData?.publicUrl) {
                reject(new UploadError('Failed to generate public URL', 'URL_GENERATION_FAILED'));
                return;
              }

              onProgress(100);
              resolve(urlData.publicUrl);
            } catch (error) {
              reject(
                error instanceof UploadError
                  ? error
                  : new UploadError(
                      error instanceof Error ? error.message : 'Failed to finalise upload',
                      'FINALISE_ERROR'
                    )
              );
            }
          } else {
            const retryable = xhr.status >= 500 || xhr.status === 408 || xhr.status === 429;
            let message = `Upload failed with status ${xhr.status}`;

            try {
              const parsed = JSON.parse(xhr.responseText);
              if (parsed?.error) {
                message = parsed.error;
              }
            } catch (_) {
              // ignore JSON parsing issues, keep default message
            }

            reject(new UploadError(message, `HTTP_${xhr.status}`, retryable));
          }
        });

        xhr.addEventListener('error', () => {
          clearTimeout(abortTimer);
          reject(new UploadError('Network error occurred during upload', 'NETWORK_ERROR', true));
        });

        xhr.addEventListener('abort', () => {
          clearTimeout(abortTimer);
          reject(new UploadError('Upload was cancelled', 'ABORTED', true));
        });

        xhr.open('POST', uploadUrl, true);
        xhr.setRequestHeader('Authorization', `Bearer ${session.access_token}`);
        xhr.setRequestHeader('apikey', supabaseAnonKey);
        xhr.setRequestHeader('Cache-Control', 'no-cache');
        xhr.send(formData);
      });

      return publicUrl;
    } catch (error) {
      onProgress(0);

      const uploadError =
        error instanceof UploadError
          ? error
          : new UploadError(
              error instanceof Error ? error.message : 'Unknown upload error',
              'UNKNOWN_ERROR',
              true
            );

      if (uploadError.retryable && attempt < maxRetries) {
        attempt += 1;
        await wait(retryDelay * attempt);
        continue;
      }

      throw uploadError;
    }
  }

  throw new UploadError('Maximum retries exceeded', 'MAX_RETRIES_EXCEEDED');
}

function wait(duration: number) {
  return new Promise((resolve) => window.setTimeout(resolve, duration));
}