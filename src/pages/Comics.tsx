import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import PageTransition from '../components/ui/PageTransition';
import FilterBar from '../components/ui/FilterBar';
import GridLayout from '../components/ui/GridLayout';
import SkeletonGrid from '../components/ui/SkeletonGrid';
import type { ComicBook } from '../lib/supabase';
import { supabase } from '../lib/supabase';

// Comic Card Component
const ComicCard = ({ comic }: { comic: ComicBook }) => {
  return (
    <motion.div
      className="bg-white dark:bg-dark rounded-lg overflow-hidden shadow-md"
      whileHover={{ y: -5 }}
    >
      <Link to={`/comics/${comic.id}`}>
        <div className="relative aspect-[2/3] bg-gray-100 dark:bg-gray-800">
          <img
            src={comic.cover_url}
            alt={comic.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
            <div className="flex justify-between items-center">
              <span className="text-white text-xs font-medium">
                {comic.pages} pages
              </span>
              <span className="bg-accent text-black text-xs font-bold px-2 py-1 rounded">
                NEW
              </span>
            </div>
          </div>
        </div>
      </Link>
      <div className="p-4">
        <h3 className="font-medium text-lg mb-1 line-clamp-1">{comic.title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">by {comic.author}</p>
        <div className="flex flex-wrap gap-2">
          {comic.tags?.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const ComicsPage = () => {
  const [comics, setComics] = useState<ComicBook[]>([]);
  const [filteredComics, setFilteredComics] = useState<ComicBook[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch comics
  useEffect(() => {
    const fetchComics = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch from Supabase
        const { data, error: supabaseError } = await supabase
          .from('comics')
          .select('*')
          .order('created_at', { ascending: false });

        if (supabaseError) {
          console.error('Error fetching comics:', supabaseError);
        }

        // If Supabase is not set up yet or there's no data, use mock data
        let comicsData: ComicBook[] = [];
        
        if (!data || data.length === 0) {
          // Mock comics data for development
          comicsData = [
            {
              id: '1',
              title: 'Super Meme Adventures',
              cover_url: 'https://placehold.co/400x600/FF4081/FFFFFF?text=Comic+1',
              pages: 24,
              author: 'John Doe',
              category: 'Superhero',
              tags: ['adventure', 'comedy', 'action'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '2',
              title: 'Internet Legends',
              cover_url: 'https://placehold.co/400x600/9C27B0/FFFFFF?text=Comic+2',
              pages: 36,
              author: 'Jane Smith',
              category: 'Comedy',
              tags: ['internet', 'memes', 'funny'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '3',
              title: 'Dark Web Tales',
              cover_url: 'https://placehold.co/400x600/292929/FFFFFF?text=Comic+3',
              pages: 48,
              author: 'Alex Johnson',
              category: 'Horror',
              tags: ['dark', 'web', 'horror'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '4',
              title: 'Pixel Adventures',
              cover_url: 'https://placehold.co/400x600/FFC107/000000?text=Comic+4',
              pages: 32,
              author: 'Sam Wilson',
              category: 'Gaming',
              tags: ['gaming', 'pixel', '8bit'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '5',
              title: 'Meme Origins',
              cover_url: 'https://placehold.co/400x600/4CAF50/FFFFFF?text=Comic+5',
              pages: 64,
              author: 'Chris Lee',
              category: 'Documentary',
              tags: ['history', 'memes', 'origins'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '6',
              title: 'Space Cats',
              cover_url: 'https://placehold.co/400x600/2196F3/FFFFFF?text=Comic+6',
              pages: 28,
              author: 'Olivia Davis',
              category: 'Sci-Fi',
              tags: ['cats', 'space', 'adventure'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
          ];
        } else {
          comicsData = data as ComicBook[];
        }

        setComics(comicsData);
        setFilteredComics(comicsData);

        // Extract unique categories
        const uniqueCategories = [...new Set(comicsData.map((comic) => comic.category))];
        setCategories(uniqueCategories);
      } catch (err) {
        console.error('Error in comics page:', err);
        setError('Failed to load comics. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchComics();
  }, []);

  // Filter comics when category changes
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    
    if (category === '') {
      setFilteredComics(comics);
    } else {
      const filtered = comics.filter((comic) => comic.category === category);
      setFilteredComics(filtered);
    }
  };

  // Search comics by title or author
  const handleSearch = (query: string) => {
    if (!query.trim()) {
      handleCategoryChange(selectedCategory); // Reset to category filter only
      return;
    }

    let filtered = comics;
    
    // Apply category filter if selected
    if (selectedCategory) {
      filtered = filtered.filter((comic) => comic.category === selectedCategory);
    }

    // Then apply search filter
    filtered = filtered.filter((comic) => 
      comic.title.toLowerCase().includes(query.toLowerCase()) ||
      comic.author.toLowerCase().includes(query.toLowerCase()) ||
      comic.tags?.some((tag) => tag.toLowerCase().includes(query.toLowerCase()))
    );

    setFilteredComics(filtered);
  };

  // Reset filters
  const resetFilters = () => {
    setSelectedCategory('');
    setFilteredComics(comics);
  };

  return (
    <PageTransition>
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-display text-accent mb-2">Comic Books</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Explore our collection of original comic books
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
              className="mt-4 px-4 py-2 bg-accent text-white rounded-md hover:bg-accent/90"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        ) : filteredComics.length === 0 ? (
          <div className="text-center p-8">
            <p className="text-lg">No comic books found. Try a different category.</p>
            <button
              className="mt-4 px-4 py-2 bg-accent text-white rounded-md hover:bg-accent/90"
              onClick={resetFilters}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <GridLayout columns={{ sm: 2, md: 3, lg: 4, xl: 5 }} gap={6}>
            {filteredComics.map((comic) => (
              <ComicCard key={comic.id} comic={comic} />
            ))}
          </GridLayout>
        )}
      </div>
    </PageTransition>
  );
};

export default ComicsPage;
