import { useState, useEffect } from 'react';
import { FaImage, FaFilm, FaBook, FaNewspaper, FaTv, FaPlay } from 'react-icons/fa';
import { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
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

  // Fetch data for all content types
  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch memes
      const { data: memesData, error: memesError } = await supabase
        .from('memes')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (memesError) {
        console.error('Error fetching memes:', memesError);
        // Set empty data if there's an error
        setMemes([]);
      } else if (memesData) {
        setMemes(memesData as Meme[]);
      }

      // Fetch animations
      const { data: animationsData, error: animationsError } = await supabase
        .from('animations')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (animationsError) {
        console.error('Error fetching animations:', animationsError);
        // Set empty data if there's an error
        setAnimations([]);
      } else if (animationsData) {
        setAnimations(animationsData as Animation[]);
      }

      // Fetch comics
      const { data: comicsData, error: comicsError } = await supabase
        .from('comics') // Fixed table name from comic_books to comics
        .select('*')
        .order('created_at', { ascending: false });
      
      if (comicsError) {
        console.error('Error fetching comics:', comicsError);
        // Set empty data if there's an error
        setComics([]);
      } else if (comicsData) {
        setComics(comicsData as ComicBook[]);
      }

      // Fetch news
      const { data: newsData, error: newsError } = await supabase
        .from('news')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (newsError) {
        console.error('Error fetching news:', newsError);
        setNews([]);
      } else if (newsData) {
        setNews(newsData as News[]);
      }

      // Fetch movies
      const { data: moviesData, error: moviesError } = await supabase
        .from('movies')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (moviesError) {
        console.error('Error fetching movies:', moviesError);
        setMovies([]);
      } else if (moviesData) {
        setMovies(moviesData as Movie[]);
      }

      // Fetch series
      const { data: seriesData, error: seriesError } = await supabase
        .from('series')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (seriesError) {
        console.error('Error fetching series:', seriesError);
        setSeries([]);
      } else if (seriesData) {
        setSeries(seriesData as Series[]);
      }

      // Fetch anime
      const { data: animeData, error: animeError } = await supabase
        .from('anime')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (animeError) {
        console.error('Error fetching anime:', animeError);
        setAnime([]);
      } else if (animeData) {
        setAnime(animeData as Anime[]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      // Even if everything fails, still turn off loading to avoid infinite loading state
      setMemes([]);
      setAnimations([]);
      setComics([]);
      setNews([]);
      setMovies([]);
      setSeries([]);
      setAnime([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchData();
  }, []);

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
        {/* Tab Navigation */}
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex overflow-x-auto scrollbar-hide px-2 sm:px-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 sm:gap-3 py-3 sm:py-4 px-3 sm:px-6 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                }`}
              >
                <span className={`text-sm sm:text-lg ${activeTab === tab.id ? 'scale-110' : ''} transition-transform duration-200`}>
                  {tab.icon}
                </span>
                <span className="hidden xs:inline sm:inline">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="p-4 sm:p-6">
          {isLoading ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-12 sm:py-16"
            >
              <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-t-4 border-b-4 border-primary mb-4"></div>
              <p className="text-base sm:text-lg font-medium">Loading content...</p>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-2">Please wait while we fetch your data</p>
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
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