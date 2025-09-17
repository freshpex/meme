import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaSave, FaHeart } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

type FavoriteItem = {
  id: string;
  user_id: string;
  content_id: string;
  content_type: 'meme' | 'animation' | 'comic';
  title: string;
  thumbnail_url: string;
  created_at: string;
};

const UserProfile = () => {
  const { user, profile } = useAuth();
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [activeTab, setActiveTab] = useState<'profile' | 'favorites'>('profile');

  useEffect(() => {
    if (profile) {
      setUsername(profile.username || '');
    }
    
    fetchFavorites();
  }, [profile]);

  const fetchFavorites = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) {
        throw error;
      }
      
      setFavorites(data || []);
    } catch (err) {
      console.error('Error fetching favorites:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) return;
    
    try {
      setIsLoading(true);
      setMessage(null);
      
      const { error } = await supabase
        .from('profiles')
        .update({
          username,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);
      
      if (error) {
        throw error;
      }
      
      setMessage({ text: 'Profile updated successfully', type: 'success' });
    } catch (err: any) {
      console.error('Error updating profile:', err);
      setMessage({ text: err.message || 'Failed to update profile', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFavorite = async (id: string) => {
    if (!user) return;
    
    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);
      
      if (error) {
        throw error;
      }
      
      // Update favorites list
      setFavorites(favorites.filter(item => item.id !== id));
    } catch (err) {
      console.error('Error removing favorite:', err);
    }
  };

  if (!user || !profile) {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container mx-auto px-4 py-8"
    >
      <h1 className="text-3xl md:text-4xl font-bold mb-8">My Profile</h1>
      
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex overflow-x-auto">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 py-4 px-6 text-sm font-medium border-b-2 whitespace-nowrap ${
                activeTab === 'profile'
                  ? 'border-primary text-primary'
                  : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <FaUser />
              Profile Settings
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`flex items-center gap-2 py-4 px-6 text-sm font-medium border-b-2 whitespace-nowrap ${
                activeTab === 'favorites'
                  ? 'border-primary text-primary'
                  : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <FaHeart />
              My Favorites
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'profile' && (
            <div>
              <div className="mb-8">
                <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-4xl mx-auto mb-4">
                  {profile.username ? profile.username[0].toUpperCase() : user.email?.[0].toUpperCase()}
                </div>
                <h2 className="text-xl font-semibold text-center">{profile.username || 'User'}</h2>
                <p className="text-gray-600 dark:text-gray-400 text-center">{user.email}</p>
              </div>

              {message && (
                <div className={`p-4 mb-6 rounded-lg ${
                  message.type === 'success' 
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-200' 
                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-200'
                }`}>
                  {message.text}
                </div>
              )}

              <form onSubmit={handleUpdateProfile}>
                <div className="mb-6">
                  <label className="block mb-2 text-sm font-medium">Username</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <FaUser className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white pl-10 p-2.5 w-full border border-gray-300 dark:border-gray-600 rounded-lg"
                      placeholder="Username"
                    />
                  </div>
                </div>
                
                <div className="mb-6">
                  <label className="block mb-2 text-sm font-medium">Email</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <FaEnvelope className="text-gray-400" />
                    </div>
                    <input
                      type="email"
                      value={user.email || ''}
                      disabled
                      className="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white pl-10 p-2.5 w-full border border-gray-300 dark:border-gray-600 rounded-lg cursor-not-allowed"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                </div>
                
                <Button
                  type="submit"
                  isLoading={isLoading}
                >
                  <FaSave className="mr-2" /> Save Changes
                </Button>
              </form>
            </div>
          )}

          {activeTab === 'favorites' && (
            <div>
              <h2 className="text-xl font-semibold mb-6">My Saved Content</h2>
              
              {isLoading ? (
                <div className="flex justify-center my-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                </div>
              ) : favorites.length === 0 ? (
                <div className="text-center py-12">
                  <FaHeart className="mx-auto text-4xl text-gray-300 dark:text-gray-600 mb-4" />
                  <h3 className="text-xl font-medium mb-2">No favorites yet</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Save memes, animations, and comics to see them here
                  </p>
                  <Button onClick={() => window.location.href = '/'}>
                    Explore Content
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favorites.map((item) => (
                    <div
                      key={item.id}
                      className="relative group cursor-pointer"
                      onClick={() => {
                        window.location.href = `/${item.content_type}s/${item.content_id}`;
                      }}
                    >
                      <Card
                        title={item.title}
                        imageUrl={item.thumbnail_url}
                        category={item.content_type}
                        linkTo={`/${item.content_type}s/${item.content_id}`}
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveFavorite(item.id);
                        }}
                        className="absolute top-2 right-2 bg-white dark:bg-gray-800 p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Remove from favorites"
                      >
                        <FaHeart className="text-red-500" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default UserProfile;