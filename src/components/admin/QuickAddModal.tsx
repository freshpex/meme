import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import Button from '../ui/Button';
import { FaPlus, FaUpload, FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

type QuickAddModalProps = {
  contentType: 'memes' | 'animations' | 'comics' | 'news' | 'movies' | 'series' | 'anime';
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

type FormData = {
  [key: string]: any;
};

const QuickAddModal = ({ contentType, isOpen, onClose, onSuccess }: QuickAddModalProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({});
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);

  // Content type configuration
  const contentTypeMap = {
    memes: {
      tableName: 'memes',
      fileField: 'image_url',
      fields: [
        { name: 'title', label: 'Title', type: 'text', required: true },
        { name: 'category', label: 'Category', type: 'select', required: true, options: ['Funny', 'Reaction', 'Trending', 'Classic', 'Viral'] },
        { name: 'tags', label: 'Tags (comma separated)', type: 'text', placeholder: 'funny, reaction, viral' },
        { name: 'alt_text', label: 'Alt Text', type: 'text', placeholder: 'Description of the image' },
      ],
    },
    animations: {
      tableName: 'animations',
      fileField: 'animation_url',
      fields: [
        { name: 'title', label: 'Title', type: 'text', required: true },
        { name: 'category', label: 'Category', type: 'select', required: true, options: ['Funny', '3D', '2D', 'GIF', 'Short'] },
        { name: 'duration', label: 'Duration (seconds)', type: 'number', min: 1 },
        { name: 'thumbnail_url', label: 'Thumbnail URL', type: 'url' },
        { name: 'tags', label: 'Tags (comma separated)', type: 'text', placeholder: 'animation, funny, short' },
      ],
    },
    comics: {
      tableName: 'comics',
      fileField: 'cover_url',
      fields: [
        { name: 'title', label: 'Title', type: 'text', required: true },
        { name: 'author', label: 'Author', type: 'text', required: true },
        { name: 'category', label: 'Category', type: 'select', required: true, options: ['Action', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Romance', 'Sci-Fi'] },
        { name: 'pages', label: 'Pages', type: 'number', min: 1 },
        { name: 'tags', label: 'Tags (comma separated)', type: 'text', placeholder: 'superhero, action, adventure' },
      ],
    },
    news: {
      tableName: 'news',
      fileField: 'image_url',
      fields: [
        { name: 'title', label: 'Title', type: 'text', required: true },
        { name: 'content', label: 'Content', type: 'textarea', required: true },
        { name: 'author', label: 'Author', type: 'text', required: true },
        { name: 'category', label: 'Category', type: 'select', required: true, options: ['Technology', 'Gaming', 'Entertainment', 'Sports', 'Politics', 'Health'] },
        { name: 'published_date', label: 'Published Date', type: 'datetime-local' },
        { name: 'tags', label: 'Tags (comma separated)', type: 'text', placeholder: 'tech, news, breaking' },
      ],
    },
    movies: {
      tableName: 'movies',
      fileField: 'poster_url',
      fields: [
        { name: 'title', label: 'Title', type: 'text', required: true },
        { name: 'director', label: 'Director', type: 'text', required: true },
        { name: 'genre', label: 'Genre', type: 'select', required: true, options: ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller'] },
        { name: 'release_year', label: 'Release Year', type: 'number', min: 1900, max: new Date().getFullYear() + 2 },
        { name: 'rating', label: 'Rating (1-10)', type: 'number', min: 1, max: 10, step: 0.1 },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'trailer_url', label: 'Trailer URL', type: 'url' },
        { name: 'tags', label: 'Tags (comma separated)', type: 'text', placeholder: 'blockbuster, action, 2024' },
      ],
    },
    series: {
      tableName: 'series',
      fileField: 'poster_url',
      fields: [
        { name: 'title', label: 'Title', type: 'text', required: true },
        { name: 'creator', label: 'Creator', type: 'text', required: true },
        { name: 'genre', label: 'Genre', type: 'select', required: true, options: ['Drama', 'Comedy', 'Action', 'Thriller', 'Sci-Fi', 'Fantasy', 'Crime'] },
        { name: 'seasons', label: 'Seasons', type: 'number', min: 1 },
        { name: 'status', label: 'Status', type: 'select', options: ['ongoing', 'completed', 'cancelled', 'upcoming'] },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'trailer_url', label: 'Trailer URL', type: 'url' },
        { name: 'tags', label: 'Tags (comma separated)', type: 'text', placeholder: 'netflix, drama, award-winning' },
      ],
    },
    anime: {
      tableName: 'anime',
      fileField: 'poster_url',
      fields: [
        { name: 'title', label: 'Title', type: 'text', required: true },
        { name: 'studio', label: 'Studio', type: 'text', required: true },
        { name: 'genre', label: 'Genre', type: 'select', required: true, options: ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Romance', 'Thriller', 'Slice of Life'] },
        { name: 'episodes', label: 'Episodes', type: 'number', min: 1 },
        { name: 'status', label: 'Status', type: 'select', options: ['ongoing', 'completed', 'upcoming'] },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'trailer_url', label: 'Trailer URL', type: 'url' },
        { name: 'tags', label: 'Tags (comma separated)', type: 'text', placeholder: 'shounen, action, popular' },
      ],
    },
  };

  const { tableName, fileField, fields } = contentTypeMap[contentType];

  // Persist form data to localStorage
  const storageKey = `quick-add-${contentType}`;

  useEffect(() => {
    if (isOpen) {
      // Load saved form data when modal opens
      const savedData = localStorage.getItem(storageKey);
      if (savedData) {
        try {
          const parsedData = JSON.parse(savedData);
          setFormData(parsedData);
        } catch (error) {
          console.error('Error loading saved form data:', error);
        }
      }
    }
  }, [isOpen, storageKey]);

  useEffect(() => {
    // Save form data to localStorage whenever it changes
    if (Object.keys(formData).length > 0) {
      localStorage.setItem(storageKey, JSON.stringify(formData));
    }
  }, [formData, storageKey]);

  const clearSavedData = () => {
    localStorage.removeItem(storageKey);
    setFormData({});
    setFileToUpload(null);
    setPreviewUrl('');
    setUploadProgress(0);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    let processedValue: any = value;

    if (type === 'number') {
      processedValue = value ? parseFloat(value) : undefined;
    }

    setFormData((prev) => ({ ...prev, [name]: processedValue }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFileToUpload(file);
    
    // Create preview URL for image files
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl('');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      setFileToUpload(file);
      
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setPreviewUrl(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const uploadFileWithProgress = async (file: File): Promise<string> => {
    return new Promise(async (resolve, reject) => {
      try {
        setUploadProgress(10);
        
        // File size validation (10MB limit)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
          throw new Error('File size too large. Maximum size is 10MB.');
        }

        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        
        setUploadProgress(30);
        
        const { error: uploadError } = await supabase.storage
          .from(contentType)
          .upload(fileName, file, {
            cacheControl: '3600',
            upsert: true
          });

        if (uploadError) {
          console.error('Upload error:', uploadError);
          
          if (uploadError.message?.includes('not found')) {
            throw new Error(`Storage bucket "${contentType}" not found. Please contact admin.`);
          } else if (uploadError.message?.includes('violates row-level security')) {
            throw new Error('Insufficient permissions to upload. Please check your admin role.');
          }
          
          throw new Error(`Upload failed: ${uploadError.message}`);
        }

        setUploadProgress(70);

        const { data: { publicUrl } } = supabase.storage
          .from(contentType)
          .getPublicUrl(fileName);

        setUploadProgress(100);
        
        setTimeout(() => resolve(publicUrl), 500); // Small delay for better UX
        
      } catch (error) {
        setUploadProgress(0);
        reject(error);
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let fileUrl = '';
      if (fileToUpload) {
        fileUrl = await uploadFileWithProgress(fileToUpload);
      }

      // Prepare data for insert
      const insertData = { ...formData };
      
      // Handle tags if it's a string
      if (typeof insertData.tags === 'string') {
        insertData.tags = insertData.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag !== '');
      }

      // Add the file URL
      if (fileUrl) {
        insertData[fileField] = fileUrl;
      }

      // Add timestamps
      const now = new Date().toISOString();
      insertData.created_at = now;
      insertData.updated_at = now;

      const { error } = await supabase
        .from(tableName)
        .insert([insertData])
        .select();

      if (error) {
        throw new Error(`Error adding item: ${error.message}`);
      }

      toast.success(`${contentType.slice(0, -1)} added successfully!`);
      clearSavedData();
      onClose();
      if (onSuccess) onSuccess();
      
    } catch (error: any) {
      setUploadProgress(0);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(errorMessage);
      console.error('Error adding content:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderFormField = (field: any) => {
    const { name, label, type, required, options, placeholder, min, max, step } = field;
    
    if (type === 'select') {
      return (
        <div key={name}>
          <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
          <select
            id={name}
            name={name}
            value={formData[name] || ''}
            onChange={handleInputChange}
            required={required}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-white"
          >
            <option value="">Select {label}</option>
            {options?.map((option: string) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>
      );
    }
    
    if (type === 'textarea') {
      return (
        <div key={name}>
          <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
          <textarea
            id={name}
            name={name}
            value={formData[name] || ''}
            onChange={handleInputChange}
            required={required}
            placeholder={placeholder}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-white"
          />
        </div>
      );
    }
    
    return (
      <div key={name}>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
          type={type}
          id={name}
          name={name}
          value={formData[name] || ''}
          onChange={handleInputChange}
          required={required}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-white"
        />
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden"
          >
            {/* Header */}
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Quick Add {contentType.charAt(0).toUpperCase() + contentType.slice(1, -1)}
                </h3>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <FaTimes className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="overflow-y-auto max-h-[calc(95vh-120px)]">
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* File Upload Section */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                    Upload {contentType === 'animations' ? 'Animation' : 'Image'}
                  </h4>
                  
                  {/* File Upload Area */}
                  <div
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                      isDragging 
                        ? 'border-primary bg-primary bg-opacity-5' 
                        : 'border-gray-300 dark:border-gray-600 hover:border-primary hover:bg-gray-50 dark:hover:bg-gray-750'
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('file-upload')?.click()}
                  >
                    {previewUrl ? (
                      <div className="space-y-4">
                        <img 
                          src={previewUrl} 
                          alt="Preview" 
                          className="mx-auto max-h-32 rounded-lg object-cover"
                        />
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {fileToUpload?.name} ({((fileToUpload?.size || 0) / 1024 / 1024).toFixed(2)} MB)
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <FaUpload className="mx-auto h-16 w-16 text-gray-400" />
                        <div>
                          <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                            Drop your file here
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            or click to browse from device
                          </p>
                          <p className="text-xs text-gray-400 mt-2">
                            Max size: 10MB • {contentType === 'animations' ? 'Video, GIF' : 'Images only'}
                          </p>
                        </div>
                      </div>
                    )}
                    
                    <input
                      type="file"
                      accept={contentType === 'animations' ? 'video/*,image/gif' : 'image/*'}
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                    />
                  </div>

                  {/* Upload Progress */}
                  {uploadProgress > 0 && uploadProgress < 100 && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-2"
                    >
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                        <motion.div 
                          className="bg-gradient-to-r from-primary to-secondary h-full rounded-full transition-all duration-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <p className="text-xs text-primary font-medium text-center">
                        Uploading... {uploadProgress}%
                      </p>
                    </motion.div>
                  )}
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {fields.map(renderFormField)}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0 sm:space-x-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={clearSavedData}
                    className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    Clear saved data
                  </button>
                  
                  <div className="flex space-x-3">
                    <Button
                      onClick={onClose}
                      variant="secondary"
                      disabled={isLoading}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="min-w-[120px]"
                    >
                      {isLoading ? (
                        <div className="flex items-center space-x-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Adding...</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <FaPlus className="h-4 w-4" />
                          <span>Add {contentType.slice(0, -1)}</span>
                        </div>
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default QuickAddModal;