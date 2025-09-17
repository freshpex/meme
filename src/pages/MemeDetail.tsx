import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaDownload, FaShare, FaRegHeart, FaHeart } from 'react-icons/fa';
import Button from '../components/ui/Button';
import { supabase, addFavorite, removeFavorite, checkIsFavorite } from '../lib/supabase';
import type { Meme } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const MemeDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [meme, setMeme] = useState<Meme | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const fetchMeme = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        setError(null);

        // Fetch the meme details
        const { data, error: fetchError } = await supabase
          .from('memes')
          .select('*')
          .eq('id', id)
          .single();

        if (fetchError) {
          throw fetchError;
        }

        if (!data) {
          throw new Error('Meme not found');
        }

        setMeme(data as Meme);

        // Check if the meme is in user's favorites
        if (user) {
          const isFav = await checkIsFavorite(id, 'meme');
          setIsFavorite(isFav);
        }
      } catch (err: any) {
        console.error('Error fetching meme details:', err);
        setError(err.message || 'Failed to load meme details');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMeme();
  }, [id, user]);

  const handleDownload = async () => {
    if (!meme) return;
    
    try {
      // Create a temporary anchor element to trigger download
      const link = document.createElement('a');
      link.href = meme.image_url;
      link.download = `${meme.title.replace(/\s+/g, '-').toLowerCase()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error downloading meme:', err);
    }
  };

  const handleShare = async () => {
    if (!meme) return;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: meme.title,
          text: `Check out this meme: ${meme.title}`,
          url: window.location.href,
        });
      } else {
        // Fallback to clipboard copy
        await navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing meme:', err);
    }
  };

  const toggleFavorite = async () => {
    if (!meme || !user) {
      if (!user) {
        // Redirect to login if user is not authenticated
        navigate('/login', { state: { from: window.location.pathname } });
      }
      return;
    }
    
    try {
      if (isFavorite) {
        // Remove from favorites
        const { error } = await removeFavorite(meme.id, 'meme');
        if (error) throw error;
      } else {
        // Add to favorites
        const { error } = await addFavorite(meme.id, 'meme', meme.title, meme.image_url);
        if (error) throw error;
      }
      
      setIsFavorite(!isFavorite);
    } catch (err) {
      console.error('Error updating favorites:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !meme) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">Oops! Something went wrong</h2>
        <p className="text-lg mb-8">{error || 'Meme not found'}</p>
        <Button onClick={() => navigate('/memes')}>
          <FaArrowLeft className="mr-2" /> Back to Memes
        </Button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container mx-auto px-4 py-8"
    >
      <Button 
        variant="ghost" 
        onClick={() => navigate('/memes')}
        className="mb-6"
      >
        <FaArrowLeft className="mr-2" /> Back to Memes
      </Button>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="md:flex">
          <div className="md:w-2/3">
            <img 
              src={meme.image_url} 
              alt={meme.alt_text || meme.title} 
              className="w-full h-auto object-contain"
            />
          </div>
          <div className="p-6 md:w-1/3">
            <h1 className="text-2xl md:text-3xl font-bold mb-4">{meme.title}</h1>
            
            <div className="mb-6">
              <span className="inline-block bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium mb-2">
                {meme.category}
              </span>
              
              {meme.tags && meme.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {meme.tags.map((tag, index) => (
                    <span 
                      key={index}
                      className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-md text-xs"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
            
            {meme.alt_text && (
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                {meme.alt_text}
              </p>
            )}
            
            <div className="mt-8">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Added on {new Date(meme.created_at).toLocaleDateString()}
              </p>
            </div>
            
            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={handleDownload}>
                <FaDownload className="mr-2" /> Download
              </Button>
              <Button variant="outline" onClick={handleShare}>
                <FaShare className="mr-2" /> Share
              </Button>
              <Button 
                variant={isFavorite ? 'primary' : 'ghost'} 
                onClick={toggleFavorite}
                className={isFavorite ? 'bg-red-500 hover:bg-red-600' : ''}
              >
                {isFavorite ? <FaHeart className="mr-2" /> : <FaRegHeart className="mr-2" />}
                {isFavorite ? 'Saved' : 'Save'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-xl font-bold mb-6">You might also like</h2>
        {/* Related memes would go here */}
      </div>
    </motion.div>
  );
};

export default MemeDetail;