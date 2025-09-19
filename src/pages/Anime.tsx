import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlay, FaSearch, FaFilter, FaUser, FaEye, FaListOl } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import type { Anime } from '../lib/supabase';
import { supabase } from '../lib/supabase';

const AnimePage = () => {
  const [anime, setAnime] = useState<Anime[]>([]);
  const [filteredAnime, setFilteredAnime] = useState<Anime[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<string[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'episodes' | 'title'>('newest');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Fetch anime from Supabase
  useEffect(() => {
    const fetchAnime = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const { data, error: supabaseError } = await supabase
          .from('anime')
          .select('*')
          .order('created_at', { ascending: false });

        if (supabaseError) {
          console.error('Error fetching anime:', supabaseError);
          setError('Failed to load anime');
          setAnime([]);
        } else {
          setAnime(data || []);
        }
      } catch (err) {
        console.error('Unexpected error fetching anime:', err);
        setError('An unexpected error occurred');
        setAnime([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnime();
  }, []);

  // Extract unique genres and statuses
  useEffect(() => {
    const uniqueGenres = [...new Set(anime.map(show => show.genre))];
    const uniqueStatuses = [...new Set(anime.map(show => show.status))];
    setGenres(uniqueGenres);
    setStatuses(uniqueStatuses);
  }, [anime]);

  // Filter and sort anime
  useEffect(() => {
    let filtered = anime;

    // Filter by genre
    if (selectedGenre) {
      filtered = filtered.filter(show => show.genre === selectedGenre);
    }

    // Filter by status
    if (selectedStatus) {
      filtered = filtered.filter(show => show.status === selectedStatus);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(show =>
        show.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        show.studio.toLowerCase().includes(searchTerm.toLowerCase()) ||
        show.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        show.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Sort anime
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'episodes':
          return b.episodes - a.episodes;
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    setFilteredAnime(filtered);
  }, [anime, selectedGenre, selectedStatus, searchTerm, sortBy]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ongoing':
        return 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400';
      case 'completed':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400';
      case 'upcoming':
        return 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
    }
  };

  const truncateDescription = (description: string | undefined, maxLength: number = 120) => {
    if (!description) return '';
    if (description.length <= maxLength) return description;
    return description.substring(0, maxLength) + '...';
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"
    >
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="text-6xl mb-6">🎌</div>
            <h1 className="text-4xl sm:text-6xl font-bold mb-6 bg-gradient-to-r from-white to-purple-100 bg-clip-text text-transparent">
              Anime Collection
            </h1>
            <p className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto">
              Discover amazing anime series and movies from Japan
            </p>
          </motion.div>
        </div>
        
        {/* Decorative elements - Cherry blossoms */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
          {[...Array(30)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute text-pink-300/30 text-lg"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -50, 0],
                x: [0, 20, 0],
                rotate: [0, 360],
                opacity: [0.3, 0.8, 0.3],
              }}
              transition={{
                duration: 5 + Math.random() * 3,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            >
              🌸
            </motion.div>
          ))}
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-4 sm:p-6 mb-8"
        >
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            {/* Search Bar */}
            <div className="relative flex-1 w-full">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search anime..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
              />
            </div>

            {/* Genre Filter */}
            <div className="relative w-full lg:w-auto">
              <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="w-full lg:w-48 pl-10 pr-8 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 appearance-none"
              >
                <option value="">All Genres</option>
                {genres.map(genre => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="relative w-full lg:w-auto">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full lg:w-48 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 appearance-none"
              >
                <option value="">All Statuses</option>
                {statuses.map(status => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="relative w-full lg:w-auto">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full lg:w-48 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 appearance-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="episodes">Most Episodes</option>
                <option value="title">Title A-Z</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-4 py-2 rounded-md transition-all duration-300 ${
                  viewMode === 'grid'
                    ? 'bg-indigo-500 text-white shadow-md'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-md transition-all duration-300 ${
                  viewMode === 'list'
                    ? 'bg-indigo-500 text-white shadow-md'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                List
              </button>
            </div>
          </div>
        </motion.div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="relative">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"></div>
                <div className="absolute inset-0 m-auto text-2xl">🎌</div>
              </div>
              <p className="mt-4 text-lg font-medium">Loading anime...</p>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center py-20"
            >
              <div className="text-6xl mb-4">🎌</div>
              <h3 className="text-xl font-semibold mb-2">Unable to load anime</h3>
              <p className="text-gray-500">{error}</p>
            </motion.div>
          ) : filteredAnime.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center py-20"
            >
              <div className="text-6xl mb-4">🎌</div>
              <h3 className="text-xl font-semibold mb-2">No anime found</h3>
              <p className="text-gray-500">
                {searchTerm || selectedGenre || selectedStatus
                  ? 'Try adjusting your search criteria'
                  : 'Check back later for new anime'}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`grid gap-6 ${
                viewMode === 'grid'
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                  : 'grid-cols-1'
              }`}
            >
              {filteredAnime.map((show, index) => (
                <motion.div
                  key={show.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`group bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden ${
                    viewMode === 'list' ? 'flex flex-col sm:flex-row' : ''
                  }`}
                >
                  {/* Anime Poster */}
                  <div className={`relative overflow-hidden ${
                    viewMode === 'list' ? 'sm:w-1/3 h-64 sm:h-auto' : 'aspect-[2/3]'
                  }`}>
                    <img
                      src={show.poster_url}
                      alt={show.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    {/* Status Badge */}
                    <div className="absolute top-3 left-3">
                      <span className={`px-2 py-1 ${getStatusColor(show.status)} text-xs font-semibold rounded-full`}>
                        {show.status.charAt(0).toUpperCase() + show.status.slice(1)}
                      </span>
                    </div>

                    {/* Episodes Badge */}
                    <div className="absolute top-3 right-3">
                      <div className="flex items-center bg-black/70 text-white px-2 py-1 rounded-md text-sm">
                        <FaListOl className="w-3 h-3 mr-1" />
                        <span>{show.episodes} EP</span>
                      </div>
                    </div>

                    {/* Play Button Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="bg-white/20 backdrop-blur-sm rounded-full p-4"
                      >
                        <FaPlay className="w-8 h-8 text-white" />
                      </motion.div>
                    </div>
                  </div>

                  {/* Anime Info */}
                  <div className={`p-4 sm:p-6 flex-1 ${viewMode === 'list' ? 'flex flex-col justify-between' : ''}`}>
                    <div>
                      <h3 className="text-lg font-bold mb-2 group-hover:text-indigo-500 transition-colors duration-300 line-clamp-2">
                        {show.title}
                      </h3>

                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-300 mb-3">
                        <span className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-md text-xs">
                          {show.genre}
                        </span>
                        <span className="mx-2">•</span>
                        <span>{show.episodes} Episodes</span>
                      </div>

                      {/* Studio */}
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-300 mb-3">
                        <FaUser className="w-3 h-3 mr-1" />
                        <span>Studio {show.studio}</span>
                      </div>

                      {/* Description */}
                      {show.description && (
                        <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
                          {truncateDescription(show.description, viewMode === 'list' ? 200 : 100)}
                        </p>
                      )}

                      {/* Tags */}
                      {show.tags && show.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {show.tags.slice(0, 3).map((tag, tagIndex) => (
                            <span
                              key={tagIndex}
                              className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-md"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Action Button */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                      <Link
                        to={`/anime/${show.id}`}
                        className="flex items-center text-indigo-500 hover:text-indigo-600 font-medium transition-colors duration-300"
                      >
                        <FaEye className="w-4 h-4 mr-2" />
                        View Details
                      </Link>
                      
                      {show.trailer_url && (
                        <a
                          href={show.trailer_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center text-gray-500 hover:text-indigo-500 transition-colors duration-300"
                        >
                          <FaPlay className="w-3 h-3 mr-1" />
                          Trailer
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default AnimePage;