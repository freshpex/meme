import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight, FaLaugh, FaFilm, FaBook, FaNewspaper, FaPlay, FaTv } from 'react-icons/fa';
import Button from '../components/ui/Button';

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="py-12 md:py-20">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >              <h1 className="text-4xl md:text-6xl font-display text-primary mb-4">
                Welcome to MemeVerse
              </h1>
              <p className="text-xl mb-6 max-w-lg">
                Your one-stop entertainment hub for memes, animations, comics, news, movies, TV series, and anime.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/memes">
                  <Button size="lg" rightIcon={<FaArrowRight />}>
                    Explore Memes
                  </Button>
                </Link>
                <Link to="https://tablouadmin.vercel.app">
                  <Button size="lg" variant="outline">
                    Users Dashboard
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
      </section>      {/* Features Section */}
      <section className="py-12 bg-gray-100 dark:bg-gray-800 rounded-xl my-12">
        <h2 className="text-3xl font-display text-center mb-12">What We Offer</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Memes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md"
          >
            <div className="text-4xl text-primary mb-4">
              <FaLaugh />
            </div>
            <h3 className="text-xl font-semibold mb-2">Memes</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Discover trending and classic memes across various categories.
            </p>
            <Link to="/memes" className="text-primary font-medium hover:underline flex items-center gap-1">
              Browse Memes <FaArrowRight size={12} />
            </Link>
          </motion.div>

          {/* Animations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md"
          >
            <div className="text-4xl text-blue-500 mb-4">
              <FaFilm />
            </div>
            <h3 className="text-xl font-semibold mb-2">Animations</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Watch hilarious animations and GIFs that will brighten your day.
            </p>
            <Link to="/animations" className="text-blue-500 font-medium hover:underline flex items-center gap-1">
              Watch Animations <FaArrowRight size={12} />
            </Link>
          </motion.div>

          {/* Comics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md"
          >
            <div className="text-4xl text-green-500 mb-4">
              <FaBook />
            </div>
            <h3 className="text-xl font-semibold mb-2">Comic Books</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Dive into our collection of comic books with unique stories.
            </p>
            <Link to="/comics" className="text-green-500 font-medium hover:underline flex items-center gap-1">
              Read Comics <FaArrowRight size={12} />
            </Link>
          </motion.div>

          {/* News */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md"
          >
            <div className="text-4xl text-orange-500 mb-4">
              <FaNewspaper />
            </div>
            <h3 className="text-xl font-semibold mb-2">News</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Stay updated with the latest news and trending stories.
            </p>
            <Link to="/news" className="text-orange-500 font-medium hover:underline flex items-center gap-1">
              Read News <FaArrowRight size={12} />
            </Link>
          </motion.div>

          {/* Movies */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md"
          >
            <div className="text-4xl text-purple-500 mb-4">
              <FaPlay />
            </div>
            <h3 className="text-xl font-semibold mb-2">Movies</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Explore our curated collection of must-watch movies.
            </p>
            <Link to="/movies" className="text-purple-500 font-medium hover:underline flex items-center gap-1">
              Browse Movies <FaArrowRight size={12} />
            </Link>
          </motion.div>

          {/* TV Series */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md"
          >
            <div className="text-4xl text-red-500 mb-4">
              <FaTv />
            </div>
            <h3 className="text-xl font-semibold mb-2">TV Series</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Discover binge-worthy TV series across various genres.
            </p>
            <Link to="/series" className="text-red-500 font-medium hover:underline flex items-center gap-1">
              Explore Series <FaArrowRight size={12} />
            </Link>
          </motion.div>

          {/* Anime */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="bg-white dark:bg-gray-700 p-6 rounded-lg shadow-md"
          >
            <div className="text-4xl text-indigo-500 mb-4">
              <FaPlay />
            </div>
            <h3 className="text-xl font-semibold mb-2">Anime</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Immerse yourself in the exciting world of anime series.
            </p>
            <Link to="/anime" className="text-indigo-500 font-medium hover:underline flex items-center gap-1">
              Watch Anime <FaArrowRight size={12} />
            </Link>
          </motion.div>
        </div>
      </section>      {/* CTA Section */}
      <section className="py-12 text-center">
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
      </section>
    </div>
  );
};

export default Home;