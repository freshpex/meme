import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa';

interface ContentItem {
  id: string;
  title: string;
  image_url?: string;
  thumbnail_url?: string;
  cover_url?: string;
  poster_url?: string;
  created_at: string;
}

interface ContentSectionProps {
  title: string;
  items: ContentItem[];
  linkTo: string;
  icon: React.ReactNode;
  color: string;
  isLoading?: boolean;
}

const ContentSection = ({ title, items, linkTo, icon, color, isLoading }: ContentSectionProps) => {
  if (isLoading) {
    return (
      <section className="py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`text-3xl ${color}`}>{icon}</div>
            <h2 className="text-2xl md:text-3xl font-display font-bold">{title}</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(10)].map((_, idx) => (
            <div key={idx} className="animate-pulse">
              <div className="bg-gray-300 dark:bg-gray-700 aspect-square rounded-lg mb-2"></div>
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!items || items.length === 0) {
    return (
      <section className="py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`text-3xl ${color}`}>{icon}</div>
            <h2 className="text-2xl md:text-3xl font-display font-bold">{title}</h2>
          </div>
        </div>
        <div className="text-center py-12 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <p className="text-gray-500 dark:text-gray-400">No {title.toLowerCase()} available yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`text-3xl ${color}`}>{icon}</div>
          <h2 className="text-2xl md:text-3xl font-display font-bold">{title}</h2>
        </div>
        <Link 
          to={linkTo}
          className={`flex items-center gap-2 ${color} hover:underline font-semibold transition-all group`}
        >
          Load More
          <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {items.slice(0, 10).map((item, index) => {
          const imageUrl = item.image_url || item.thumbnail_url || item.cover_url || item.poster_url || 'https://placehold.co/400x400/999/FFF?text=No+Image';
          
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Link 
                to={`${linkTo}/${item.id}`}
                className="group block"
              >
                <div className="relative overflow-hidden rounded-lg aspect-square mb-2 bg-gray-200 dark:bg-gray-700">
                  <img
                    src={imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    loading="lazy"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://placehold.co/400x400/999/FFF?text=No+Image';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                    <span className="text-white text-sm font-semibold line-clamp-2">{item.title}</span>
                  </div>
                </div>
                <h3 className="text-sm font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

export default ContentSection;
