import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import FilterBar from '../components/ui/FilterBar';
import GridLayout from '../components/ui/GridLayout';
import MemeCard from '../components/ui/MemeCard';
import PageTransition from '../components/ui/PageTransition';
import SkeletonGrid from '../components/ui/SkeletonGrid';
import type { Meme } from '../lib/supabase';
import { supabase, addFavorite, removeFavorite, checkIsFavorite } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const MemesPage = () => {
  const [memes, setMemes] = useState<Meme[]>([]);
  const [filteredMemes, setFilteredMemes] = useState<Meme[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const { user } = useAuth();

  // Fetch memes from Supabase
  useEffect(() => {
    const fetchMemes = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch from Supabase
        const { data, error: supabaseError } = await supabase
          .from('memes')
          .select('*')
          .order('created_at', { ascending: false });

        if (supabaseError) {
          console.error('Supabase error fetching memes:', supabaseError);
        }

        // If Supabase is not set up yet or there's no data, use mock data
        let memesData: Meme[] = [];
        
        if (!data || data.length === 0) {
          // Mock data for development
          memesData = [
            {
              id: '1',
              title: 'Confused Math Lady',
              image_url: 'https://placehold.co/400x400/FF4081/FFFFFF?text=Meme+1',
              category: 'Reaction',
              tags: ['confused', 'math', 'thinking'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '2',
              title: 'Distracted Boyfriend',
              image_url: 'https://placehold.co/400x400/9C27B0/FFFFFF?text=Meme+2',
              category: 'Classic',
              tags: ['jealousy', 'distraction', 'relationships'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '3',
              title: 'Drake Hotline Bling',
              image_url: 'https://placehold.co/400x400/FFC107/000000?text=Meme+3',
              category: 'Music',
              tags: ['drake', 'approve', 'disapprove'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '4',
              title: 'Two Buttons',
              image_url: 'https://placehold.co/400x400/FF4081/FFFFFF?text=Meme+4',
              category: 'Decision',
              tags: ['choice', 'dilemma', 'sweat'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '5',
              title: 'Change My Mind',
              image_url: 'https://placehold.co/400x400/9C27B0/FFFFFF?text=Meme+5',
              category: 'Challenge',
              tags: ['debate', 'opinion', 'change'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '6',
              title: 'Expanding Brain',
              image_url: 'https://placehold.co/400x400/FFC107/000000?text=Meme+6',
              category: 'Intelligence',
              tags: ['smart', 'evolution', 'brain'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
          ];
        } else {
          memesData = data as Meme[];
        }

        setMemes(memesData);
        setFilteredMemes(memesData);

        // Extract unique categories
        const uniqueCategories = [...new Set(memesData.map((meme) => meme.category))];
        setCategories(uniqueCategories);
      } catch (err) {
        console.error('Error fetching memes:', err);
        setError('Failed to load memes. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMemes();
  }, []);

  // Fetch user favorites if user is logged in
  useEffect(() => {
    const fetchFavorites = async () => {
      if (!user) return;
      
      try {
        const newFavorites: Record<string, boolean> = {};
        
        for (const meme of memes) {
          const isFavorite = await checkIsFavorite(meme.id, 'meme');
          newFavorites[meme.id] = isFavorite;
        }
        
        setFavorites(newFavorites);
      } catch (error) {
        console.error('Error fetching favorites:', error);
      }
    };
    
    fetchFavorites();
  }, [user, memes]);
  
  // Handle toggling favorites
  const handleToggleFavorite = async (meme: Meme) => {
    if (!user) return;
    
    try {
      const isFavorite = favorites[meme.id];
      
      if (isFavorite) {
        await removeFavorite(meme.id, 'meme');
      } else {
        await addFavorite(meme.id, 'meme', meme.title, meme.image_url);
      }
      
      // Update local state
      setFavorites(prev => ({
        ...prev,
        [meme.id]: !isFavorite
      }));
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  // Filter memes by category
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    
    if (category === '') {
      setFilteredMemes(memes);
    } else {
      const filtered = memes.filter((meme) => meme.category === category);
      setFilteredMemes(filtered);
    }
  };

  // Search memes by title
  const handleSearch = (query: string) => {
    if (!query.trim()) {
      handleCategoryChange(selectedCategory); // Reset to category filter only
      return;
    }

    let filtered = memes;
    
    // Apply category filter if selected
    if (selectedCategory) {
      filtered = filtered.filter((meme) => meme.category === selectedCategory);
    }

    // Then apply search filter
    filtered = filtered.filter((meme) => 
      meme.title.toLowerCase().includes(query.toLowerCase()) ||
      meme.tags.some((tag) => tag.toLowerCase().includes(query.toLowerCase()))
    );

    setFilteredMemes(filtered);
  };

  const resetFilters = () => {
    setSelectedCategory('');
    setFilteredMemes(memes);
  };
  return (
    <PageTransition>
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-display text-primary mb-2">Memes</h1>
          <p className="text-gray-600 dark:text-gray-300">Browse and share your favorite memes</p>
        </motion.div>

      <FilterBar
        categories={categories}
        selectedCategory={selectedCategory}
        onSearch={handleSearch}
        onSelectCategory={setSelectedCategory}
        onResetFilters={resetFilters}
      />
        {isLoading ? (
        <div className="py-8">
          <SkeletonGrid count={8} />
        </div>
      ) : error ? (
        <div className="text-center p-8 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <button
            className="mt-4 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      ) : filteredMemes.length === 0 ? (
        <div className="text-center p-8">
          <p className="text-lg">No memes found. Try a different category.</p>
          <button
            className="mt-4 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90"
            onClick={resetFilters}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <GridLayout columns={{ sm: 1, md: 2, lg: 3, xl: 4 }} gap={6}>
          {filteredMemes.map((meme) => (
            <MemeCard
              key={meme.id}
              meme={meme}
              isFavorite={favorites[meme.id] || false}
              onToggleFavorite={user ? () => handleToggleFavorite(meme) : undefined}
            />
          ))}        </GridLayout>
      )}
      </div>
    </PageTransition>
  );
};

export default MemesPage;