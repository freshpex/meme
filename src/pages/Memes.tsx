import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../components/ui/Card';
import FilterBar from '../components/ui/FilterBar';
import type { Meme } from '../lib/supabase';
import { supabase } from '../lib/supabase';

const MemesPage = () => {
  const [memes, setMemes] = useState<Meme[]>([]);
  const [filteredMemes, setFilteredMemes] = useState<Meme[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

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
          // Continue with mock data instead of throwing
          // throw supabaseError;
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

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl md:text-4xl font-display">Memes</h1>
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
      ) : filteredMemes.length === 0 ? (
        <div className="text-center py-10">
          <p>No memes found. Try adjusting your filters.</p>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        >
          {filteredMemes.map((meme) => (
            <Card
              key={meme.id}
              title={meme.title}
              imageUrl={meme.image_url}
              category={meme.category}
              linkTo={`/memes/${meme.id}`}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default MemesPage;