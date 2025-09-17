import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import type { Theme } from '../../types';

const Layout = () => {
  // Get initial theme from local storage or system preference
  const getInitialTheme = (): Theme => {
    // Check if we're in a browser environment (SSR safety)
    if (typeof window === 'undefined') return 'light';

    // Try to get from localStorage
    try {
      const savedTheme = localStorage.getItem('theme') as Theme | null;
      
      if (savedTheme && ['dark', 'light'].includes(savedTheme)) {
        return savedTheme as Theme;
      }
    } catch (error) {
      console.error('Error accessing localStorage:', error);
    }
    
    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    
    return 'light';
  };

  const [theme, setTheme] = useState<Theme>('light'); // Initialize with default
  
  // Set theme after mount to prevent hydration issues
  useEffect(() => {
    setTheme(getInitialTheme());
  }, []);

  // Apply theme class to HTML element
  useEffect(() => {
    const htmlElement = document.documentElement;
    
    if (theme === 'dark') {
      htmlElement.classList.add('dark');
    } else {
      htmlElement.classList.remove('dark');
    }
    
    // Save to localStorage
    try {
      localStorage.setItem('theme', theme);
    } catch (error) {
      console.error('Error writing to localStorage:', error);
    }
  }, [theme]);
  
  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header toggleTheme={toggleTheme} isDarkMode={theme === 'dark'} />
      <main className="flex-grow container-fluid py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;