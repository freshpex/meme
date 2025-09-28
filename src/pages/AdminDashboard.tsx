import { useState, useEffect } from 'react';
import { FaImage, FaFilm, FaBook, FaNewspaper, FaTv, FaPlay, FaPlus, FaCog, FaChartBar } from 'react-icons/fa';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import ContentManager from '../components/admin/ContentManager';
import QuickAddModal from '../components/admin/QuickAddModal';
import { supabase } from '../lib/supabase';
import type { Meme, Animation, ComicBook, News, Movie, Series, Anime } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'memes' | 'animations' | 'comics' | 'news' | 'movies' | 'series' | 'anime'>('overview');
  const [quickAddModal, setQuickAddModal] = useState<{
    isOpen: boolean;
    contentType: 'memes' | 'animations' | 'comics' | 'news' | 'movies' | 'series' | 'anime';
  }>({
    isOpen: false,
    contentType: 'memes'
  });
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
    { id: 'overview', label: 'Overview', icon: <FaChartBar />, color: 'from-purple-500 to-indigo-500' },
    { id: 'memes', label: 'Memes', icon: <FaImage />, color: 'from-pink-500 to-rose-500' },
    { id: 'animations', label: 'Animations', icon: <FaFilm />, color: 'from-blue-500 to-cyan-500' },
    { id: 'comics', label: 'Comics', icon: <FaBook />, color: 'from-green-500 to-teal-500' },
    { id: 'news', label: 'News', icon: <FaNewspaper />, color: 'from-orange-500 to-yellow-500' },
    { id: 'movies', label: 'Movies', icon: <FaPlay />, color: 'from-purple-500 to-indigo-500' },
    { id: 'series', label: 'TV Series', icon: <FaTv />, color: 'from-red-500 to-pink-500' },
    { id: 'anime', label: 'Anime', icon: <FaPlay />, color: 'from-indigo-500 to-purple-500' },
  ] as const;

  // Fetch data only when needed (lazy loading)
  const fetchData = async (contentType?: 'memes' | 'animations' | 'comics' | 'news' | 'movies' | 'series' | 'anime') => {
    if (contentType) {
      setIsLoading(true);
    }
    
    try {
      // If specific content type is requested, only fetch that
      if (contentType) {
        const { data, error } = await supabase
          .from(contentType)
          .select('*')
          .order('created_at', { ascending: false });
        
        if (error) {
          console.error(`Error fetching ${contentType}:`, error);
        } else {
          switch (contentType) {
            case 'memes':
              setMemes(data as Meme[]);
              break;
            case 'animations':
              setAnimations(data as Animation[]);
              break;
            case 'comics':
              setComics(data as ComicBook[]);
              break;
            case 'news':
              setNews(data as News[]);
              break;
            case 'movies':
              setMovies(data as Movie[]);
              break;
            case 'series':
              setSeries(data as Series[]);
              break;
            case 'anime':
              setAnime(data as Anime[]);
              break;
          }
        }
        setIsLoading(false);
        return;
      }

      // For overview, just fetch counts
      const results = await Promise.allSettled([
        supabase.from('memes').select('id', { count: 'exact' }),
        supabase.from('animations').select('id', { count: 'exact' }),
        supabase.from('comics').select('id', { count: 'exact' }),
        supabase.from('news').select('id', { count: 'exact' }),
        supabase.from('movies').select('id', { count: 'exact' }),
        supabase.from('series').select('id', { count: 'exact' }),
        supabase.from('anime').select('id', { count: 'exact' }),
      ]);

      setStats({
        totalMemes: results[0].status === 'fulfilled' ? results[0].value.count || 0 : 0,
        totalAnimations: results[1].status === 'fulfilled' ? results[1].value.count || 0 : 0,
        totalComics: results[2].status === 'fulfilled' ? results[2].value.count || 0 : 0,
        totalNews: results[3].status === 'fulfilled' ? results[3].value.count || 0 : 0,
        totalMovies: results[4].status === 'fulfilled' ? results[4].value.count || 0 : 0,
        totalSeries: results[5].status === 'fulfilled' ? results[5].value.count || 0 : 0,
        totalAnime: results[6].status === 'fulfilled' ? results[6].value.count || 0 : 0,
      });
      
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openQuickAdd = (contentType: 'memes' | 'animations' | 'comics' | 'news' | 'movies' | 'series' | 'anime') => {
    setQuickAddModal({ isOpen: true, contentType });
  };

  const closeQuickAdd = () => {
    setQuickAddModal({ isOpen: false, contentType: 'memes' });
  };

  const handleQuickAddSuccess = () => {
    // Refresh stats and current tab data if applicable
    fetchData();
    if (activeTab !== 'overview') {
      fetchData(activeTab);
    }
  };

  const handleTabChange = (tabId: typeof activeTab) => {
    setActiveTab(tabId);
    if (tabId !== 'overview') {
      fetchData(tabId);
    }
  };

  // Load overview data on component mount
  useEffect(() => {
    if (user && isAdmin) {
      fetchData(); // Load overview stats
    }
  }, [user, isAdmin]);

  // Render stats overview
  const renderOverview = () => {
    const statItems = [
      { label: 'Memes', count: stats.totalMemes, icon: <FaImage />, color: 'from-pink-500 to-rose-500' },
      { label: 'Animations', count: stats.totalAnimations, icon: <FaFilm />, color: 'from-blue-500 to-cyan-500' },
      { label: 'Comics', count: stats.totalComics, icon: <FaBook />, color: 'from-green-500 to-teal-500' },
      { label: 'News', count: stats.totalNews, icon: <FaNewspaper />, color: 'from-orange-500 to-yellow-500' },
      { label: 'Movies', count: stats.totalMovies, icon: <FaPlay />, color: 'from-purple-500 to-indigo-500' },
      { label: 'TV Series', count: stats.totalSeries, icon: <FaTv />, color: 'from-red-500 to-pink-500' },
      { label: 'Anime', count: stats.totalAnime, icon: <FaPlay />, color: 'from-indigo-500 to-purple-500' },
    ];

    return (
      <div className="space-y-8">
        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Quick Actions</h2>
            <FaCog className="h-6 w-6 text-gray-400" />
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {statItems.map((item, index) => (
              <motion.button
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => openQuickAdd(item.label.toLowerCase().replace(' ', '') as any)}
                className="group relative overflow-hidden bg-gradient-to-br hover:shadow-lg transition-all duration-300 rounded-xl p-4 text-white transform hover:scale-105"
                style={{ backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-stops))` }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-90`}></div>
                <div className="relative z-10 text-center">
                  <div className="text-2xl mb-2">{item.icon}</div>
                  <div className="text-sm font-medium">Add {item.label.slice(0, -1)}</div>
                  <FaPlus className="h-4 w-4 mx-auto mt-2 opacity-75" />
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Stats Overview */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Content Statistics</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {statItems.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl p-4"
              >
                <div className={`bg-gradient-to-r ${stat.color} p-3 rounded-lg mb-3`}>
                  <div className="text-white text-xl">{stat.icon}</div>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">{stat.count}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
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

      {/* Tab Navigation - Mobile Optimized */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700">
          <nav className="flex overflow-x-auto scrollbar-hide px-2 sm:px-0 gap-1 sm:gap-0">
            {tabs.map((tab, index) => (
              <motion.button
                key={tab.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleTabChange(tab.id)}
                className={`relative flex items-center gap-2 sm:gap-3 py-3 sm:py-4 px-3 sm:px-6 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap transition-all duration-300 group ${
                  activeTab === tab.id
                    ? 'border-primary text-primary bg-white dark:bg-gray-800 shadow-lg'
                    : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600 hover:bg-white/50 dark:hover:bg-gray-800/50'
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
                
                <span className="text-sm sm:text-lg">{tab.icon}</span>
                <span className="font-semibold">{tab.label}</span>
                
                {/* Content count badge */}
                {activeTab !== 'overview' && (
                  <span className={`inline-flex items-center justify-center px-2 py-1 text-xs font-bold rounded-full transition-all duration-300 ${
                    activeTab === tab.id 
                      ? 'bg-primary text-white shadow-md' 
                      : 'bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300'
                  }`}>
                    {tab.id === 'memes' && stats.totalMemes}
                    {tab.id === 'animations' && stats.totalAnimations}
                    {tab.id === 'comics' && stats.totalComics}
                    {tab.id === 'news' && stats.totalNews}
                    {tab.id === 'movies' && stats.totalMovies}
                    {tab.id === 'series' && stats.totalSeries}
                    {tab.id === 'anime' && stats.totalAnime}
                  </span>
                )}
              </motion.button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="p-4 sm:p-6 min-h-[500px]">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' ? (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderOverview()}
              </motion.div>
            ) : isLoading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center justify-center py-16 space-y-6"
              >
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary"></div>
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">
                  Loading {tabs.find(t => t.id === activeTab)?.label}...
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <ContentManager
                  contentType={activeTab}
                  items={
                    activeTab === 'memes' ? memes :
                    activeTab === 'animations' ? animations :
                    activeTab === 'comics' ? comics :
                    activeTab === 'news' ? news :
                    activeTab === 'movies' ? movies :
                    activeTab === 'series' ? series :
                    anime
                  }
                  onRefresh={() => fetchData(activeTab)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Quick Add Modal */}
      <QuickAddModal
        contentType={quickAddModal.contentType}
        isOpen={quickAddModal.isOpen}
        onClose={closeQuickAdd}
        onSuccess={handleQuickAddSuccess}
      />

      <Toaster position="top-right" />
    </motion.div>
  );
};

export default AdminDashboard;