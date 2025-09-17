import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../components/ui/Card';
import FilterBar from '../components/ui/FilterBar';
import type { ComicBook } from '../lib/supabase';
import { supabase } from '../lib/supabase';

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
          .from('comic_books')
          .select('*')
          .order('created_at', { ascending: false });

        if (supabaseError) {
          throw supabaseError;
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
              title: 'Internet Culture Chronicles',
              cover_url: 'https://placehold.co/400x600/9C27B0/FFFFFF?text=Comic+2',
              pages: 32,
              author: 'Jane Smith',
              category: 'Slice of Life',
              tags: ['internet', 'culture', 'modern'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '3',
              title: 'Meme Team: Origins',
              cover_url: 'https://placehold.co/400x600/FFC107/000000?text=Comic+3',
              pages: 48,
              author: 'Alex Johnson',
              category: 'Origin Story',
              tags: ['team', 'origins', 'heroes'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '4',
              title: 'The Dark Side of Memes',
              cover_url: 'https://placehold.co/400x600/FF4081/FFFFFF?text=Comic+4',
              pages: 36,
              author: 'Sam Wilson',
              category: 'Mystery',
              tags: ['dark', 'mystery', 'drama'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '5',
              title: 'Meme Lords',
              cover_url: 'https://placehold.co/400x600/9C27B0/FFFFFF?text=Comic+5',
              pages: 30,
              author: 'Chris Evans',
              category: 'Fantasy',
              tags: ['fantasy', 'lords', 'epic'],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '6',
              title: 'Viral Outbreak',
              cover_url: 'https://placehold.co/400x600/FFC107/000000?text=Comic+6',
              pages: 42,
              author: 'Maria Hill',
              category: 'Horror',
              tags: ['horror', 'virus', 'outbreak'],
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
        console.error('Error fetching comics:', err);
        setError('Failed to load comics. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchComics();
  }, []);

  // Filter comics by category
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
      comic.tags.some((tag) => tag.toLowerCase().includes(query.toLowerCase()))
    );

    setFilteredComics(filtered);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl md:text-4xl font-display">Comic Books</h1>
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
      ) : filteredComics.length === 0 ? (
        <div className="text-center py-10">
          <p>No comics found. Try adjusting your filters.</p>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        >
          {filteredComics.map((comic) => (
            <Card
              key={comic.id}
              title={comic.title}
              imageUrl={comic.cover_url}
              category={comic.category}
              linkTo={`/comics/${comic.id}`}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default ComicsPage;