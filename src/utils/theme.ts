import type { Theme } from '../types';

/**
 * Theme utility functions for managing dark/light mode
 */
export const ThemeUtils = {
  /**
   * Get the current theme from localStorage or system preference
   */
  getTheme: (): Theme => {
    if (typeof window === 'undefined') return 'light';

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
  },

  /**
   * Set the theme in localStorage and apply it to the HTML element
   */
  setTheme: (theme: Theme): void => {
    const htmlElement = document.documentElement;
    
    // Remove both classes first
    htmlElement.classList.remove('dark', 'light');
    
    // Add the new theme
    htmlElement.classList.add(theme);
    
    // Save to localStorage
    try {
      localStorage.setItem('theme', theme);
    } catch (error) {
      console.error('Error writing to localStorage:', error);
    }
  },

  /**
   * Toggle between light and dark themes
   */
  toggleTheme: (): Theme => {
    const currentTheme = ThemeUtils.getTheme();
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    ThemeUtils.setTheme(newTheme);
    return newTheme;
  }
};