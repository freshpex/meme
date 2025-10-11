import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaLaugh, FaFilm, FaBook, FaNewspaper, FaPlay, FaTv, FaArrowRight } from 'react-icons/fa';
import Button from '../components/ui/Button';
import ContentSection from '../components/home/ContentSection';
import { supabase } from '../lib/supabase';
import type { Meme, Animation, ComicBook, News, Movie, Series, Anime } from '../lib/supabase';

const Home = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [content, setContent] = useState<{
    memes: Meme[];
    animations: Animation[];
    comics: ComicBook[];
    news: News[];
    movies: Movie[];
    series: Series[];
    anime: Anime[];
  }>({
    memes: [],
    animations: [],
    comics: [],
    news: [],
    movies: [],
    series: [],
    anime: [],
  });

  useEffect(() => {
    const fetchAllContent = async () => {
      setIsLoading(true);
      try {
        // Fetch latest 10 items from each content type
        const [memesRes, animationsRes, comicsRes, newsRes, moviesRes, seriesRes, animeRes] = await Promise.allSettled([
          supabase.from('memes').select('*').order('created_at', { ascending: false }).limit(10),
          supabase.from('animations').select('*').order('created_at', { ascending: false }).limit(10),
          supabase.from('comics').select('*').order('created_at', { ascending: false }).limit(10),
          supabase.from('news').select('*').order('created_at', { ascending: false }).limit(10),
          supabase.from('movies').select('*').order('created_at', { ascending: false }).limit(10),
          supabase.from('series').select('*').order('created_at', { ascending: false }).limit(10),
          supabase.from('anime').select('*').order('created_at', { ascending: false }).limit(10),
        ]);

        setContent({
          memes: memesRes.status === 'fulfilled' && memesRes.value.data ? memesRes.value.data : [],
          animations: animationsRes.status === 'fulfilled' && animationsRes.value.data ? animationsRes.value.data : [],
          comics: comicsRes.status === 'fulfilled' && comicsRes.value.data ? comicsRes.value.data : [],
          news: newsRes.status === 'fulfilled' && newsRes.value.data ? newsRes.value.data : [],
          movies: moviesRes.status === 'fulfilled' && moviesRes.value.data ? moviesRes.value.data : [],
          series: seriesRes.status === 'fulfilled' && seriesRes.value.data ? seriesRes.value.data : [],
          anime: animeRes.status === 'fulfilled' && animeRes.value.data ? animeRes.value.data : [],
        });
      } catch (error) {
        console.error('Error fetching content:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllContent();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="py-12 md:py-20 mb-12">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-4xl md:text-6xl font-display text-primary mb-4">
                Welcome to MemeVerse
              </h1>
              <p className="text-xl mb-6 max-w-lg">
                Your one-stop entertainment hub for memes, animations, comics, news, movies, TV series, and anime.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/memes">
                  <Button size="lg" rightIcon={<FaArrowRight />}>
                    Explore Content
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
          <div className="flex-1">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-gradient-to-br from-primary to-secondary p-1 rounded-lg"
            >
              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTV3bJfPi89eZ3NgskioaJIweyWpUg60ONEA&s"
                alt="Collage of memes"
                className="w-full h-64 md:h-96 object-cover rounded-md"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Content Sections */}
      <div className="space-y-12">
        {/* Memes Section */}
        <ContentSection
          title="Memes"
          items={content.memes}
          linkTo="/memes"
          icon={<FaLaugh />}
          color="text-primary"
          isLoading={isLoading}
        />

        {/* Animations Section */}
        <ContentSection
          title="Animations"
          items={content.animations}
          linkTo="/animations"
          icon={<FaFilm />}
          color="text-blue-500"
          isLoading={isLoading}
        />

        {/* Comics Section */}
        <ContentSection
          title="Comics"
          items={content.comics}
          linkTo="/comics"
          icon={<FaBook />}
          color="text-green-500"
          isLoading={isLoading}
        />

        {/* News Section */}
        <ContentSection
          title="News"
          items={content.news}
          linkTo="/news"
          icon={<FaNewspaper />}
          color="text-orange-500"
          isLoading={isLoading}
        />

        {/* Movies Section */}
        <ContentSection
          title="Movies"
          items={content.movies}
          linkTo="/movies"
          icon={<FaPlay />}
          color="text-purple-500"
          isLoading={isLoading}
        />

        {/* TV Series Section */}
        <ContentSection
          title="TV Series"
          items={content.series}
          linkTo="/series"
          icon={<FaTv />}
          color="text-red-500"
          isLoading={isLoading}
        />

        {/* Anime Section */}
        <ContentSection
          title="Anime"
          items={content.anime}
          linkTo="/anime"
          icon={<FaPlay />}
          color="text-indigo-500"
          isLoading={isLoading}
        />
      </div>

      {/* CTA Section */}
      <section className="py-16 text-center mt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl font-display mb-4">Ready to be entertained?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Start exploring our vast collection of entertainment content today!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/memes">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                Explore Memes
              </Button>
            </Link>
            <Link to="/movies">
              <Button size="lg" className="bg-purple-500 hover:bg-purple-600">
                Browse Movies
              </Button>
            </Link>
            <Link to="/anime">
              <Button size="lg" className="bg-indigo-500 hover:bg-indigo-600">
                Watch Anime
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default Home;
