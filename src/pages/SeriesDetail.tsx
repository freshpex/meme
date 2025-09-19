import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaUser, FaTags, FaShare, FaTv, FaList, FaExternalLinkAlt, FaPlay } from 'react-icons/fa';
import type { Series } from '../lib/supabase';
import { supabase } from '../lib/supabase';

const SeriesDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [series, setSeries] = useState<Series | null>(null);
  const [relatedSeries, setRelatedSeries] = useState<Series[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSeries = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        setError(null);

        // Fetch the specific series
        const { data: seriesData, error: seriesError } = await supabase
          .from('series')
          .select('*')
          .eq('id', id)
          .single();

        if (seriesError) {
          console.error('Error fetching series:', seriesError);
          setError('Series not found');
          return;
        }

        if (seriesData) {
          setSeries(seriesData);

          // Fetch related series (same genre, excluding current series)
          const { data: relatedData } = await supabase
            .from('series')
            .select('*')
            .eq('genre', seriesData.genre)
            .neq('id', id)
            .order('seasons', { ascending: false })
            .limit(3);

          setRelatedSeries(relatedData || []);
        } else {
          setError('Series not found');
        }
      } catch (err) {
        console.error('Unexpected error:', err);
        setError('An unexpected error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSeries();
  }, [id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ongoing':
        return 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400';
      case 'completed':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400';
      case 'cancelled':
        return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400';
      case 'upcoming':
        return 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
    }
  };

  const handleShare = async () => {
    if (navigator.share && series) {
      try {
        await navigator.share({
          title: series.title,
          text: `Check out this TV series: ${series.title} (${series.seasons} seasons)`,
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
        className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center"
      >
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-red-500 mx-auto"></div>
            <FaTv className="absolute inset-0 m-auto w-6 h-6 text-red-500" />
          </div>
          <p className="mt-4 text-lg font-medium">Loading TV series...</p>
        </div>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center"
      >
        <div className="text-center max-w-md mx-auto px-4">
          <FaTv className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Series Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <button
            onClick={() => navigate('/series')}
            className="inline-flex items-center px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-300"
          >
            <FaArrowLeft className="mr-2" />
            Back to Series
          </button>
        </div>
      </motion.div>
    );
  }

  if (!series) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"
    >
      {/* Navigation Bar */}
      <div className="sticky top-0 z-10 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/series')}
              className="inline-flex items-center text-red-500 hover:text-red-600 transition-colors duration-300"
            >
              <FaArrowLeft className="mr-2" />
              Back to Series
            </button>
            
            <div className="flex items-center space-x-3">
              {series.trailer_url && (
                <a
                  href={series.trailer_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors duration-300"
                >
                  <FaPlay className="mr-2 w-4 h-4" />
                  Trailer
                </a>
              )}
              
              <button
                onClick={handleShare}
                className="inline-flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-300"
              >
                <FaShare className="mr-2 w-4 h-4" />
                Share
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Series Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden"
        >
          {/* Series Hero Section */}
          <div className="flex flex-col lg:flex-row">
            {/* Poster */}
            <div className="lg:w-1/3 relative">
              <img
                src={series.poster_url}
                alt={series.title}
                className="w-full h-64 sm:h-96 lg:h-full object-cover"
              />
              
              {/* Status Badge */}
              <div className="absolute top-6 left-6">
                <span className={`px-3 py-2 ${getStatusColor(series.status)} font-semibold rounded-lg shadow-lg`}>
                  {series.status.charAt(0).toUpperCase() + series.status.slice(1)}
                </span>
              </div>

              {/* Seasons Badge */}
              <div className="absolute top-6 right-6">
                <div className="flex items-center bg-black/70 text-white px-3 py-2 rounded-lg">
                  <FaList className="w-4 h-4 mr-2" />
                  <span className="font-semibold">{series.seasons} Season{series.seasons !== 1 ? 's' : ''}</span>
                </div>
              </div>
            </div>

            {/* Series Details */}
            <div className="lg:w-2/3 p-6 sm:p-8">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl sm:text-4xl font-bold mb-4 text-gray-900 dark:text-white leading-tight"
              >
                {series.title}
              </motion.h1>

              {/* Series Meta Info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-wrap items-center gap-6 text-gray-600 dark:text-gray-300 mb-6"
              >
                <div className="flex items-center">
                  <FaUser className="w-4 h-4 mr-2 text-red-500" />
                  <span>Created by {series.creator}</span>
                </div>

                <div className="flex items-center">
                  <FaList className="w-4 h-4 mr-2 text-red-500" />
                  <span className="font-medium">{series.seasons} Season{series.seasons !== 1 ? 's' : ''}</span>
                </div>

                <div className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full font-medium">
                  {series.genre}
                </div>
              </motion.div>

              {/* Status Info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mb-6"
              >
                <div className="flex items-center gap-2">
                  <span className="text-gray-700 dark:text-gray-300 font-medium">Status:</span>
                  <span className={`px-3 py-1 ${getStatusColor(series.status)} font-semibold rounded-md`}>
                    {series.status.charAt(0).toUpperCase() + series.status.slice(1)}
                  </span>
                </div>
              </motion.div>

              {/* Description */}
              {series.description && (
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
                    {series.description}
                  </p>
                </motion.div>
              )}

              {/* Tags */}
              {series.tags && series.tags.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="mb-6"
                >
                  <div className="flex items-center mb-3">
                    <FaTags className="w-4 h-4 mr-2 text-red-500" />
                    <span className="font-semibold text-gray-900 dark:text-white">Tags</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {series.tags.map((tag, index) => (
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
                {series.trailer_url && (
                  <a
                    href={series.trailer_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors duration-300 font-medium"
                  >
                    <FaPlay className="mr-2 w-4 h-4" />
                    Watch Trailer
                    <FaExternalLinkAlt className="ml-2 w-3 h-3" />
                  </a>
                )}
                
                <button
                  onClick={handleShare}
                  className="inline-flex items-center px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-300 font-medium"
                >
                  <FaShare className="mr-2 w-4 h-4" />
                  Share Series
                </button>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Related Series */}
        {relatedSeries.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="mt-12"
          >
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
              More {series.genre} Series
            </h2>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedSeries.map((relatedShow, index) => (
                <motion.div
                  key={relatedShow.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.0 + index * 0.1 }}
                >
                  <Link
                    to={`/series/${relatedShow.id}`}
                    className="group block bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
                  >
                    <div className="relative aspect-[2/3] overflow-hidden">
                      <img
                        src={relatedShow.poster_url}
                        alt={relatedShow.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      <div className="absolute top-3 left-3">
                        <span className={`px-2 py-1 ${getStatusColor(relatedShow.status)} text-xs font-semibold rounded-md`}>
                          {relatedShow.status.charAt(0).toUpperCase() + relatedShow.status.slice(1)}
                        </span>
                      </div>

                      <div className="absolute top-3 right-3">
                        <div className="flex items-center bg-black/70 text-white px-2 py-1 rounded-md text-sm">
                          <FaList className="w-3 h-3 mr-1" />
                          <span>{relatedShow.seasons}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-red-500 transition-colors duration-300 line-clamp-2 mb-2">
                        {relatedShow.title}
                      </h3>
                      
                      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                        <span>{relatedShow.creator}</span>
                        <span>{relatedShow.seasons} Season{relatedShow.seasons !== 1 ? 's' : ''}</span>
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

export default SeriesDetail;