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
      className={`relative p-2 rounded-full overflow-hidden ${className}`}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-tr transition-opacity duration-500 ease-in-out ${
          theme === 'dark' 
            ? 'from-gray-800 to-gray-700 opacity-100' 
            : 'from-yellow-100 to-orange-100 opacity-0'
        }`}
      />
      <div
        className={`absolute inset-0 bg-gradient-to-tr transition-opacity duration-500 ease-in-out ${
          theme === 'dark' 
            ? 'from-yellow-100 to-orange-100 opacity-0' 
            : 'from-gray-800 to-gray-700 opacity-100'
        }`}
      />
      <div className="relative z-10 w-6 h-6 flex items-center justify-center">
        {theme === 'dark' ? (
          <FaSun className="text-yellow-400 transition-transform duration-500 ease-bounce transform scale-100" />
        ) : (
          <FaMoon className="text-indigo-400 transition-transform duration-500 ease-bounce transform scale-100" />
        )}
      </div>
    </button>
  );
};

export default ThemeSwitcher;