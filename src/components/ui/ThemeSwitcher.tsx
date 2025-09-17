import { useState, useEffect } from 'react';
import { FaSun, FaMoon } from 'react-icons/fa';
import { ThemeUtils } from '../../utils/theme';
import type { Theme } from '../../types';

interface ThemeSwitcherProps {
  className?: string;
}

const ThemeSwitcher = ({ className = '' }: ThemeSwitcherProps) => {
  const [theme, setTheme] = useState<Theme>('light');
  
  useEffect(() => {
    // Get current theme on component mount
    setTheme(ThemeUtils.getTheme());
    
    // Listen for storage events to sync theme across tabs
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'theme') {
        setTheme(event.newValue as Theme || 'light');
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);
  
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    ThemeUtils.setTheme(newTheme);
    setTheme(newTheme);
  };
  
  return (
    <button
      onClick={toggleTheme}
      className={`p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors ${className}`}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {theme === 'dark' ? (
        <FaSun className="text-accent" />
      ) : (
        <FaMoon className="text-secondary" />
      )}
    </button>
  );
};

export default ThemeSwitcher;