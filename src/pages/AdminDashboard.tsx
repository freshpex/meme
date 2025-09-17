import { useState, useEffect } from 'react';
import { FaImage, FaFilm, FaBook } from 'react-icons/fa';
import { Toaster } from 'react-hot-toast';
import ContentManager from '../components/admin/ContentManager';
import { supabase } from '../lib/supabase';
import type { Meme, Animation, ComicBook } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<'memes' | 'animations' | 'comics'>('memes');
  const [memes, setMemes] = useState<Meme[]>([]);
  const [animations, setAnimations] = useState<Animation[]>([]);
  const [comics, setComics] = useState<ComicBook[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const tabs = [
    { id: 'memes', label: 'Memes', icon: <FaImage /> },
    { id: 'animations', label: 'Animations', icon: <FaFilm /> },
    { id: 'comics', label: 'Comics', icon: <FaBook /> },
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
    } catch (error) {
      console.error('Error fetching data:', error);
      // Even if everything fails, still turn off loading to avoid infinite loading state
      setMemes([]);
      setAnimations([]);
      setComics([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchData();
  }, []);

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
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl md:text-4xl font-display">Admin Dashboard</h1>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 px-6 text-sm font-medium border-b-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : (
            <>
              {activeTab === 'memes' && <ContentManager contentType="memes" items={memes} onRefresh={fetchData} />}
              {activeTab === 'animations' && <ContentManager contentType="animations" items={animations} onRefresh={fetchData} />}
              {activeTab === 'comics' && <ContentManager contentType="comics" items={comics} onRefresh={fetchData} />}
            </>
          )}
        </div>
      </div>
      
      {/* Toast notifications for success/error messages */}
      <Toaster position="top-right" />
    </div>
  );
};

export default AdminDashboard;