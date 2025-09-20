import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaPlay } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import PageTransition from '../components/ui/PageTransition';
import FilterBar from '../components/ui/FilterBar';
import GridLayout from '../components/ui/GridLayout';
import SkeletonGrid from '../components/ui/SkeletonGrid';
import type { Animation } from '../lib/supabase';
import { supabase } from '../lib/supabase';

// Animation Card Component
const AnimationCard = ({ animation }: { animation: Animation }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className="bg-white dark:bg-dark rounded-lg overflow-hidden shadow-md"
      whileHover={{ y: -5 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/animations/${animation.id}`}>
        <div className="relative aspect-video bg-gray-100 dark:bg-gray-800">
          <img
            src={animation.thumbnail_url}
            alt={animation.title}
            className="w-full h-full object-cover"
          />
          <div
            className={`absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <FaPlay className="text-white text-3xl" />
          </div>
          <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
            {Math.floor(animation.duration / 60)}:{(animation.duration % 60).toString().padStart(2, '0')}
          </div>
        </div>
      </Link>
      <div className="p-4">
        <h3 className="font-medium text-lg mb-2 line-clamp-1">{animation.title}</h3>
        <div className="flex flex-wrap gap-2">
          {animation.tags?.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="text-xs bg-secondary/10 text-secondary px-2 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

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
  // Reset filters
  const resetFilters = () => {
    setSelectedCategory('');
    setFilteredAnimations(animations);
  };

  return (
    <PageTransition>
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-display text-secondary mb-2">Animations</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Watch and enjoy our collection of animations
          </p>
        </motion.div>

        <FilterBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={(category) => handleCategoryChange(category)}
          onSearch={handleSearch}
          onResetFilters={resetFilters}
        />
        
        {isLoading ? (
          <div className="py-8">
            <SkeletonGrid count={6} />
          </div>
        ) : error ? (
          <div className="text-center p-8 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <p className="text-red-600 dark:text-red-400">{error}</p>
            <button
              className="mt-4 px-4 py-2 bg-secondary text-white rounded-md hover:bg-secondary/90"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        ) : filteredAnimations.length === 0 ? (
          <div className="text-center p-8">
            <p className="text-lg">No animations found. Try a different category.</p>
            <button
              className="mt-4 px-4 py-2 bg-secondary text-white rounded-md hover:bg-secondary/90"
              onClick={resetFilters}
            >
              Clear Filters
            </button>
          </div>
        ) : (          <GridLayout columns={{ sm: 1, md: 2, lg: 3 }} gap={6}>
            {filteredAnimations.map((animation) => (
              <AnimationCard key={animation.id} animation={animation} />
            ))}
          </GridLayout>
        )}
      </div>
    </PageTransition>
  );
};

export default AnimationsPage;