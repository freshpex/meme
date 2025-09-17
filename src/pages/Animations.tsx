import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../components/ui/Card';
import FilterBar from '../components/ui/FilterBar';
import type { Animation } from '../lib/supabase';
import { supabase } from '../lib/supabase';

const AnimationsPage = () => {
  const [animations, setAnimations] = useState<Animation[]>([]);
  const [filteredAnimations, setFilteredAnimations] = useState<Animation[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch animations
  useEffect(() => {
    const fetchAnimations = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch from Supabase
        const { data, error: supabaseError } = await supabase
          .from('animations')
          .select('*')
          .order('created_at', { ascending: false });

        if (supabaseError) {
          throw supabaseError;
        }

        // If Supabase is not set up yet or there's no data, use mock data
        let animationsData: Animation[] = [];
        
        if (!data || data.length === 0) {
          // Mock animations data for development
          animationsData = [
            {
              id: '1',
              title: 'Dancing Baby Groot',
              animation_url: 'https://example.com/animation1.gif',
              thumbnail_url: 'https://placehold.co/400x400/FF4081/FFFFFF?text=Animation+1',
              duration: 10,
              category: 'Movies',
              tags: ['groot', 'dancing', 'guardians'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '2',
              title: 'Nyan Cat',
              animation_url: 'https://example.com/animation2.gif',
              thumbnail_url: 'https://placehold.co/400x400/9C27B0/FFFFFF?text=Animation+2',
              duration: 15,
              category: 'Classics',
              tags: ['cat', 'rainbow', 'space'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '3',
              title: 'Dancing Banana',
              animation_url: 'https://example.com/animation3.gif',
              thumbnail_url: 'https://placehold.co/400x400/FFC107/000000?text=Animation+3',
              duration: 8,
              category: 'Food',
              tags: ['banana', 'dance', 'fruit'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '4',
              title: 'Loading Circle',
              animation_url: 'https://example.com/animation4.gif',
              thumbnail_url: 'https://placehold.co/400x400/FF4081/FFFFFF?text=Animation+4',
              duration: 5,
              category: 'Technology',
              tags: ['loading', 'circle', 'waiting'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '5',
              title: 'Typing Cat',
              animation_url: 'https://example.com/animation5.gif',
              thumbnail_url: 'https://placehold.co/400x400/9C27B0/FFFFFF?text=Animation+5',
              duration: 12,
              category: 'Animals',
              tags: ['cat', 'typing', 'computer'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '6',
              title: 'Mind Blown',
              animation_url: 'https://example.com/animation6.gif',
              thumbnail_url: 'https://placehold.co/400x400/FFC107/000000?text=Animation+6',
              duration: 3,
              category: 'Reaction',
              tags: ['mind', 'blown', 'explosion'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
          ];
        } else {
          animationsData = data as Animation[];
        }

        setAnimations(animationsData);
        setFilteredAnimations(animationsData);

        // Extract unique categories
        const uniqueCategories = [...new Set(animationsData.map((animation) => animation.category))];
        setCategories(uniqueCategories);
      } catch (err) {
        console.error('Error fetching animations:', err);
        setError('Failed to load animations. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnimations();
  }, []);

  // Filter animations by category
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    
    if (category === '') {
      setFilteredAnimations(animations);
    } else {
      const filtered = animations.filter((animation) => animation.category === category);
      setFilteredAnimations(filtered);
    }
  };

  // Search animations by title
  const handleSearch = (query: string) => {
    if (!query.trim()) {
      handleCategoryChange(selectedCategory); // Reset to category filter only
      return;
    }

    let filtered = animations;
    
    // Apply category filter if selected
    if (selectedCategory) {
      filtered = filtered.filter((animation) => animation.category === selectedCategory);
    }

    // Then apply search filter
    filtered = filtered.filter((animation) => 
      animation.title.toLowerCase().includes(query.toLowerCase()) ||
      animation.tags.some((tag) => tag.toLowerCase().includes(query.toLowerCase()))
    );

    setFilteredAnimations(filtered);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl md:text-4xl font-display">Animations</h1>
      </div>

      <FilterBar
        categories={categories}
        onSearch={handleSearch}
        onCategoryChange={handleCategoryChange}
        selectedCategory={selectedCategory}
      />

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : error ? (
        <div className="text-center py-10">
          <p className="text-red-500">{error}</p>
        </div>
      ) : filteredAnimations.length === 0 ? (
        <div className="text-center py-10">
          <p>No animations found. Try adjusting your filters.</p>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        >
          {filteredAnimations.map((animation) => (
            <Card
              key={animation.id}
              title={animation.title}
              imageUrl={animation.thumbnail_url}
              category={animation.category}
              linkTo={`/animations/${animation.id}`}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default AnimationsPage;