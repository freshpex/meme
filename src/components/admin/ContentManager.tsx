import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import Button from '../ui/Button';
import { FaPlus, FaEdit, FaTrash, FaEye, FaUpload, FaSearch, FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { uploadFileWithProgress, UploadError } from '../../utils/uploadWithProgress';

type ContentManagerProps = {
  contentType: 'memes' | 'animations' | 'comics' | 'news' | 'movies' | 'series' | 'anime';
  items: any[];
  onRefresh: () => void;
};

type FormData = {
  [key: string]: any;
};

const ContentManager = ({ contentType, items: initialItems, onRefresh }: ContentManagerProps) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [formData, setFormData] = useState<FormData>({});
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [items, setItems] = useState<any[]>(initialItems || []);

  // Map content type to table name and file storage path
  const contentTypeMap = {
    memes: {
      tableName: 'memes',
      storagePath: 'memes',
      fileField: 'image_url',
      fields: ['title', 'category', 'tags', 'alt_text'],
    },
    animations: {
      tableName: 'animations',
      storagePath: 'animations',
      fileField: 'animation_url',
      fields: ['title', 'category', 'tags', 'duration', 'thumbnail_url'],
    },
    comics: {
      tableName: 'comics',
      storagePath: 'comics',
      fileField: 'cover_url',
      fields: ['title', 'category', 'tags', 'author', 'pages'],
    },
    news: {
      tableName: 'news',
      storagePath: 'news',
      fileField: 'image_url',
      fields: ['title', 'content', 'author', 'category', 'tags', 'published_date'],
    },
    movies: {
      tableName: 'movies',
      storagePath: 'movies',
      fileField: 'poster_url',
      fields: ['title', 'director', 'genre', 'release_year', 'rating', 'description', 'tags', 'trailer_url'],
    },
    series: {
      tableName: 'series',
      storagePath: 'series',
      fileField: 'poster_url',
      fields: ['title', 'creator', 'genre', 'seasons', 'status', 'description', 'tags', 'trailer_url'],
    },
    anime: {
      tableName: 'anime',
      storagePath: 'anime',
      fileField: 'poster_url',
      fields: ['title', 'studio', 'genre', 'episodes', 'status', 'description', 'tags', 'trailer_url'],
    },
  };

  const { tableName, fileField, fields } = contentTypeMap[contentType];

  const resetForm = () => {
    setFormData({});
    setFileToUpload(null);
    setPreviewUrl('');
    setCurrentItem(null);
  };

  // Fetch data when contentType changes
  useEffect(() => {
    const fetchItems = async () => {
      setIsDataLoading(true);
      try {
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error(`Error fetching ${contentType}:`, error);
          toast.error(`Failed to load ${contentType}`);
        } else {
          setItems(data || []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load data');
      } finally {
        setIsDataLoading(false);
      }
    };

    fetchItems();
  }, [contentType, tableName]);

  // Update local items when initialItems prop changes
  useEffect(() => {
    if (initialItems && initialItems.length > 0) {
      setItems(initialItems);
    }
  }, [initialItems]);

  

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      const file = files[0];
      setFileToUpload(file);
      
      // Create preview URL for image files
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setPreviewUrl(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setPreviewUrl('');
      }
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tagString = e.target.value;
    // Convert comma-separated string to array
    const tagsArray = tagString.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
    setFormData((prev) => ({ ...prev, tags: tagsArray }));
  };

  // Filter items based on search term
  const filteredItems = items.filter(item => 
    item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.tags && Array.isArray(item.tags) && item.tags.some((tag: string) => 
      tag.toLowerCase().includes(searchTerm.toLowerCase())
    ))
  );

  const renderFileUploadArea = () => (
    <div className="mb-4 sm:mb-6">
      <label className="block text-sm font-medium mb-2">
        {contentType === 'memes' ? 'Image' : 
         contentType === 'animations' ? 'Animation File' : 
         contentType === 'news' ? 'Article Image' :
         contentType === 'movies' || contentType === 'series' || contentType === 'anime' ? 'Poster Image' :
         'Cover Image'}
        <span className="text-red-500 ml-1">*</span>
      </label>
      <div
        className={`relative border-2 border-dashed rounded-xl p-3 sm:p-6 transition-all duration-300 ${
          isDragging 
            ? 'border-primary bg-gradient-to-br from-primary/5 to-primary/10 scale-[1.02] shadow-lg' 
            : 'border-gray-300 dark:border-gray-700 hover:border-primary/50 dark:hover:border-primary/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/50'
        }`}
        onDrop={handleFileDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {/* Drag overlay */}
        {isDragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-primary/10 border-2 border-primary rounded-xl flex items-center justify-center z-10"
          >
            <div className="text-center">
              <FaUpload className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="text-primary font-semibold">Drop file here!</p>
            </div>
          </motion.div>
        )}

        {previewUrl ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative"
          >
            {/* Enhanced image preview */}
            <div className="relative group">
              <img 
                src={previewUrl} 
                alt="Preview" 
                className="w-full h-32 sm:h-48 md:h-56 object-cover rounded-lg mb-4 shadow-md group-hover:shadow-lg transition-shadow duration-300"
              />
              
              {/* Image overlay with actions */}
              <div className="absolute inset-0 bg-black/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => window.open(previewUrl, '_blank')}
                    className="bg-white/90 text-gray-800 rounded-full p-2 hover:bg-white transition-colors shadow-lg"
                  >
                    <FaEye className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewUrl('');
                      setFileToUpload(null);
                      setUploadProgress(0);
                    }}
                    className="bg-red-500/90 text-white rounded-full p-2 hover:bg-red-600 transition-colors shadow-lg"
                  >
                    <FaTimes className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* File info */}
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <span className="font-medium truncate max-w-32 sm:max-w-48">
                  {fileToUpload?.name}
                </span>
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs">
                  {((fileToUpload?.size || 0) / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
              
              {/* Upload progress */}
              {uploadProgress > 0 && uploadProgress < 100 && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-2"
                >
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <motion.div 
                      className="bg-gradient-to-r from-primary to-secondary h-full rounded-full transition-all duration-500 flex items-center justify-end pr-1"
                      style={{ width: `${uploadProgress}%` }}
                      initial={{ width: 0 }}
                      animate={{ width: `${uploadProgress}%` }}
                    >
                      <div className="w-1 h-1 bg-white rounded-full opacity-75"></div>
                    </motion.div>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-xs">
                    <span className="text-primary font-medium">
                      Uploading... {uploadProgress}%
                    </span>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-4 sm:py-8"
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="inline-block"
            >
              <FaUpload className="mx-auto h-10 sm:h-16 w-10 sm:w-16 text-gray-400 mb-3 sm:mb-4" />
            </motion.div>
            
            <div className="space-y-2">
              <p className="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-300">
                Drop your file here
              </p>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                or click to browse from device
              </p>
              <div className="flex flex-wrap justify-center gap-2 text-xs text-gray-400">
                <span>Max size: 10MB</span>
                <span>•</span>
                <span>
                  {contentType === 'animations' ? 'Video, GIF' : 'Images only'}
                </span>
              </div>
              
              <input
                type="file"
                accept={contentType === 'animations' ? 'video/*,image/gif' : 'image/*'}
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
                required={!currentItem}
              />
              <motion.label
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                htmlFor="file-upload"
                className="inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 mt-3 bg-gradient-to-r from-primary to-secondary text-white rounded-lg shadow-md hover:shadow-lg cursor-pointer transition-all duration-300 text-sm sm:text-base font-medium"
              >
                <FaUpload className="w-4 h-4" />
                Choose File
              </motion.label>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );

  const openAddModal = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const openEditModal = (item: any) => {
    resetForm();
    setCurrentItem(item);
    
    // Set initial form data from the item
    const initialFormData: FormData = {};
    fields.forEach(field => {
      if (field === 'tags' && Array.isArray(item[field])) {
        // Convert tags array to comma-separated string for the input field
        initialFormData[field] = item[field].join(', ');
      } else {
        initialFormData[field] = item[field] || '';
      }
    });
    
    setFormData(initialFormData);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (item: any) => {
    setCurrentItem(item);
    setIsDeleteModalOpen(true);
  };
  const uploadFile = async (file: File): Promise<string> => {
    try {
      console.log(`Starting upload to ${contentType} bucket...`);
      console.log(`File details: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)}MB)`);

      // Standard upload function for all devices with optimized parameters
      const publicUrl = await uploadFileWithProgress(
        file,
        contentType,
        {
          onProgress: (progress) => {
            setUploadProgress(progress);
          },
          maxRetries: 3,
          retryDelay: 3000, // Increased delay to give more time between retries
          timeout: 180000, // 3 minutes - longer timeout for larger files and slower connections
        }
      );

      console.log('Upload successful. Generated public URL:', publicUrl);
      return publicUrl;
    } catch (error) {
      console.error('File upload process failed:', error);

      if (error instanceof UploadError) {
        // Handle specific upload errors with clear messages
        switch (error.code) {
          case 'FILE_TOO_LARGE':
            throw new Error('File size too large. Maximum size is 10MB.');
          case 'NO_AUTH':
            throw new Error('Authentication expired. Please log in again.');
          case 'NETWORK_ERROR':
            throw new Error('Network error. Please check your internet connection and try again.');
          case 'TIMEOUT':
            throw new Error('Upload timed out. Please try again with a smaller file or better connection.');
          case 'HTTP_404':
            throw new Error(`Storage bucket "${contentType}" not found. Please contact support.`);
          case 'HTTP_403':
            throw new Error('Insufficient permissions to upload. Please check your admin role.');
          default:
            throw new Error(`Upload failed: ${error.message}`);
        }
      }

      // Standard error handling
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error('Upload failed due to unknown error');
      }
    }
  };      const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      console.log('Starting form submission process');
      
      // Set initial progress indicator
      setUploadProgress(5);
      
      let fileUrl = '';
      if (fileToUpload) {
        console.log('Uploading file...');
        
        try {
          // Standard upload process for all devices
          fileUrl = await uploadFile(fileToUpload);
          console.log('File uploaded successfully. URL:', fileUrl);
        } catch (uploadError) {
          console.error('File upload failed:', uploadError);
          setUploadProgress(0);
          toast.error(`File upload failed: ${uploadError instanceof Error ? uploadError.message : 'Unknown error'}`);
          setIsLoading(false);
          return;
        }
      } else {
        // Skip to 85% if no file to upload
        setUploadProgress(85);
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

      console.log(`Inserting into table: ${tableName}`);
      
      // Always move to 90% before database insert
      setUploadProgress(90);
      
      const { data, error } = await supabase
        .from(tableName)
        .insert([insertData])
        .select();

      if (error) {
        console.error('Database insert error:', error);
        throw new Error(`Error adding item: ${error.message}`);
      }

      console.log('Insert successful. Result:', data);
      
      // Complete the progress
      setUploadProgress(100);
      
      // Show 100% completion briefly
      await new Promise(resolve => setTimeout(resolve, 300));
      
      toast.success(`${contentType.slice(0, -1)} added successfully!`);
      setIsAddModalOpen(false);
      onRefresh();
      resetForm();
      
      // Refresh local data
      const { data: refreshedData } = await supabase
        .from(tableName)
        .select('*')
        .order('created_at', { ascending: false });
      if (refreshedData) setItems(refreshedData);
    } catch (error: any) {
      setUploadProgress(0); // Reset on error
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(errorMessage);
      console.error('Error adding content:', error);
    } finally {
      setIsLoading(false);
      setTimeout(() => setUploadProgress(0), 800); // Reset progress after delay
    }
  };
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem) return;
    setIsLoading(true);

    try {
      console.log('Starting edit submission process');
      
      // Standard starting progress indicator for all devices
      setUploadProgress(5);
      
      let fileUrl = '';
      if (fileToUpload) {
        console.log('Uploading new file...');
        
        try {
          // Use standard uploadFile function for all devices
          fileUrl = await uploadFile(fileToUpload);
          console.log('File uploaded successfully. URL:', fileUrl);
        } catch (error) {
          console.error('File upload failed:', error);
          setUploadProgress(0);
          toast.error(`File upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
          setIsLoading(false);
          return;
        }
      } else {
        // Skip to 85% if no file to upload
        setUploadProgress(85);
      }

      // Prepare data for update
      const updateData = { ...formData };
      
      // Handle tags if it's a string
      if (typeof updateData.tags === 'string') {
        updateData.tags = updateData.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag !== '');
      }

      // Add the file URL if a new file was uploaded
      if (fileUrl) {
        updateData[fileField] = fileUrl;
      }

      // Update timestamp
      updateData.updated_at = new Date().toISOString();
      
      console.log(`Updating item ID: ${currentItem.id} in table: ${tableName}`);
      
      // Always move to 90% before database update
      setUploadProgress(90);

      const { error } = await supabase
        .from(tableName)
        .update(updateData)
        .eq('id', currentItem.id);

      if (error) {
        console.error('Database update error:', error);
        throw new Error(`Error updating item: ${error.message}`);
      }

      // Complete the progress
      setUploadProgress(100);
      
      // Brief moment to show 100% completion
      await new Promise(resolve => setTimeout(resolve, 300));

      toast.success(`${contentType.slice(0, -1)} updated successfully!`);
      setIsEditModalOpen(false);
      onRefresh();
      resetForm();
      
      // Refresh local data
      const { data: refreshedData } = await supabase
        .from(tableName)
        .select('*')
        .order('created_at', { ascending: false });
      if (refreshedData) setItems(refreshedData);
      
    } catch (error: any) {
      setUploadProgress(0); // Reset on error
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Update failed: ${errorMessage}`);
      console.error('Error updating content:', error);
    } finally {
      setIsLoading(false);
      setTimeout(() => setUploadProgress(0), 800); // Reset progress after delay
    }
  };

  const handleDelete = async () => {
    if (!currentItem) return;
    setIsLoading(true);

    try {
      console.log(`Deleting item with ID: ${currentItem.id} from ${tableName}`);
      
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', currentItem.id);

      if (error) {
        console.error('Delete error:', error);
        throw new Error(`Error deleting item: ${error.message}`);
      }

      console.log('Delete successful');
      
      // Show success and wait briefly for better UX
      toast.success(`${contentType.slice(0, -1)} deleted successfully!`);
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setIsDeleteModalOpen(false);
      onRefresh();
      resetForm();
      
      // Refresh local data
      const { data: refreshedData } = await supabase
        .from(tableName)
        .select('*')
        .order('created_at', { ascending: false });
      if (refreshedData) setItems(refreshedData);
      
    } catch (error: any) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Failed to delete: ${errorMessage}`);
      console.error('Error deleting content:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderFormFields = () => {
    switch (contentType) {
      case 'memes':
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter meme title"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                name="category"
                value={formData.category || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                required
              >
                <option value="">Select category</option>
                <option value="Reaction">Reaction</option>
                <option value="Classic">Classic</option>
                <option value="Music">Music</option>
                <option value="Decision">Decision</option>
                <option value="Challenge">Challenge</option>
              </select>
            </div>
            {renderFileUploadArea()}
            <div>
              <label className="block text-sm font-medium mb-2">Alt Text</label>
              <input
                type="text"
                name="alt_text"
                value={formData.alt_text || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Descriptive text for the image"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags || ''}
                onChange={handleTagsChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="funny, viral, trending"
              />
            </div>
          </div>
        );
      case 'animations':
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter animation title"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                name="category"
                value={formData.category || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                required
              >
                <option value="">Select category</option>
                <option value="Movies">Movies</option>
                <option value="Classics">Classics</option>
                <option value="Food">Food</option>
                <option value="Animals">Animals</option>
                <option value="Cartoons">Cartoons</option>
              </select>
            </div>
            {renderFileUploadArea()}
            <div>
              <label className="block text-sm font-medium mb-2">Duration (seconds)</label>
              <input
                type="number"
                name="duration"
                value={formData.duration || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Duration in seconds"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags || ''}
                onChange={handleTagsChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="funny, animation, loop"
              />
            </div>
          </div>
        );
      case 'comics':
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter comic title"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Author</label>
              <input
                type="text"
                name="author"
                value={formData.author || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Comic author"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                name="category"
                value={formData.category || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                required
              >
                <option value="">Select category</option>
                <option value="Superhero">Superhero</option>
                <option value="Slice of Life">Slice of Life</option>
                <option value="Origin Story">Origin Story</option>
                <option value="Mystery">Mystery</option>
                <option value="Fantasy">Fantasy</option>
                <option value="Horror">Horror</option>
              </select>
            </div>
            {renderFileUploadArea()}
            <div>
              <label className="block text-sm font-medium mb-2">Pages</label>
              <input
                type="number"
                name="pages"
                value={formData.pages || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Number of pages"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags || ''}
                onChange={handleTagsChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="adventure, comedy, action"
              />
            </div>
          </div>
        );
      case 'news':
        return (
          <div className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter news title"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Author</label>
              <input
                type="text"
                name="author"
                value={formData.author || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Article author"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                name="category"
                value={formData.category || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                required
              >
                <option value="">Select category</option>
                <option value="Technology">Technology</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Sports">Sports</option>
                <option value="Politics">Politics</option>
                <option value="Science">Science</option>
                <option value="Health">Health</option>
                <option value="Business">Business</option>
              </select>
            </div>
            {renderFileUploadArea()}
            <div>
              <label className="block text-sm font-medium mb-2">Content</label>
              <textarea
                name="content"
                value={formData.content || ''}
                onChange={handleInputChange}
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter the full article content..."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Published Date</label>
              <input
                type="datetime-local"
                name="published_date"
                value={formData.published_date || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags || ''}
                onChange={handleTagsChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="breaking, trending, exclusive"
              />
            </div>
          </div>
        );
      case 'movies':
        return (
          <div className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter movie title"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Director</label>
              <input
                type="text"
                name="director"
                value={formData.director || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Movie director"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Genre</label>
                <select
                  name="genre"
                  value={formData.genre || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  required
                >
                  <option value="">Select genre</option>
                  <option value="Action">Action</option>
                  <option value="Comedy">Comedy</option>
                  <option value="Drama">Drama</option>
                  <option value="Horror">Horror</option>
                  <option value="Romance">Romance</option>
                  <option value="Sci-Fi">Sci-Fi</option>
                  <option value="Thriller">Thriller</option>
                  <option value="Adventure">Adventure</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Release Year</label>
                <input
                  type="number"
                  name="release_year"
                  value={formData.release_year || ''}
                  onChange={handleInputChange}
                  min="1900"
                  max={new Date().getFullYear() + 5}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="2024"
                  required
                />
              </div>
            </div>
            {renderFileUploadArea()}
            <div>
              <label className="block text-sm font-medium mb-2">Rating (0-10)</label>
              <input
                type="number"
                name="rating"
                value={formData.rating || ''}
                onChange={handleInputChange}
                min="0"
                max="10"
                step="0.1"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="8.5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Trailer URL</label>
              <input
                type="url"
                name="trailer_url"
                value={formData.trailer_url || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter movie description..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags || ''}
                onChange={handleTagsChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="blockbuster, action, superhero"
              />
            </div>
          </div>
        );
      case 'series':
        return (
          <div className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter series title"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Creator</label>
              <input
                type="text"
                name="creator"
                value={formData.creator || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Series creator"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Genre</label>
                <select
                  name="genre"
                  value={formData.genre || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  required
                >
                  <option value="">Select genre</option>
                  <option value="Drama">Drama</option>
                  <option value="Comedy">Comedy</option>
                  <option value="Action">Action</option>
                  <option value="Crime">Crime</option>
                  <option value="Mystery">Mystery</option>
                  <option value="Romance">Romance</option>
                  <option value="Sci-Fi">Sci-Fi</option>
                  <option value="Fantasy">Fantasy</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Seasons</label>
                <input
                  type="number"
                  name="seasons"
                  value={formData.seasons || ''}
                  onChange={handleInputChange}
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="1"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Status</label>
              <select
                name="status"
                value={formData.status || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                required
              >
                <option value="">Select status</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </div>
            {renderFileUploadArea()}
            <div>
              <label className="block text-sm font-medium mb-2">Trailer URL</label>
              <input
                type="url"
                name="trailer_url"
                value={formData.trailer_url || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter series description..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags || ''}
                onChange={handleTagsChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="binge-worthy, drama, award-winning"
              />
            </div>
          </div>
        );
      case 'anime':
        return (
          <div className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter anime title"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Studio</label>
              <input
                type="text"
                name="studio"
                value={formData.studio || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Animation studio"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Genre</label>
                <select
                  name="genre"
                  value={formData.genre || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  required
                >
                  <option value="">Select genre</option>
                  <option value="Shonen">Shonen</option>
                  <option value="Seinen">Seinen</option>
                  <option value="Shoujo">Shoujo</option>
                  <option value="Josei">Josei</option>
                  <option value="Isekai">Isekai</option>
                  <option value="Mecha">Mecha</option>
                  <option value="Romance">Romance</option>
                  <option value="Horror">Horror</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Episodes</label>
                <input
                  type="number"
                  name="episodes"
                  value={formData.episodes || ''}
                  onChange={handleInputChange}
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="12"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Status</label>
              <select
                name="status"
                value={formData.status || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                required
              >
                <option value="">Select status</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </div>
            {renderFileUploadArea()}
            <div>
              <label className="block text-sm font-medium mb-2">Trailer URL</label>
              <input
                type="url"
                name="trailer_url"
                value={formData.trailer_url || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter anime description..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags || ''}
                onChange={handleTagsChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="shounen, action, friendship"
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  // Render content in card format for grid view
  const renderContentCards = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-6">
      <AnimatePresence>
        {filteredItems.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -4, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group cursor-pointer"
          >
            {/* Image/Preview */}
            <div className="relative h-40 sm:h-48 bg-gray-200 dark:bg-gray-700 overflow-hidden">
              {item[contentTypeMap[contentType].fileField] ? (
                <img 
                  src={item[contentTypeMap[contentType].fileField]} 
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <FaUpload className="text-gray-400 text-3xl sm:text-4xl" />
                </div>
              )}
              
              {/* Overlay with actions */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-300 flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(item[contentTypeMap[contentType].fileField], '_blank');
                    }}
                    className="p-2 sm:p-3 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                    title="View"
                  >
                    <FaEye className="text-sm sm:text-base" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditModal(item);
                    }}
                    className="p-2 sm:p-3 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                    title="Edit"
                  >
                    <FaEdit className="text-sm sm:text-base" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      openDeleteModal(item);
                    }}
                    className="p-2 sm:p-3 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                    title="Delete"
                  >
                    <FaTrash className="text-sm sm:text-base" />
                  </motion.button>
                </div>
              </div>
            </div>
            
            {/* Content */}
            <div className="p-3 sm:p-4">
              <h3 className="font-semibold text-base sm:text-lg mb-2 line-clamp-2">{item.title}</h3>
              <div className="flex flex-wrap gap-1 sm:gap-2 mb-2 sm:mb-3">
                <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                  {item.category}
                </span>
                {item.author && (
                  <span className="px-2 py-1 bg-secondary/10 text-secondary text-xs rounded-full">
                    by {item.author}
                  </span>
                )}
                {item.duration && (
                  <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-full">
                    {item.duration}s
                  </span>
                )}
                {item.pages && (
                  <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-full">
                    {item.pages} pages
                  </span>
                )}
              </div>
              
              {/* Tags */}
              {item.tags && Array.isArray(item.tags) && item.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2 sm:mb-3">
                  {item.tags.slice(0, 2).map((tag: string, index: number) => (
                    <span 
                      key={index}
                      className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-xs rounded-md"
                    >
                      #{tag}
                    </span>
                  ))}
                  {item.tags.length > 2 && (
                    <span className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-xs rounded-md">
                      +{item.tags.length - 2}
                    </span>
                  )}
                </div>
              )}
              
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Created {new Date(item.created_at).toLocaleDateString()}
              </p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );

  // Determine column headings based on content type
  const getTableHeadings = () => {
    switch (contentType) {
      case 'memes':
        return (
          <tr>
            <th className="py-3 px-4 text-left">Title</th>
            <th className="py-3 px-4 text-left">Category</th>
            <th className="py-3 px-4 text-left">Created At</th>
            <th className="py-3 px-4 text-center">Actions</th>
          </tr>
        );
      case 'animations':
        return (
          <tr>
            <th className="py-3 px-4 text-left">Title</th>
            <th className="py-3 px-4 text-left">Category</th>
            <th className="py-3 px-4 text-left">Duration</th>
            <th className="py-3 px-4 text-left">Created At</th>
            <th className="py-3 px-4 text-center">Actions</th>
          </tr>
        );
      case 'comics':
        return (
          <tr>
            <th className="py-3 px-4 text-left">Title</th>
            <th className="py-3 px-4 text-left">Author</th>
            <th className="py-3 px-4 text-left">Category</th>
            <th className="py-3 px-4 text-left">Pages</th>
            <th className="py-3 px-4 text-left">Created At</th>
            <th className="py-3 px-4 text-center">Actions</th>
          </tr>
        );
      default:
        return null;
    }
  };

  // Render table rows based on content type
  const renderTableRow = (item: any) => {
    const createdAt = new Date(item.created_at).toLocaleDateString();
    
    switch (contentType) {
      case 'memes':
        return (
          <motion.tr 
            key={item.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="hover:bg-gray-50 dark:hover:bg-gray-750"
          >
            <td className="py-3 px-4">{item.title}</td>
            <td className="py-3 px-4">{item.category}</td>
            <td className="py-3 px-4">{createdAt}</td>
            <td className="py-3 px-4">
              <div className="flex justify-center gap-2">
                <button
                  className="text-secondary hover:text-secondary/80"
                  aria-label="Edit"
                  onClick={() => openEditModal(item)}
                >
                  <FaEdit />
                </button>
                <button
                  className="text-red-500 hover:text-red-400"
                  aria-label="Delete"
                  onClick={() => openDeleteModal(item)}
                >
                  <FaTrash />
                </button>
              </div>
            </td>
          </motion.tr>
        );
      case 'animations':
        return (
          <motion.tr 
            key={item.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="hover:bg-gray-50 dark:hover:bg-gray-750"
          >
            <td className="py-3 px-4">{item.title}</td>
            <td className="py-3 px-4">{item.category}</td>
            <td className="py-3 px-4">{item.duration}s</td>
            <td className="py-3 px-4">{createdAt}</td>
            <td className="py-3 px-4">
              <div className="flex justify-center gap-2">
                <button
                  className="text-secondary hover:text-secondary/80"
                  aria-label="Edit"
                  onClick={() => openEditModal(item)}
                >
                  <FaEdit />
                </button>
                <button
                  className="text-red-500 hover:text-red-400"
                  aria-label="Delete"
                  onClick={() => openDeleteModal(item)}
                >
                  <FaTrash />
                </button>
              </div>
            </td>
          </motion.tr>
        );
      case 'comics':
        return (
          <motion.tr 
            key={item.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="hover:bg-gray-50 dark:hover:bg-gray-750"
          >
            <td className="py-3 px-4">{item.title}</td>
            <td className="py-3 px-4">{item.author}</td>
            <td className="py-3 px-4">{item.category}</td>
            <td className="py-3 px-4">{item.pages}</td>
            <td className="py-3 px-4">{createdAt}</td>
            <td className="py-3 px-4">
              <div className="flex justify-center gap-2">
                <button
                  className="text-secondary hover:text-secondary/80"
                  aria-label="Edit"
                  onClick={() => openEditModal(item)}
                >
                  <FaEdit />
                </button>
                <button
                  className="text-red-500 hover:text-red-400"
                  aria-label="Delete"
                  onClick={() => openDeleteModal(item)}
                >
                  <FaTrash />
                </button>
              </div>
            </td>
          </motion.tr>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with search and actions - Show immediately */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${contentType}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {/* View toggle */}
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'grid' 
                  ? 'bg-white dark:bg-gray-600 shadow-sm' 
                  : 'hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
              title="Grid view"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'table' 
                  ? 'bg-white dark:bg-gray-600 shadow-sm' 
                  : 'hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
              title="Table view"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
              </svg>
            </button>
          </div>
            <Button
            leftIcon={<FaPlus />}
            onClick={openAddModal}
            className="whitespace-nowrap"
          >
            Add {
              contentType === 'memes' ? 'Meme' : 
              contentType === 'animations' ? 'Animation' : 
              contentType === 'comics' ? 'Comic' : 
              contentType === 'news' ? 'News' : 
              contentType === 'movies' ? 'Movie' : 
              contentType === 'series' ? 'Series' : 
              'Anime'
            }
          </Button>
        </div>
      </div>

      {/* Content display */}
      {isDataLoading ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-16 space-y-6"
        >
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary"></div>
          <p className="text-lg font-medium text-gray-600 dark:text-gray-400">
            Loading {contentType}...
          </p>
        </motion.div>
      ) : filteredItems.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          <div className="text-6xl mb-4">
            {contentType === 'memes' ? '🎭' : contentType === 'animations' ? '🎬' : '📚'}
          </div>
          <h3 className="text-xl font-semibold mb-2">
            {searchTerm ? 'No results found' : `No ${contentType} yet`}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {searchTerm 
              ? `Try adjusting your search terms`
              : `Start by adding your first ${contentType.slice(0, -1)}`
            }
          </p>          {!searchTerm && (
            <Button onClick={openAddModal} leftIcon={<FaPlus />}>
              Add {
                contentType === 'memes' ? 'Meme' : 
                contentType === 'animations' ? 'Animation' : 
                contentType === 'comics' ? 'Comic' : 
                contentType === 'news' ? 'News' : 
                contentType === 'movies' ? 'Movie' : 
                contentType === 'series' ? 'Series' : 
                'Anime'
              }
            </Button>
          )}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {viewMode === 'grid' ? renderContentCards() : (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    {getTableHeadings()}
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredItems.map(item => renderTableRow(item))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden"
            >
              <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 py-3 sm:py-4">
                <div className="flex items-center justify-between">                  <h3 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    Add New {
                      contentType === 'memes' ? 'Meme' : 
                      contentType === 'animations' ? 'Animation' : 
                      contentType === 'comics' ? 'Comic' : 
                      contentType === 'news' ? 'News Article' : 
                      contentType === 'movies' ? 'Movie' : 
                      contentType === 'series' ? 'TV Series' : 
                      'Anime'
                    }
                  </h3>
                  <button
                    onClick={() => setIsAddModalOpen(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                    disabled={isLoading}
                  >
                    <FaTimes className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>
              
              <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(95vh-80px)] sm:max-h-[calc(90vh-120px)]">
                <form onSubmit={handleAddSubmit} className="space-y-4 sm:space-y-6">
                  {renderFormFields()}
                  <div className="flex flex-col sm:flex-row gap-3 pt-4 sm:pt-6 border-t border-gray-200 dark:border-gray-700">
                    <Button
                      variant="outline"
                      onClick={() => setIsAddModalOpen(false)}
                      disabled={isLoading}
                      isFullWidth
                      className="sm:w-auto order-2 sm:order-1"
                    >
                      Cancel
                    </Button>                    <Button
                      type="submit"
                      isLoading={isLoading}
                      isFullWidth
                      className="sm:w-auto order-1 sm:order-2"
                    >
                      Create {
                        contentType === 'memes' ? 'Meme' : 
                        contentType === 'animations' ? 'Animation' : 
                        contentType === 'comics' ? 'Comic' : 
                        contentType === 'news' ? 'News Article' : 
                        contentType === 'movies' ? 'Movie' : 
                        contentType === 'series' ? 'TV Series' : 
                        'Anime'
                      }
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden"
            >
              <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 py-3 sm:py-4">
                <div className="flex items-center justify-between">                  <h3 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    Edit {
                      contentType === 'memes' ? 'Meme' : 
                      contentType === 'animations' ? 'Animation' : 
                      contentType === 'comics' ? 'Comic' : 
                      contentType === 'news' ? 'News Article' : 
                      contentType === 'movies' ? 'Movie' : 
                      contentType === 'series' ? 'TV Series' : 
                      'Anime'
                    }
                  </h3>
                  <button
                    onClick={() => setIsEditModalOpen(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                    disabled={isLoading}
                  >
                    <FaTimes className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>
              
              <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(95vh-80px)] sm:max-h-[calc(90vh-120px)]">
                <form onSubmit={handleEditSubmit} className="space-y-4 sm:space-y-6">
                  {renderFormFields()}
                  <div className="flex flex-col sm:flex-row gap-3 pt-4 sm:pt-6 border-t border-gray-200 dark:border-gray-700">
                    <Button
                      variant="outline"
                      onClick={() => setIsEditModalOpen(false)}
                      disabled={isLoading}
                      isFullWidth
                      className="sm:w-auto order-2 sm:order-1"
                    >
                      Cancel
                    </Button>                    <Button
                      type="submit"
                      isLoading={isLoading}
                      isFullWidth
                      className="sm:w-auto order-1 sm:order-2"
                    >
                      Update {
                        contentType === 'memes' ? 'Meme' : 
                        contentType === 'animations' ? 'Animation' : 
                        contentType === 'comics' ? 'Comic' : 
                        contentType === 'news' ? 'News Article' : 
                        contentType === 'movies' ? 'Movie' : 
                        contentType === 'series' ? 'TV Series' : 
                        'Anime'
                      }
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md"
            >
              <div className="p-6">
                <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 dark:bg-red-900/20 rounded-full">
                  <FaTrash className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="text-xl font-bold text-center mb-2">Confirm Delete</h3>
                <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
                  Are you sure you want to delete <span className="font-semibold">"{currentItem?.title}"</span>? 
                  This action cannot be undone.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setIsDeleteModalOpen(false)}
                    disabled={isLoading}
                    isFullWidth
                    className="sm:w-auto"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleDelete}
                    isLoading={isLoading}
                    isFullWidth
                    className="bg-red-600 hover:bg-red-700 text-white border-red-600 sm:w-auto"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ContentManager;