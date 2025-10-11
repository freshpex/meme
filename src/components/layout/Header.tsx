import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaSun, FaMoon, FaBars, FaTimes, FaSignInAlt, FaSignOutAlt, FaUserShield, FaUser } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { clearAuthData } from '../../lib/auth-helpers';

type HeaderProps = {
  toggleTheme: () => void;
  isDarkMode: boolean;
};

const Header = ({ toggleTheme, isDarkMode }: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const authContext = useAuth();
  const navigate = useNavigate();
  
  // Safely destructure auth context with fallbacks
  const { user, isAdmin, signOut } = authContext || {
    user: null,
    isAdmin: false,
    signOut: async () => {}
  };

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);  const handleSignOut = async () => {
    try {
      await signOut();
      clearAuthData(); // Make sure localStorage is also cleared
      navigate('/login', { replace: true, state: { authReset: true } });
    } catch (err) {
      console.error('Sign out failed:', err);
      // Even if sign out fails, try to navigate to home
      clearAuthData(); 
      navigate('/login', { replace: true, state: { authReset: true } });
    }
  };
  return (
    <header className="bg-light dark:bg-dark shadow-md sticky top-0 z-50 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <nav className="py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <motion.span 
              className="text-primary text-3xl font-display"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              MemeVerse
            </motion.span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6">
            <Link to="/" className="font-medium hover:text-primary transition-colors">Home</Link>
            <div className="group relative">
              <span className="font-medium hover:text-primary transition-colors cursor-pointer flex items-center">
                Content <span className="ml-1">▼</span>
              </span>
              <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-dark rounded-md shadow-lg overflow-hidden z-20 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                <div className="py-2">
                  <Link to="/memes" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">Memes</Link>
                  <Link to="/animations" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">Animations</Link>
                  <Link to="/comics" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">Comics</Link>
                </div>
              </div>
            </div>
            <div className="group relative">
              <span className="font-medium hover:text-secondary transition-colors cursor-pointer flex items-center">
                Entertainment <span className="ml-1">▼</span>
              </span>
              <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-dark rounded-md shadow-lg overflow-hidden z-20 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                <div className="py-2">
                  <Link to="/news" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">News</Link>
                  <Link to="/movies" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">Movies</Link>
                  <Link to="/series" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">TV Series</Link>
                  <Link to="/anime" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">Anime</Link>
                </div>
              </div>
            </div>
          
          {user ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="font-medium hover:text-primary transition-colors flex items-center gap-1">
                  <FaUserShield /> Admin
                </Link>
              )}
              <Link to="/profile" className="font-medium hover:text-primary transition-colors flex items-center gap-1">
                <FaUser /> My Profile
              </Link>
              <button 
                onClick={handleSignOut}
                className="font-medium hover:text-primary transition-colors flex items-center gap-1"
              >
                <FaSignOutAlt /> Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="font-medium hover:text-primary transition-colors flex items-center gap-1">
                <FaSignInAlt /> Sign In
              </Link>
            </>
          )}
          
          <button
            onClick={toggleTheme}
            className="ml-4 p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            id="desktop-theme-toggle"
          >
            {isDarkMode ? <FaSun className="text-accent" /> : <FaMoon className="text-secondary" />}
          </button>
        </div>
        {/* Auth and Theme Controls */}
        <div className="flex items-center gap-4">
          {user ? (
            <div className="hidden lg:flex items-center gap-4">
              {isAdmin && (
                <Link to="/admin" className="font-medium hover:text-primary transition-colors flex items-center gap-1">
                  <FaUserShield /> <span className="hidden xl:inline">Admin</span>
                </Link>
              )}
              <Link to="/profile" className="font-medium hover:text-primary transition-colors flex items-center gap-1">
                <FaUser /> <span className="hidden xl:inline">Profile</span>
              </Link>
              <button 
                onClick={handleSignOut}
                className="font-medium hover:text-primary transition-colors flex items-center gap-1"
              >
                <FaSignOutAlt /> <span className="hidden xl:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="hidden lg:block">
              <Link 
                to="/login" 
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors flex items-center gap-1"
              >
                <FaSignInAlt /> Sign In
              </Link>
            </div>
          )}
          
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDarkMode ? <FaSun className="text-accent" /> : <FaMoon className="text-secondary" />}
          </button>
          
          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-md text-xl"
            onClick={toggleMenu}
            aria-label="Toggle menu"
          >
            <motion.div
              animate={{ rotate: isMenuOpen ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              {isMenuOpen ? <FaTimes /> : <FaBars />}
            </motion.div>
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden pb-4 overflow-hidden"
          >
            <div className="flex flex-col gap-4 px-2">
              <Link to="/" className="font-medium hover:text-primary transition-colors px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800" onClick={toggleMenu}>Home</Link>
              
              {/* Content Group */}
              <div className="border-t border-gray-200 dark:border-gray-800 pt-2 mt-2">
                <h3 className="font-medium text-sm text-gray-500 dark:text-gray-400 px-3 mb-2">Content</h3>
                <Link to="/memes" className="font-medium hover:text-primary transition-colors px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-2" onClick={toggleMenu}>
                  Memes
                </Link>
                <Link to="/animations" className="font-medium hover:text-primary transition-colors px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-2" onClick={toggleMenu}>
                  Animations
                </Link>
                <Link to="/comics" className="font-medium hover:text-primary transition-colors px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-2" onClick={toggleMenu}>
                  Comics
                </Link>
              </div>
              
              {/* Entertainment Group */}
              <div className="border-t border-gray-200 dark:border-gray-800 pt-2 mt-2">
                <h3 className="font-medium text-sm text-gray-500 dark:text-gray-400 px-3 mb-2">Entertainment</h3>
                <Link to="/news" className="font-medium hover:text-secondary transition-colors px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-2" onClick={toggleMenu}>
                  News
                </Link>
                <Link to="/movies" className="font-medium hover:text-secondary transition-colors px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-2" onClick={toggleMenu}>
                  Movies
                </Link>
                <Link to="/series" className="font-medium hover:text-secondary transition-colors px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-2" onClick={toggleMenu}>
                  TV Series
                </Link>
                <Link to="/anime" className="font-medium hover:text-secondary transition-colors px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-2" onClick={toggleMenu}>
                  Anime
                </Link>
              </div>
                {/* User Section */}
              <div className="border-t border-gray-200 dark:border-gray-800 pt-2 mt-2">
                <h3 className="font-medium text-sm text-gray-500 dark:text-gray-400 px-3 mb-2">Account</h3>
                
                {user ? (
                  <>
                    {isAdmin && (
                      <Link 
                        to="https://tablouadmin.vercel.app" 
                        className="font-medium text-primary hover:bg-primary/10 transition-colors px-3 py-2 rounded-md flex items-center gap-2" 
                        onClick={toggleMenu}
                      >
                        <FaUserShield /> Admin Dashboard
                      </Link>
                    )}
                    <Link 
                      to="/profile" 
                      className="font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors px-3 py-2 rounded-md flex items-center gap-2" 
                      onClick={toggleMenu}
                    >
                      <FaUser /> My Profile
                    </Link>
                    <button 
                      onClick={() => {
                        // Close menu first
                        toggleMenu();
                        // Then sign out with a small delay to ensure menu animation completes
                        setTimeout(() => handleSignOut(), 100);
                      }}
                      className="w-full text-left font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors px-3 py-2 rounded-md flex items-center gap-2"
                    >
                      <FaSignOutAlt /> Sign Out
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col gap-2 px-3">
                    <Link 
                      to="/login" 
                      className="w-full py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors flex items-center justify-center gap-2" 
                      onClick={toggleMenu}
                    >
                      <FaSignInAlt /> Sign In
                    </Link>
                    <Link 
                      to="/register" 
                      className="w-full py-2 border border-gray-300 dark:border-gray-700 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-2" 
                      onClick={toggleMenu}
                    >
                      Create Account
                    </Link>
                  </div>
                )}
              </div>
                {/* Theme Toggle */}
              <div className="border-t border-gray-200 dark:border-gray-800 pt-4 mt-2 px-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    {isDarkMode ? 'Dark Mode' : 'Light Mode'}
                  </span>
                  <button
                    onClick={() => { toggleTheme(); }}
                    className="relative w-14 h-7 bg-gray-300 dark:bg-gray-700 rounded-full transition-colors duration-300"
                    aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                  >
                    <div className={`absolute top-1 ${isDarkMode ? 'right-1' : 'left-1'} w-5 h-5 bg-white rounded-full transition-all duration-300 shadow-md flex items-center justify-center`}>
                      {isDarkMode ? (
                        <FaMoon className="text-xs text-secondary" />
                      ) : (
                        <FaSun className="text-xs text-accent" />
                      )}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </header>
  );
};

export default Header;