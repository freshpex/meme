import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

type GridLayoutProps = {
  children: ReactNode;
  columns?: {
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  gap?: number;
};

const GridLayout = ({ 
  children, 
  columns = { sm: 1, md: 2, lg: 3, xl: 4 }, 
  gap = 4 
}: GridLayoutProps) => {
  // Convert columns config to Tailwind grid-cols classes
  const getGridColsClass = () => {
    const classes = [];
    if (columns.sm) classes.push(`grid-cols-${columns.sm}`);
    if (columns.md) classes.push(`md:grid-cols-${columns.md}`);
    if (columns.lg) classes.push(`lg:grid-cols-${columns.lg}`);
    if (columns.xl) classes.push(`xl:grid-cols-${columns.xl}`);
    return classes.join(' ');
  };

  // Convert gap to Tailwind gap class
  const getGapClass = () => `gap-${gap}`;

  const gridClass = `grid ${getGridColsClass()} ${getGapClass()}`;
  
  // Container animation for staggered children
  const containerAnimation = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <motion.div 
      className={gridClass}
      variants={containerAnimation}
      initial="hidden"
      animate="show"
    >
      {children}
    </motion.div>
  );
};

export default GridLayout;
