import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaShareAlt } from 'react-icons/fa';
import type { Meme } from '../../lib/supabase';

type MemeCardProps = {
  meme: Meme;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
};

const MemeCard = ({ meme, isFavorite = false, onToggleFavorite }: MemeCardProps) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-dark rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300"
    >
      <Link to={`/memes/${meme.id}`}>
        <div className="relative aspect-square overflow-hidden bg-gray-200 dark:bg-gray-800">
          {!isImageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          <motion.img
            src={meme.image_url}
            alt={meme.alt_text || meme.title}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              isImageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setIsImageLoaded(true)}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          />
        </div>
      </Link>
      
      <div className="p-4">
        <h3 className="text-lg font-medium mb-2 line-clamp-1">{meme.title}</h3>
        
        <div className="flex items-center justify-between mt-3">
          <div className="flex gap-2">
            {meme.tags?.slice(0, 2).map((tag) => (
              <span 
                key={tag} 
                className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full"
              >
                {tag}
              </span>
            ))}
            {(meme.tags?.length || 0) > 2 && (
              <span className="text-xs text-gray-500 dark:text-gray-400">+{meme.tags!.length - 2}</span>
            )}
          </div>
          
          <div className="flex gap-3">
            {onToggleFavorite && (
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleFavorite();
                }}
                className="text-lg focus:outline-none"
                aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
              >
                {isFavorite ? (
                  <FaHeart className="text-primary" />
                ) : (
                  <FaRegHeart className="text-gray-500 dark:text-gray-400 hover:text-primary transition-colors" />
                )}
              </button>
            )}
            
            <button 
              className="text-lg text-gray-500 dark:text-gray-400 hover:text-primary transition-colors focus:outline-none"
              aria-label="Share meme"
            >
              <FaShareAlt />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default MemeCard;
