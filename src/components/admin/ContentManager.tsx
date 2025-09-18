import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import Button from '../ui/Button';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { motion } from 'framer-motion';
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
    setCurrentItem(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFileToUpload(file);
  };

  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tagString = e.target.value;
    // Convert comma-separated string to array
    const tagsArray = tagString.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
    setFormData((prev) => ({ ...prev, tags: tagsArray }));
  };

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
      
      // Check if bucket exists by listing buckets
      const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
      
      if (bucketError) {
        console.error('Error fetching buckets:', bucketError);
        throw new Error(`Cannot access storage buckets: ${bucketError.message}`);
      }
      
      console.log('Available buckets:', buckets.map(b => b.name));
      
      if (!buckets.some(b => b.name === contentType)) {
        throw new Error(`Bucket "${contentType}" does not exist. Please create it in Supabase.`);
      }
      
      // Upload file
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
          <>
            <div className="mb-4">
              <label className="block mb-1">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                placeholder="Enter meme title"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block mb-1">Category</label>
              <select
                name="category"
                value={formData.category || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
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
            <div className="mb-4">
              <label className="block mb-1">Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                required={!currentItem}
              />
            </div>
            <div className="mb-4">
              <label className="block mb-1">Alt Text</label>
              <input
                type="text"
                name="alt_text"
                value={formData.alt_text || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                placeholder="Descriptive text for the image"
              />
            </div>
            <div className="mb-4">
              <label className="block mb-1">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags || ''}
                onChange={handleTagsChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                placeholder="funny, viral, trending"
              />
            </div>
          </>
        );
      case 'animations':
        return (
          <>
            <div className="mb-4">
              <label className="block mb-1">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                placeholder="Enter animation title"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block mb-1">Category</label>
              <select
                name="category"
                value={formData.category || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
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
            <div className="mb-4">
              <label className="block mb-1">Animation File</label>
              <input
                type="file"
                accept="video/*,image/gif"
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                required={!currentItem}
              />
            </div>
            <div className="mb-4">
              <label className="block mb-1">Duration (seconds)</label>
              <input
                type="number"
                name="duration"
                value={formData.duration || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                placeholder="Duration in seconds"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block mb-1">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags || ''}
                onChange={handleTagsChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                placeholder="funny, animation, loop"
              />
            </div>
          </>
        );
      case 'comics':
        return (
          <>
            <div className="mb-4">
              <label className="block mb-1">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                placeholder="Enter comic title"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block mb-1">Author</label>
              <input
                type="text"
                name="author"
                value={formData.author || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                placeholder="Comic author"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block mb-1">Category</label>
              <select
                name="category"
                value={formData.category || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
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
            <div className="mb-4">
              <label className="block mb-1">Cover Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                required={!currentItem}
              />
            </div>
            <div className="mb-4">
              <label className="block mb-1">Pages</label>
              <input
                type="number"
                name="pages"
                value={formData.pages || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                placeholder="Number of pages"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block mb-1">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags || ''}
                onChange={handleTagsChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                placeholder="adventure, comedy, action"
              />
            </div>
          </>
        );
      default:
        return null;
    }
  };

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
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Manage {contentType.charAt(0).toUpperCase() + contentType.slice(1)}</h2>
        <Button
          leftIcon={<FaPlus />}
          onClick={openAddModal}
        >
          Add New {contentType === 'memes' ? 'Meme' : contentType === 'animations' ? 'Animation' : 'Comic'}
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100 dark:bg-gray-700">
            {getTableHeadings()}
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {items.map(item => renderTableRow(item))}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-xl font-semibold mb-4">
              Add New {contentType === 'memes' ? 'Meme' : contentType === 'animations' ? 'Animation' : 'Comic'}
            </h3>
            <form onSubmit={handleAddSubmit}>
              {renderFormFields()}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsAddModalOpen(false)}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  isLoading={isLoading}
                >
                  Save
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-xl font-semibold mb-4">
              Edit {contentType === 'memes' ? 'Meme' : contentType === 'animations' ? 'Animation' : 'Comic'}
            </h3>
            <form onSubmit={handleEditSubmit}>
              {renderFormFields()}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsEditModalOpen(false)}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  isLoading={isLoading}
                >
                  Update
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full"
          >
            <h3 className="text-xl font-semibold mb-4">Confirm Delete</h3>
            <p className="mb-6">
              Are you sure you want to delete "{currentItem?.title}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setIsDeleteModalOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                variant="outline"
                onClick={handleDelete}
                isLoading={isLoading}
                className="bg-red-600 hover:bg-red-700 text-white border-red-600"
              >
                Delete
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ContentManager;