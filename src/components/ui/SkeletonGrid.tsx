import { motion } from 'framer-motion';

const SkeletonMemeCard = () => {
  return (
    <div className="bg-white dark:bg-dark rounded-lg overflow-hidden shadow-md">
      {/* Image skeleton */}
      <div className="aspect-square bg-gray-200 dark:bg-gray-800 animate-pulse" />
      
      {/* Content skeleton */}
      <div className="p-4">
        {/* Title skeleton */}
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-4 animate-pulse" />
        
        {/* Tags skeleton */}
        <div className="flex gap-2 mt-3">
          <div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
          <div className="h-5 w-12 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
        </div>
      </div>
    </div>
  );
};

type SkeletonGridProps = {
  count?: number;
};

const SkeletonGrid = ({ count = 8 }: SkeletonGridProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: 0.3,
            delay: index * 0.05,
          }}
        >
          <SkeletonMemeCard />
        </motion.div>
      ))}
    </div>
  );
};

export default SkeletonGrid;
export { SkeletonMemeCard };
