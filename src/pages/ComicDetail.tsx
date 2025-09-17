import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaDownload, FaShare, FaRegHeart, FaHeart, FaBook, FaUser } from 'react-icons/fa';
import Button from '../components/ui/Button';
import { supabase } from '../lib/supabase';
import type { ComicBook } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const ComicDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [comic, setComic] = useState<ComicBook | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [comicPages, setComicPages] = useState<string[]>([]);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const fetchComic = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        setError(null);

        // Fetch the comic details
        const { data, error: fetchError } = await supabase
          .from('comic_books')
          .select('*')
          .eq('id', id)
          .single();

        if (fetchError) {
          throw fetchError;
        }

        if (!data) {
          throw new Error('Comic book not found');
        }

        setComic(data as ComicBook);

        // Check if the comic is in user's favorites
        if (user) {
          const { data: favoriteData } = await supabase
            .from('favorites')
            .select('*')
            .eq('user_id', user.id)
            .eq('content_id', id)
            .eq('content_type', 'comic')
            .single();
          
          setIsFavorite(!!favoriteData);
        }

        // For demonstration, we'll create mock comic pages
        // In a real app, you would fetch the actual pages from storage
        const mockPages = Array.from({ length: data.pages }, (_, i) => 
          `https://placehold.co/800x1200/${i % 2 === 0 ? 'FF4081' : '9C27B0'}/FFFFFF?text=Page+${i + 1}`
        );
        setComicPages(mockPages);
      } catch (err: any) {
        console.error('Error fetching comic details:', err);
        setError(err.message || 'Failed to load comic details');
      } finally {
        setIsLoading(false);
      }
    };

    fetchComic();
  }, [id, user]);

  const handleDownload = async () => {
    if (!comic) return;
    
    try {
      // In a real app, you would create a PDF or ZIP of all comic pages
      // For this example, we'll just download the cover
      const link = document.createElement('a');
      link.href = comic.cover_url;
      link.download = `${comic.title.replace(/\s+/g, '-').toLowerCase()}-cover.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error downloading comic:', err);
    }
  };

  const handleShare = async () => {
    if (!comic) return;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: comic.title,
          text: `Check out this comic: ${comic.title} by ${comic.author}`,
          url: window.location.href,
        });
      } else {
        // Fallback to clipboard copy
        await navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing comic:', err);
    }
  };

  const toggleFavorite = async () => {
    if (!comic || !user) {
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
          .eq('content_id', comic.id)
          .eq('content_type', 'comic');
      } else {
        // Add to favorites
        await supabase
          .from('favorites')
          .insert([
            {
              user_id: user.id,
              content_id: comic.id,
              content_type: 'comic',
              title: comic.title,
              thumbnail_url: comic.cover_url,
            },
          ]);
      }
      
      setIsFavorite(!isFavorite);
    } catch (err) {
      console.error('Error updating favorites:', err);
    }
  };

  const nextPage = () => {
    if (currentPage < comicPages.length) {
      setCurrentPage(currentPage + 1);
      window.scrollTo(0, 0);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo(0, 0);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !comic) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">Oops! Something went wrong</h2>
        <p className="text-lg mb-8">{error || 'Comic book not found'}</p>
        <Button onClick={() => navigate('/comics')}>
          <FaArrowLeft className="mr-2" /> Back to Comics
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
        onClick={() => navigate('/comics')}
        className="mb-6"
      >
        <FaArrowLeft className="mr-2" /> Back to Comics
      </Button>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden mb-8">
        <div className="md:flex">
          <div className="md:w-1/3 p-6">
            <img 
              src={comic.cover_url} 
              alt={`${comic.title} cover`} 
              className="w-full h-auto object-cover rounded-lg shadow-md"
            />
          </div>
          <div className="p-6 md:w-2/3">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">{comic.title}</h1>
            
            <div className="flex items-center mb-4">
              <FaUser className="mr-2 text-gray-500" />
              <span className="text-lg">{comic.author}</span>
            </div>
            
            <div className="mb-6">
              <span className="inline-block bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium mb-2">
                {comic.category}
              </span>
              
              <div className="flex items-center mt-2">
                <FaBook className="mr-2 text-gray-500" />
                <span>{comic.pages} pages</span>
              </div>
              
              {comic.tags && comic.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {comic.tags.map((tag, index) => (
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
            
            <div className="mt-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Added on {new Date(comic.created_at).toLocaleDateString()}
              </p>
            </div>
            
            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={() => setCurrentPage(1)}>
                Read Now
              </Button>
              <Button variant="outline" onClick={handleDownload}>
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

      {currentPage > 0 && comicPages.length > 0 && (
        <div className="mt-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Reading: Page {currentPage} of {comicPages.length}</h2>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  onClick={prevPage} 
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <Button 
                  size="sm" 
                  onClick={nextPage} 
                  disabled={currentPage === comicPages.length}
                >
                  Next
                </Button>
              </div>
            </div>
            
            <div className="flex justify-center">
              <img 
                src={comicPages[currentPage - 1]} 
                alt={`Page ${currentPage}`} 
                className="max-w-full h-auto rounded-lg shadow-lg"
              />
            </div>
            
            <div className="flex justify-between items-center mt-4">
              <Button 
                onClick={prevPage} 
                disabled={currentPage === 1}
              >
                Previous Page
              </Button>
              <div className="text-center">
                <select
                  value={currentPage}
                  onChange={(e) => setCurrentPage(Number(e.target.value))}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                >
                  {comicPages.map((_, index) => (
                    <option key={index} value={index + 1}>
                      Page {index + 1}
                    </option>
                  ))}
                </select>
              </div>
              <Button 
                onClick={nextPage} 
                disabled={currentPage === comicPages.length}
              >
                Next Page
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-12">
        <h2 className="text-xl font-bold mb-6">More by {comic.author}</h2>
        {/* Related comics would go here */}
      </div>
    </motion.div>
  );
};

export default ComicDetail;