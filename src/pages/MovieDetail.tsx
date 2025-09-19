import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaUser, FaCalendar, FaTags, FaShare, FaPlay, FaStar, FaExternalLinkAlt } from 'react-icons/fa';
import type { Movie } from '../lib/supabase';
import { supabase } from '../lib/supabase';

const MovieDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [relatedMovies, setRelatedMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMovie = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        setError(null);

        // Fetch the specific movie
        const { data: movieData, error: movieError } = await supabase
          .from('movies')
          .select('*')
          .eq('id', id)
          .single();

        if (movieError) {
          console.error('Error fetching movie:', movieError);
          setError('Movie not found');
          return;
        }

        if (movieData) {
          setMovie(movieData);

          // Fetch related movies (same genre, excluding current movie)
          const { data: relatedData } = await supabase
            .from('movies')
            .select('*')
            .eq('genre', movieData.genre)
            .neq('id', id)
            .order('rating', { ascending: false })
            .limit(3);

          setRelatedMovies(relatedData || []);
        } else {
          setError('Movie not found');
        }
      } catch (err) {
        console.error('Unexpected error:', err);
        setError('An unexpected error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMovie();
  }, [id]);

  const renderStars = (rating: number | undefined) => {
    const stars = [];
    const ratingValue = rating || 0;
    const fullStars = Math.floor(ratingValue);
    const hasHalfStar = ratingValue % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={i} className="text-yellow-400" />);
    }

    if (hasHalfStar) {
      stars.push(<FaStar key="half" className="text-yellow-400 opacity-50" />);
    }

    while (stars.length < 5) {
      stars.push(<FaStar key={stars.length} className="text-gray-300 dark:text-gray-600" />);
    }

    return stars;
  };

  const handleShare = async () => {
    if (navigator.share && movie) {
      try {
        await navigator.share({
          title: movie.title,
          text: `Check out this movie: ${movie.title} (${movie.release_year})`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
    }
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center"
      >
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-500 mx-auto"></div>
            <FaPlay className="absolute inset-0 m-auto w-6 h-6 text-purple-500" />
          </div>
          <p className="mt-4 text-lg font-medium">Loading movie...</p>
        </div>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center"
      >
        <div className="text-center max-w-md mx-auto px-4">
          <FaPlay className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Movie Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <button
            onClick={() => navigate('/movies')}
            className="inline-flex items-center px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors duration-300"
          >
            <FaArrowLeft className="mr-2" />
            Back to Movies
          </button>
        </div>
      </motion.div>
    );
  }

  if (!movie) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"
    >
      {/* Navigation Bar */}
      <div className="sticky top-0 z-10 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/movies')}
              className="inline-flex items-center text-purple-500 hover:text-purple-600 transition-colors duration-300"
            >
              <FaArrowLeft className="mr-2" />
              Back to Movies
            </button>
            
            <div className="flex items-center space-x-3">
              {movie.trailer_url && (
                <a
                  href={movie.trailer_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-300"
                >
                  <FaPlay className="mr-2 w-4 h-4" />
                  Trailer
                </a>
              )}
              
              <button
                onClick={handleShare}
                className="inline-flex items-center px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors duration-300"
              >
                <FaShare className="mr-2 w-4 h-4" />
                Share
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Movie Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden"
        >
          {/* Movie Hero Section */}
          <div className="flex flex-col lg:flex-row">
            {/* Poster */}
            <div className="lg:w-1/3 relative">
              <img
                src={movie.poster_url}
                alt={movie.title}
                className="w-full h-64 sm:h-96 lg:h-full object-cover"
              />
              
              {/* Rating Badge */}
              {movie.rating && (
                <div className="absolute top-6 right-6">
                  <div className="flex items-center bg-black/70 text-white px-3 py-2 rounded-lg">
                    <FaStar className="text-yellow-400 w-4 h-4 mr-2" />
                    <span className="font-semibold">{movie.rating.toFixed(1)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Movie Details */}
            <div className="lg:w-2/3 p-6 sm:p-8">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl sm:text-4xl font-bold mb-4 text-gray-900 dark:text-white leading-tight"
              >
                {movie.title}
              </motion.h1>

              {/* Movie Meta Info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-wrap items-center gap-6 text-gray-600 dark:text-gray-300 mb-6"
              >
                <div className="flex items-center">
                  <FaCalendar className="w-4 h-4 mr-2 text-purple-500" />
                  <span className="font-medium">{movie.release_year}</span>
                </div>
                
                <div className="flex items-center">
                  <FaUser className="w-4 h-4 mr-2 text-purple-500" />
                  <span>Directed by {movie.director}</span>
                </div>

                <div className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full font-medium">
                  {movie.genre}
                </div>
              </motion.div>

              {/* Rating Stars */}
              {movie.rating && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center gap-2 mb-6"
                >
                  <div className="flex items-center gap-1">
                    {renderStars(movie.rating)}
                  </div>
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">
                    {movie.rating.toFixed(1)}/10
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    Rating
                  </span>
                </motion.div>
              )}

              {/* Description */}
              {movie.description && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="mb-6"
                >
                  <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
                    Synopsis
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    {movie.description}
                  </p>
                </motion.div>
              )}

              {/* Tags */}
              {movie.tags && movie.tags.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="mb-6"
                >
                  <div className="flex items-center mb-3">
                    <FaTags className="w-4 h-4 mr-2 text-purple-500" />
                    <span className="font-semibold text-gray-900 dark:text-white">Tags</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {movie.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md text-sm font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="flex flex-wrap gap-4"
              >
                {movie.trailer_url && (
                  <a
                    href={movie.trailer_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-300 font-medium"
                  >
                    <FaPlay className="mr-2 w-4 h-4" />
                    Watch Trailer
                    <FaExternalLinkAlt className="ml-2 w-3 h-3" />
                  </a>
                )}
                
                <button
                  onClick={handleShare}
                  className="inline-flex items-center px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors duration-300 font-medium"
                >
                  <FaShare className="mr-2 w-4 h-4" />
                  Share Movie
                </button>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Related Movies */}
        {relatedMovies.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="mt-12"
          >
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
              More {movie.genre} Movies
            </h2>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedMovies.map((relatedMovie, index) => (
                <motion.div
                  key={relatedMovie.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.0 + index * 0.1 }}
                >
                  <Link
                    to={`/movies/${relatedMovie.id}`}
                    className="group block bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
                  >
                    <div className="relative aspect-[2/3] overflow-hidden">
                      <img
                        src={relatedMovie.poster_url}
                        alt={relatedMovie.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      {relatedMovie.rating && (
                        <div className="absolute top-3 right-3">
                          <div className="flex items-center bg-black/70 text-white px-2 py-1 rounded-md text-sm">
                            <FaStar className="text-yellow-400 w-3 h-3 mr-1" />
                            <span>{relatedMovie.rating.toFixed(1)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-purple-500 transition-colors duration-300 line-clamp-2 mb-2">
                        {relatedMovie.title}
                      </h3>
                      
                      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                        <span>{relatedMovie.release_year}</span>
                        <span>{relatedMovie.director}</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default MovieDetail;