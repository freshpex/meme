import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-8xl md:text-9xl font-display text-primary mb-4">404</h1>
        <h2 className="text-3xl md:text-4xl font-medium mb-4">Page Not Found</h2>
        <p className="text-lg mb-8 max-w-lg mx-auto">
          We couldn't find the page you're looking for. The meme might have been too dank and escaped our servers.
        </p>
        
        <div className="mb-8">
          <span className="text-8xl">😅</span>
        </div>

        <Link to="/">
          <Button size="lg">
            Go Home
          </Button>
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFound;