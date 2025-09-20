import { motion } from 'framer-motion';

type LoadingSpinnerProps = {
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  text?: string;
};

const LoadingSpinner = ({ 
  size = 'md', 
  color = 'primary',
  text = 'Loading...' 
}: LoadingSpinnerProps) => {
  
  // Size mapping
  const sizeMap = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4',
  };

  const spinnerSize = sizeMap[size];
  
  return (
    <div className="flex flex-col items-center justify-center">
      <motion.div
        className={`${spinnerSize} border-t-transparent rounded-full animate-spin border-${color}`}
        animate={{ rotate: 360 }}
        transition={{ 
          duration: 1, 
          repeat: Infinity, 
          ease: "linear" 
        }}
      />
      {text && <p className="mt-4 text-gray-600 dark:text-gray-300">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
