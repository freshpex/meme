import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaDownload, FaShare, FaRegHeart, FaHeart, FaPlay, FaPause } from 'react-icons/fa';
import Button from '../components/ui/Button';
import { supabase } from '../lib/supabase';
import type { Animation } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const AnimationDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [animation, setAnimation] = useState<Animation | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const fetchAnimation = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        setError(null);

        // Fetch the animation details
        const { data, error: fetchError } = await supabase
          .from('animations')
          .select('*')
          .eq('id', id)
          .single();

        if (fetchError) {
          throw fetchError;
        }

        if (!data) {
          throw new Error('Animation not found');
        }

        setAnimation(data as Animation);

        // Check if the animation is in user's favorites
        if (user) {
          const { data: favoriteData } = await supabase
            .from('favorites')
            .select('*')
            .eq('user_id', user.id)
            .eq('content_id', id)
            .eq('content_type', 'animation')
            .single();
          
          setIsFavorite(!!favoriteData);
        }
      } catch (err: any) {
        console.error('Error fetching animation details:', err);
        setError(err.message || 'Failed to load animation details');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnimation();
  }, [id, user]);

  const handleDownload = async () => {
    if (!animation) return;
    
    try {
      // Create a temporary anchor element to trigger download
      const link = document.createElement('a');
      link.href = animation.animation_url;
      link.download = `${animation.title.replace(/\s+/g, '-').toLowerCase()}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error downloading animation:', err);
    }
  };

  const handleShare = async () => {
    if (!animation) return;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: animation.title,
          text: `Check out this animation: ${animation.title}`,
          url: window.location.href,
        });
      } else {
        // Fallback to clipboard copy
        await navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing animation:', err);
    }
  };

  const toggleFavorite = async () => {
    if (!animation || !user) {
      if (!user) {
        // Redirect to login if user is not authenticated
        navigate('/login', { state: { from: window.location.pathname } });
      }
      return;
    }
    
    try {
      if (isFavorite) {
        // Remove from favorites
        await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('content_id', animation.id)
          .eq('content_type', 'animation');
      } else {
        // Add to favorites
        await supabase
          .from('favorites')
          .insert([
            {
              user_id: user.id,
              content_id: animation.id,
              content_type: 'animation',
              title: animation.title,
              thumbnail_url: animation.thumbnail_url || animation.animation_url,
            },
          ]);
      }
      
      setIsFavorite(!isFavorite);
    } catch (err) {
      console.error('Error updating favorites:', err);
    }
  };

  const togglePlayback = () => {
    const videoElement = document.getElementById('animation-player') as HTMLVideoElement;
    if (videoElement) {
      if (isPlaying) {
        videoElement.pause();
      } else {
        videoElement.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !animation) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">Oops! Something went wrong</h2>
        <p className="text-lg mb-8">{error || 'Animation not found'}</p>
        <Button onClick={() => navigate('/animations')}>
          <FaArrowLeft className="mr-2" /> Back to Animations
        </Button>
      </div>
    );
  }

  const isVideo = animation.animation_url.endsWith('.mp4') || 
                 animation.animation_url.endsWith('.webm') ||
                 animation.animation_url.includes('video');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container mx-auto px-4 py-8"
    >
      <Button 
        variant="ghost" 
        onClick={() => navigate('/animations')}
        className="mb-6"
      >
        <FaArrowLeft className="mr-2" /> Back to Animations
      </Button>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="md:flex">
          <div className="md:w-2/3 relative">
            {isVideo ? (
              <div className="relative">
                <video 
                  id="animation-player"
                  src={animation.animation_url} 
                  autoPlay
                  controls
                  loop
                  className="w-full h-auto"
                />
                <button 
                  onClick={togglePlayback}
                  className="absolute bottom-4 right-4 bg-black/60 hover:bg-black/80 text-white p-3 rounded-full"
                >
                  {isPlaying ? <FaPause /> : <FaPlay />}
                </button>
              </div>
            ) : (
              <img 
                src={animation.animation_url} 
                alt={animation.title} 
                className="w-full h-auto"
              />
            )}
          </div>
          <div className="p-6 md:w-1/3">
            <h1 className="text-2xl md:text-3xl font-bold mb-4">{animation.title}</h1>
            
            <div className="mb-6">
              <span className="inline-block bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium mb-2">
                {animation.category}
              </span>
              
              <p className="text-gray-600 dark:text-gray-300 mt-2">
                Duration: {animation.duration}s
              </p>
              
              {animation.tags && animation.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {animation.tags.map((tag, index) => (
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
            
            <div className="mt-8">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Added on {new Date(animation.created_at).toLocaleDateString()}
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
        {/* Related animations would go here */}
      </div>
    </motion.div>
  );
};

export default AnimationDetail;