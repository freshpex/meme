import { useState, useEffect } from 'react';
import { FaImage, FaFilm, FaBook, FaNewspaper, FaTv, FaPlay } from 'react-icons/fa';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import ContentManager from '../components/admin/ContentManager';
import { supabase } from '../lib/supabase';
import type { Meme, Animation, ComicBook, News, Movie, Series, Anime } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<'memes' | 'animations' | 'comics' | 'news' | 'movies' | 'series' | 'anime'>('memes');
  const [memes, setMemes] = useState<Meme[]>([]);
  const [animations, setAnimations] = useState<Animation[]>([]);
  const [comics, setComics] = useState<ComicBook[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [series, setSeries] = useState<Series[]>([]);
  const [anime, setAnime] = useState<Anime[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalMemes: 0,
    totalAnimations: 0,
    totalComics: 0,
    totalNews: 0,
    totalMovies: 0,
    totalSeries: 0,
    totalAnime: 0,
  });

  const tabs = [
    { id: 'memes', label: 'Memes', icon: <FaImage />, color: 'from-pink-500 to-rose-500' },
    { id: 'animations', label: 'Animations', icon: <FaFilm />, color: 'from-blue-500 to-cyan-500' },
    { id: 'comics', label: 'Comics', icon: <FaBook />, color: 'from-green-500 to-teal-500' },
    { id: 'news', label: 'News', icon: <FaNewspaper />, color: 'from-orange-500 to-yellow-500' },
    { id: 'movies', label: 'Movies', icon: <FaPlay />, color: 'from-purple-500 to-indigo-500' },
    { id: 'series', label: 'TV Series', icon: <FaTv />, color: 'from-red-500 to-pink-500' },
    { id: 'anime', label: 'Anime', icon: <FaPlay />, color: 'from-indigo-500 to-purple-500' },
  ] as const;

  // Fetch data for all content types with better error handling and timeout
  const fetchData = async () => {
    setIsLoading(true);
    
    // Set a maximum timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      console.warn('Data fetching timed out after 10 seconds');
      setIsLoading(false);
    }, 10000);

    try {
      // Fetch all data in parallel with error handling for each
      const fetchPromises = [
        supabase.from('memes').select('*').order('created_at', { ascending: false }),
        supabase.from('animations').select('*').order('created_at', { ascending: false }),
        supabase.from('comics').select('*').order('created_at', { ascending: false }),
        supabase.from('news').select('*').order('created_at', { ascending: false }),
        supabase.from('movies').select('*').order('created_at', { ascending: false }),
        supabase.from('series').select('*').order('created_at', { ascending: false }),
        supabase.from('anime').select('*').order('created_at', { ascending: false })
      ];

      const results = await Promise.allSettled(fetchPromises);
      
      // Process results with individual error handling
      const [memesResult, animationsResult, comicsResult, newsResult, moviesResult, seriesResult, animeResult] = results;
      
      // Set memes data
      if (memesResult.status === 'fulfilled' && memesResult.value.data) {
        setMemes(memesResult.value.data as Meme[]);
      } else {
        console.error('Error fetching memes:', memesResult.status === 'rejected' ? memesResult.reason : memesResult.value.error);
        setMemes([]);
      }

      // Set animations data
      if (animationsResult.status === 'fulfilled' && animationsResult.value.data) {
        setAnimations(animationsResult.value.data as Animation[]);
      } else {
        console.error('Error fetching animations:', animationsResult.status === 'rejected' ? animationsResult.reason : animationsResult.value.error);
        setAnimations([]);
      }

      // Set comics data
      if (comicsResult.status === 'fulfilled' && comicsResult.value.data) {
        setComics(comicsResult.value.data as ComicBook[]);
      } else {
        console.error('Error fetching comics:', comicsResult.status === 'rejected' ? comicsResult.reason : comicsResult.value.error);
        setComics([]);
      }

      // Set news data
      if (newsResult.status === 'fulfilled' && newsResult.value.data) {
        setNews(newsResult.value.data as News[]);
      } else {
        console.error('Error fetching news:', newsResult.status === 'rejected' ? newsResult.reason : newsResult.value.error);
        setNews([]);
      }

      // Set movies data
      if (moviesResult.status === 'fulfilled' && moviesResult.value.data) {
        setMovies(moviesResult.value.data as Movie[]);
      } else {
        console.error('Error fetching movies:', moviesResult.status === 'rejected' ? moviesResult.reason : moviesResult.value.error);
        setMovies([]);
      }

      // Set series data
      if (seriesResult.status === 'fulfilled' && seriesResult.value.data) {
        setSeries(seriesResult.value.data as Series[]);
      } else {
        console.error('Error fetching series:', seriesResult.status === 'rejected' ? seriesResult.reason : seriesResult.value.error);
        setSeries([]);
      }

      // Set anime data
      if (animeResult.status === 'fulfilled' && animeResult.value.data) {
        setAnime(animeResult.value.data as Anime[]);
      } else {
        console.error('Error fetching anime:', animeResult.status === 'rejected' ? animeResult.reason : animeResult.value.error);
        setAnime([]);
      }
      
    } catch (error) {
      console.error('Critical error fetching data:', error);
      // Even if everything fails, ensure we have empty arrays to avoid UI issues
      setMemes([]);
      setAnimations([]);
      setComics([]);
      setNews([]);
      setMovies([]);
      setSeries([]);
      setAnime([]);
    } finally {
      clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  // Load data on component mount with dependency check
  useEffect(() => {
    // Only fetch if user is admin to avoid unnecessary calls
    if (user && isAdmin) {
      fetchData();
    } else if (!user) {
      // If no user, stop loading
      setIsLoading(false);
    }
  }, [user, isAdmin]);

  // Calculate stats
  useEffect(() => {
    setStats({
      totalMemes: memes.length,
      totalAnimations: animations.length,
      totalComics: comics.length,
      totalNews: news.length,
      totalMovies: movies.length,
      totalSeries: series.length,
      totalAnime: anime.length,
    });
  }, [memes, animations, comics, news, movies, series, anime]);

  const renderStatsCards = () => {
    const statsData = [
      { label: 'Memes', count: stats.totalMemes, icon: <FaImage />, color: 'from-pink-500 to-rose-500' },
      { label: 'Animations', count: stats.totalAnimations, icon: <FaFilm />, color: 'from-blue-500 to-cyan-500' },
      { label: 'Comics', count: stats.totalComics, icon: <FaBook />, color: 'from-green-500 to-teal-500' },
      { label: 'News', count: stats.totalNews, icon: <FaNewspaper />, color: 'from-orange-500 to-yellow-500' },
      { label: 'Movies', count: stats.totalMovies, icon: <FaPlay />, color: 'from-purple-500 to-indigo-500' },
      { label: 'TV Series', count: stats.totalSeries, icon: <FaTv />, color: 'from-red-500 to-pink-500' },
      { label: 'Anime', count: stats.totalAnime, icon: <FaPlay />, color: 'from-indigo-500 to-purple-500' },
    ];

    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {statsData.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
          >
            <div className={`bg-gradient-to-r ${stat.color} p-3 sm:p-4`}>
              <div className="flex items-center justify-between">
                <div className="text-white">
                  <p className="text-xs sm:text-sm font-medium opacity-90">{stat.label}</p>
                  <p className="text-lg sm:text-2xl font-bold">{stat.count}</p>
                </div>
                <div className="text-white text-base sm:text-xl opacity-80">
                  {stat.icon}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  // Restrict access to admins only
  if (user === null) {
    return <Navigate to="/login" replace />;
  }

  if (user && !isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh]">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="text-gray-600 dark:text-gray-400">
          You don't have permission to access the admin dashboard.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6 sm:space-y-8 px-4 sm:px-0"
    >
      {/* Header */}
      <div className="text-center">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-display bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-4"
        >
          Admin Dashboard
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-lg text-gray-600 dark:text-gray-400"
        >
          Manage your content and grow your platform
        </motion.p>
      </div>

      {/* Stats Cards */}
      {renderStatsCards()}

      {/* Content Management */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden"
      >
        {/* Tab Navigation - Enhanced Mobile Design */}
        <div className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700">
          <nav className="flex overflow-x-auto scrollbar-hide px-1 sm:px-0 gap-1 sm:gap-0">
            {tabs.map((tab, index) => (
              <motion.button
                key={tab.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 sm:gap-3 py-3 sm:py-4 px-2 sm:px-6 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap transition-all duration-300 group ${
                  activeTab === tab.id
                    ? 'border-primary text-primary bg-white dark:bg-gray-800 shadow-lg scale-105'
                    : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600 hover:bg-white/50 dark:hover:bg-gray-800/50 hover:scale-102'
                }`}
              >
                {/* Active tab background gradient */}
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="activeTab"
                    className={`absolute inset-0 bg-gradient-to-r ${tab.color} opacity-10 rounded-t-lg`}
                    transition={{ type: "spring", duration: 0.6 }}
                  />
                )}
                
                <span className={`text-sm sm:text-lg transition-all duration-300 ${
                  activeTab === tab.id ? 'scale-110 drop-shadow-sm' : 'group-hover:scale-105'
                }`}>
                  {tab.icon}
                </span>
                <span className="hidden xs:inline sm:inline font-semibold">
                  {tab.label}
                </span>
                
                {/* Content count badge */}
                <span className={`hidden sm:inline-flex items-center justify-center px-2 py-1 text-xs font-bold rounded-full transition-all duration-300 ${
                  activeTab === tab.id 
                    ? 'bg-primary text-white shadow-md' 
                    : 'bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 group-hover:bg-gray-300 dark:group-hover:bg-gray-500'
                }`}>
                  {tab.id === 'memes' && stats.totalMemes}
                  {tab.id === 'animations' && stats.totalAnimations}
                  {tab.id === 'comics' && stats.totalComics}
                  {tab.id === 'news' && stats.totalNews}
                  {tab.id === 'movies' && stats.totalMovies}
                  {tab.id === 'series' && stats.totalSeries}
                  {tab.id === 'anime' && stats.totalAnime}
                </span>
              </motion.button>
            ))}
          </nav>
        </div>

        {/* Content Area - Enhanced with better loading states */}
        <div className="p-3 sm:p-6 min-h-[500px]">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-center justify-center py-12 sm:py-16 space-y-6"
              >
                {/* Enhanced loading spinner */}
                <div className="relative">
                  <div className="animate-spin rounded-full h-16 w-16 sm:h-20 sm:w-20 border-t-4 border-b-4 border-primary"></div>
                  <div className="animate-pulse absolute inset-0 rounded-full border-4 border-primary/20"></div>
                </div>
                
                {/* Loading text with typewriter effect */}
                <div className="text-center space-y-3">
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-lg sm:text-xl font-semibold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
                  >
                    Loading {tabs.find(tab => tab.id === activeTab)?.label || 'content'}...
                  </motion.p>
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="text-sm sm:text-base text-gray-500 dark:text-gray-400"
                  >
                    Please wait while we fetch your data
                  </motion.p>
                </div>
                
                {/* Progress dots */}
                <div className="flex space-x-2">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-2 h-2 bg-primary rounded-full"
                      animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 1, 0.5],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        delay: i * 0.2,
                      }}
                    />
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -20, scale: 0.95 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                {activeTab === 'memes' && <ContentManager contentType="memes" items={memes} onRefresh={fetchData} />}
                {activeTab === 'animations' && <ContentManager contentType="animations" items={animations} onRefresh={fetchData} />}
                {activeTab === 'comics' && <ContentManager contentType="comics" items={comics} onRefresh={fetchData} />}
                {activeTab === 'news' && <ContentManager contentType="news" items={news} onRefresh={fetchData} />}
                {activeTab === 'movies' && <ContentManager contentType="movies" items={movies} onRefresh={fetchData} />}
                {activeTab === 'series' && <ContentManager contentType="series" items={series} onRefresh={fetchData} />}
                {activeTab === 'anime' && <ContentManager contentType="anime" items={anime} onRefresh={fetchData} />}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      
      {/* Toast notifications */}
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--toast-bg)',
            color: 'var(--toast-color)',
          },
        }}
      />
    </motion.div>
  );
};

export default AdminDashboard;