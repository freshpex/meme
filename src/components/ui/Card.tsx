import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

type CardProps = {
  title: string;
  imageUrl: string;
  category: string;
  linkTo: string;
};

const Card = ({ title, imageUrl, category, linkTo }: CardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -5 }}
      className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow"
    >
      <Link to={linkTo}>
        <div className="relative aspect-square">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute top-2 right-2">
            <span className="bg-accent text-dark text-xs px-2 py-1 rounded-full font-medium">
              {category}
            </span>
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-lg truncate">{title}</h3>
        </div>
      </Link>
    </motion.div>
  );
};

export default Card;