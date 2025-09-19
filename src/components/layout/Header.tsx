import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaSun, FaMoon, FaBars, FaTimes, FaSignInAlt, FaSignOutAlt, FaUserShield, FaUser } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

type HeaderProps = {
  toggleTheme: () => void;
  isDarkMode: boolean;
};

const Header = ({ toggleTheme, isDarkMode }: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  
  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  };

  return (
    <header className="bg-light dark:bg-dark shadow-md sticky top-0 z-50">
      <nav className="container-fluid py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-primary text-3xl font-display">MemeVerse</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/" className="font-medium hover:text-primary transition-colors">Home</Link>
          <Link to="/memes" className="font-medium hover:text-primary transition-colors">Memes</Link>
          <Link to="/animations" className="font-medium hover:text-primary transition-colors">Animations</Link>
          <Link to="/comics" className="font-medium hover:text-primary transition-colors">Comics</Link>
          <Link to="/news" className="font-medium hover:text-primary transition-colors">News</Link>
          <Link to="/movies" className="font-medium hover:text-primary transition-colors">Movies</Link>
          <Link to="/series" className="font-medium hover:text-primary transition-colors">TV Series</Link>
          <Link to="/anime" className="font-medium hover:text-primary transition-colors">Anime</Link>
          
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

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 rounded-md text-2xl"
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden container-fluid pb-4"
          >
            <div className="flex flex-col gap-4">
              <Link to="/" className="font-medium hover:text-primary transition-colors" onClick={toggleMenu}>Home</Link>
              <Link to="/memes" className="font-medium hover:text-primary transition-colors" onClick={toggleMenu}>Memes</Link>
              <Link to="/animations" className="font-medium hover:text-primary transition-colors" onClick={toggleMenu}>Animations</Link>
              <Link to="/comics" className="font-medium hover:text-primary transition-colors" onClick={toggleMenu}>Comics</Link>
              <Link to="/news" className="font-medium hover:text-primary transition-colors" onClick={toggleMenu}>News</Link>
              <Link to="/movies" className="font-medium hover:text-primary transition-colors" onClick={toggleMenu}>Movies</Link>
              <Link to="/series" className="font-medium hover:text-primary transition-colors" onClick={toggleMenu}>TV Series</Link>
              <Link to="/anime" className="font-medium hover:text-primary transition-colors" onClick={toggleMenu}>Anime</Link>
              
              {user ? (
                <>
                  {isAdmin && (
                    <Link to="/admin" className="font-medium hover:text-primary transition-colors flex items-center gap-2" onClick={toggleMenu}>
                      <FaUserShield /> Admin
                    </Link>
                  )}
                  <Link to="/profile" className="font-medium hover:text-primary transition-colors flex items-center gap-2" onClick={toggleMenu}>
                    <FaUser /> My Profile
                  </Link>
                  <button 
                    onClick={() => { handleSignOut(); toggleMenu(); }}
                    className="font-medium hover:text-primary transition-colors flex items-center gap-2 text-left"
                  >
                    <FaSignOutAlt /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="font-medium hover:text-primary transition-colors flex items-center gap-2" onClick={toggleMenu}>
                    <FaSignInAlt /> Sign In
                  </Link>
                  <Link to="/register" className="font-medium hover:text-primary transition-colors flex items-center gap-2" onClick={toggleMenu}>
                    <FaSignInAlt /> Register
                  </Link>
                </>
              )}
              
              <button
                onClick={() => { toggleTheme(); toggleMenu(); }}
                className="flex items-center gap-2 font-medium"
                id="mobile-theme-toggle"
              >
                {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                {isDarkMode ? <FaSun className="text-accent" /> : <FaMoon className="text-secondary" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;