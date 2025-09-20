import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import type { Theme } from '../../types';
import { ThemeUtils } from '../../utils/theme';

const Layout = () => {
  // Initialize with ThemeUtils to get the correct initial theme
  const [theme, setTheme] = useState<Theme>(ThemeUtils.getTheme);

  // Apply theme class to HTML element
  useEffect(() => {
    // Apply the theme using our utility
    ThemeUtils.setTheme(theme);
    console.log('Theme applied:', theme); // Debug log
  }, [theme]);
  
  const toggleTheme = () => {
    setTheme(prevTheme => {
      const newTheme = prevTheme === 'dark' ? 'light' : 'dark';
      console.log('Toggling theme from', prevTheme, 'to', newTheme);
      return newTheme;
    });
  };
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-dark text-lightText dark:text-darkText transition-colors duration-300">
      <Header toggleTheme={toggleTheme} isDarkMode={theme === 'dark'} />
      <main className="flex-grow">
        <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-12">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Layout;