import { FaGithub, FaTwitter, FaInstagram } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-light dark:bg-dark border-t border-gray-200 dark:border-gray-800 mt-auto">
      <div className="container-fluid py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-4">Connect</h3>
            <div className="flex space-x-4">
              <a href="#" aria-label="GitHub" className="text-xl hover:text-primary transition-colors">
                <FaGithub />
              </a>
              <a href="#" aria-label="Twitter" className="text-xl hover:text-primary transition-colors">
                <FaTwitter />
              </a>
              <a href="#" aria-label="Instagram" className="text-xl hover:text-primary transition-colors">
                <FaInstagram />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-800 mt-8 pt-6 text-center text-sm">
          <p>&copy; {currentYear} MemeVerse. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;