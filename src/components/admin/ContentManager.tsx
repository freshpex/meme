import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import Button from '../ui/Button';
import { FaPlus, FaEdit, FaTrash, FaEye, FaUpload, FaSearch, FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

type ContentManagerProps = {
  contentType: 'memes' | 'animations' | 'comics';
  items: any[];
  onRefresh: () => void;
};

type FormData = {
  [key: string]: any;
};

const ContentManager = ({ contentType, items, onRefresh }: ContentManagerProps) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({});
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');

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
      tableName: 'comic_books',
      storagePath: 'comics',
      fileField: 'cover_url',
      fields: ['title', 'category', 'tags', 'author', 'pages'],
    },
  };

  const { tableName, fileField, fields } = contentTypeMap[contentType];

  const resetForm = () => {
    setFormData({});
    setFileToUpload(null);
    setPreviewUrl('');
    setCurrentItem(null);
  };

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
    <div className="mb-6">
      <label className="block text-sm font-medium mb-2">
        {contentType === 'memes' ? 'Image' : contentType === 'animations' ? 'Animation File' : 'Cover Image'}
      </label>
      <div
        className={`border-2 border-dashed rounded-xl p-6 transition-all duration-200 ${
          isDragging 
            ? 'border-primary bg-primary/5' 
            : 'border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600'
        }`}
        onDrop={handleFileDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {previewUrl ? (
          <div className="relative">
            <img 
              src={previewUrl} 
              alt="Preview" 
              className="w-full h-48 object-cover rounded-lg mb-4"
            />
            <button
              type="button"
              onClick={() => {
                setPreviewUrl('');
                setFileToUpload(null);
              }}
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
            >
              <FaTimes className="w-3 h-3" />
            </button>
            <p className="text-sm text-center text-gray-600 dark:text-gray-400">
              {fileToUpload?.name} ({((fileToUpload?.size || 0) / 1024 / 1024).toFixed(2)} MB)
            </p>
          </div>
        ) : (
          <div className="text-center">
            <FaUpload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <div className="space-y-2">
              <p className="text-lg font-medium">Drop your file here</p>
              <p className="text-sm text-gray-500">or click to browse</p>
              <input
                type="file"
                accept={contentType === 'animations' ? 'video/*,image/gif' : 'image/*'}
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
                required={!currentItem}
              />
              <label
                htmlFor="file-upload"
                className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm text-sm font-medium bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              >
                <FaUpload className="mr-2" />
                Choose File
              </label>
            </div>
          </div>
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
      
      if (!file) {
        throw new Error('No file provided for upload');
      }
      
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = fileName;
      
      console.log(`Preparing to upload ${filePath} to ${contentType} bucket`);
      
      // Upload file directly (buckets should exist as per user confirmation)
      const { data, error: uploadError } = await supabase.storage
        .from(contentType)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });
      
      if (uploadError) {
        console.error('Upload error details:', uploadError);
        throw new Error(`Error uploading file: ${uploadError.message}`);
      }
      
      console.log('Upload successful:', data);
      
      // Get the public URL
      const { data: { publicUrl } } = supabase.storage
        .from(contentType)
        .getPublicUrl(filePath);
      
      console.log('Generated public URL:', publicUrl);
      
      return publicUrl;
    } catch (error) {
      console.error('File upload process failed:', error);
      throw error;
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      console.log('Starting form submission process');
      console.log('Form data:', formData);
      console.log('File to upload:', fileToUpload ? `${fileToUpload.name} (${fileToUpload.size} bytes)` : 'None');
      
      let fileUrl = '';
      if (fileToUpload) {
        console.log('Uploading file...');
        try {
          fileUrl = await uploadFile(fileToUpload);
          console.log('File uploaded successfully. URL:', fileUrl);
        } catch (uploadError) {
          console.error('File upload failed:', uploadError);
          toast.error(`File upload failed: ${uploadError instanceof Error ? uploadError.message : 'Unknown error'}`);
          setIsLoading(false);
          return;
        }
      }

      // Prepare data for insert
      const insertData = { ...formData };
      
      console.log('Processing form data for submission');
      
      // Handle tags if it's a string
      if (typeof insertData.tags === 'string') {
        insertData.tags = insertData.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag !== '');
        console.log('Processed tags:', insertData.tags);
      }

      // Add the file URL
      if (fileUrl) {
        insertData[fileField] = fileUrl;
        console.log(`Set ${fileField} to:`, fileUrl);
      }

      // Add timestamps
      const now = new Date().toISOString();
      insertData.created_at = now;
      insertData.updated_at = now;

      console.log('Final data to insert:', insertData);
      console.log(`Inserting into table: ${tableName}`);
      
      const { data, error } = await supabase
        .from(tableName)
        .insert([insertData])
        .select();

      if (error) {
        console.error('Database insert error:', error);
        throw new Error(`Error adding item: ${error.message}`);
      }

      console.log('Insert successful. Result:', data);
      toast.success(`${contentType.slice(0, -1)} added successfully!`);
      setIsAddModalOpen(false);
      onRefresh();
      resetForm();
    } catch (error: any) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(errorMessage);
      console.error('Error adding content:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem) return;
    setIsLoading(true);

    try {
      let fileUrl = '';
      if (fileToUpload) {
        fileUrl = await uploadFile(fileToUpload);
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

      const { error } = await supabase
        .from(tableName)
        .update(updateData)
        .eq('id', currentItem.id);

      if (error) {
        throw new Error(`Error updating item: ${error.message}`);
      }

      toast.success(`${contentType.slice(0, -1)} updated successfully!`);
      setIsEditModalOpen(false);
      onRefresh();
      resetForm();
    } catch (error: any) {
      toast.error(error.message);
      console.error('Error updating content:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!currentItem) return;
    setIsLoading(true);

    try {
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', currentItem.id);

      if (error) {
        throw new Error(`Error deleting item: ${error.message}`);
      }

      toast.success(`${contentType.slice(0, -1)} deleted successfully!`);
      setIsDeleteModalOpen(false);
      onRefresh();
      resetForm();
    } catch (error: any) {
      toast.error(error.message);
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
      default:
        return null;
    }
  };

  // Render content in card format for grid view
  const renderContentCards = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <AnimatePresence>
        {filteredItems.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            whileHover={{ y: -4 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
          >
            {/* Image/Preview */}
            <div className="relative h-48 bg-gray-200 dark:bg-gray-700 overflow-hidden">
              {item[contentTypeMap[contentType].fileField] ? (
                <img 
                  src={item[contentTypeMap[contentType].fileField]} 
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <FaUpload className="text-gray-400 text-4xl" />
                </div>
              )}
              
              {/* Overlay with actions */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-2">
                  <button
                    onClick={() => window.open(item[contentTypeMap[contentType].fileField], '_blank')}
                    className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                    title="View"
                  >
                    <FaEye />
                  </button>
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                    title="Edit"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => openDeleteModal(item)}
                    className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                    title="Delete"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
            
            {/* Content */}
            <div className="p-4">
              <h3 className="font-semibold text-lg mb-2 line-clamp-2">{item.title}</h3>
              <div className="flex flex-wrap gap-2 mb-3">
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
                <div className="flex flex-wrap gap-1 mb-3">
                  {item.tags.slice(0, 3).map((tag: string, index: number) => (
                    <span 
                      key={index}
                      className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-md"
                    >
                      #{tag}
                    </span>
                  ))}
                  {item.tags.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-md">
                      +{item.tags.length - 3}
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
      {/* Header with search and actions */}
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
            Add {contentType === 'memes' ? 'Meme' : contentType === 'animations' ? 'Animation' : 'Comic'}
          </Button>
        </div>
      </div>

      {/* Content display */}
      {filteredItems.length === 0 ? (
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
          </p>
          {!searchTerm && (
            <Button onClick={openAddModal} leftIcon={<FaPlus />}>
              Add {contentType === 'memes' ? 'Meme' : contentType === 'animations' ? 'Animation' : 'Comic'}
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
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
            >
              <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    Add New {contentType === 'memes' ? 'Meme' : contentType === 'animations' ? 'Animation' : 'Comic'}
                  </h3>
                  <button
                    onClick={() => setIsAddModalOpen(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                    disabled={isLoading}
                  >
                    <FaTimes className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                <form onSubmit={handleAddSubmit} className="space-y-6">
                  {renderFormFields()}
                  <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <Button
                      variant="outline"
                      onClick={() => setIsAddModalOpen(false)}
                      disabled={isLoading}
                      isFullWidth
                      className="sm:w-auto"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      isLoading={isLoading}
                      isFullWidth
                      className="sm:w-auto"
                    >
                      Create {contentType === 'memes' ? 'Meme' : contentType === 'animations' ? 'Animation' : 'Comic'}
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
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
            >
              <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    Edit {contentType === 'memes' ? 'Meme' : contentType === 'animations' ? 'Animation' : 'Comic'}
                  </h3>
                  <button
                    onClick={() => setIsEditModalOpen(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                    disabled={isLoading}
                  >
                    <FaTimes className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                <form onSubmit={handleEditSubmit} className="space-y-6">
                  {renderFormFields()}
                  <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <Button
                      variant="outline"
                      onClick={() => setIsEditModalOpen(false)}
                      disabled={isLoading}
                      isFullWidth
                      className="sm:w-auto"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      isLoading={isLoading}
                      isFullWidth
                      className="sm:w-auto"
                    >
                      Update {contentType === 'memes' ? 'Meme' : contentType === 'animations' ? 'Animation' : 'Comic'}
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