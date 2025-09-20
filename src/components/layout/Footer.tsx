import { FaGithub, FaTwitter, FaInstagram } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-light dark:bg-dark border-t border-gray-200 dark:border-gray-800 mt-auto">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <span className="text-primary text-2xl font-display">MemeVerse</span>
            </Link>
            <p className="mt-4 text-sm">
              Your one-stop destination for memes, animations, and comic books. Share and enjoy the best of internet culture.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-sm hover:text-primary transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/memes" className="text-sm hover:text-primary transition-colors">Memes</Link>
              </li>
              <li>
                <Link to="/animations" className="text-sm hover:text-primary transition-colors">Animations</Link>
              </li>
              <li>
                <Link to="/comics" className="text-sm hover:text-primary transition-colors">Comics</Link>
              </li>
            </ul>
          </div>          <div>
            <h3 className="font-semibold text-lg mb-4">New Content</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/news" className="text-sm hover:text-primary transition-colors">News</Link>
              </li>
              <li>
                <Link to="/movies" className="text-sm hover:text-primary transition-colors">Movies</Link>
              </li>
              <li>
                <Link to="/series" className="text-sm hover:text-primary transition-colors">Series</Link>
              </li>
              <li>
                <Link to="/anime" className="text-sm hover:text-primary transition-colors">Anime</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-4">Connect</h3>
            <div className="flex space-x-4">
              <a 
                href="#" 
                aria-label="GitHub" 
                className="text-xl hover:text-primary transition-colors transform hover:scale-110"
              >
                <FaGithub />
              </a>
              <a 
                href="#" 
                aria-label="Twitter" 
                className="text-xl hover:text-primary transition-colors transform hover:scale-110"
              >
                <FaTwitter />
              </a>
              <a 
                href="#" 
                aria-label="Instagram" 
                className="text-xl hover:text-primary transition-colors transform hover:scale-110"
              >
                <FaInstagram />
              </a>
            </div>
            
            <div className="mt-6">
              <h3 className="font-semibold text-sm mb-2">Subscribe to our newsletter</h3>
              <div className="flex">
                <input 
                  type="email" 
                  placeholder="Your email" 
                  className="px-3 py-2 text-sm rounded-l-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-primary w-full"
                />
                <button className="bg-primary text-white px-4 py-2 text-sm rounded-r-md hover:bg-primary/90 transition-colors">
                  Join
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-800 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center text-sm text-gray-600 dark:text-gray-400">
          <p>&copy; {currentYear} MemeVerse. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <Link to="#" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link to="#" className="hover:text-primary transition-colors">Terms of Service</Link>
            <Link to="#" className="hover:text-primary transition-colors">Contact Us</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;