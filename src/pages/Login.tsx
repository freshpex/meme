import { useState, useEffect } from 'react';
import { useNavigate, Navigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaLock, FaEnvelope, FaExclamationTriangle, FaCookieBite } from 'react-icons/fa';
import Button from '../components/ui/Button';
import { enhancedSignIn } from '../lib/enhanced-auth';
import { clearAuthData, detectAuthCycle, checkBrowserStorage } from '../lib/auth-helpers';
import { useAuth } from '../context/AuthContext';

const Login = () => {  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAuthCycle, setIsAuthCycle] = useState(false);
  const [storageIssue, setStorageIssue] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin } = useAuth();
  
  // Get the redirect path from location state or default to profile page for regular users
  const from = (location.state as any)?.from || '/profile';
  const authReset = (location.state as any)?.authReset || false;
  const connectionError = (location.state as any)?.connectionError || false;
    // Check for auth cycles and browser storage issues on component mount
  useEffect(() => {
    // Check for auth cycle
    const inAuthCycle = detectAuthCycle();
    setIsAuthCycle(inAuthCycle);
    
    if (inAuthCycle) {
      console.warn('Auth cycle detected - clearing all auth data');
      clearAuthData();
      // Reset the cycle counter in session storage
      sessionStorage.removeItem('auth_attempts');
    }
    
    // Check for browser storage issues
    const { isWorking, error } = checkBrowserStorage();
    if (!isWorking) {
      console.error('Browser storage issue detected:', error);
      setStorageIssue(true);
      setError('Browser storage issues detected. Authentication requires cookies and localStorage.');
    }
  }, []);
  
  // Clear auth data if we've been redirected here for an auth reset
  useEffect(() => {
    if (authReset) {
      clearAuthData();
      
      // Show an error message if redirected due to authentication issues
      if (!error) {
        if (connectionError) {
          setError('Connection to the server was lost. Please sign in again.');
        } else if (from === '/profile') {
          setError('Your session has expired. Please sign in again.');
        }
      }
    }
  }, [authReset, connectionError, from, error]);

  // If user is already logged in, redirect appropriately
  // But skip immediate redirect if we've been told to reset auth
  if (user && !authReset) {
    if (isAdmin) {
      return <Navigate to="/admin" replace />;
    } else {
      return <Navigate to={from} replace />;
    }
  }  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // Clear any existing auth data to prevent conflicts
      clearAuthData();      // Use our enhanced sign-in function with better error handling
      const { data, error, success } = await enhancedSignIn(email, password);
      
      if (!success || error) {
        console.error('Sign in failed:', error);
        setError(error?.message || 'Authentication failed. Please try again.');
        setIsLoading(false);
        return;
      }
      
      if (!data?.session) {
        console.error('No session returned after enhanced sign in');
        setError('Authentication failed. Please try again.');
        setIsLoading(false);
        return;
      }
      
      console.log('Enhanced sign in successful');

      console.log('Sign in successful, session established');
      
      // Navigate to admin page if the user has admin role in user_metadata
      const userRole = data.session.user.user_metadata?.role;
      const isUserAdmin = userRole === 'admin';
      
      // Check if the user is coming from a specific page or just logging in
      const isDirectLogin = (location.state as any)?.from === undefined;
      
      if (isUserAdmin) {
        // Admin users go to admin dashboard
        navigate('/admin', { replace: true });
      } else if (isDirectLogin) {
        // If directly logging in (not from a redirect), go to profile
        navigate('/profile', { replace: true });
      } else {
        // Otherwise go to the page they were trying to access
        // Don't use "from" directly if it's /profile as this could cause a loop
        const safeTo = from === '/profile' ? '/' : from;
        navigate(safeTo, { replace: true });
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[70vh] px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-display text-primary mb-2">User Login</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Sign in to manage your content
            </p>
          </div>          {(error || isAuthCycle || storageIssue) && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-md flex items-start gap-3">
              {storageIssue ? <FaCookieBite className="mt-0.5 flex-shrink-0" /> : <FaExclamationTriangle className="mt-0.5 flex-shrink-0" />}
              <div>
                {error || (isAuthCycle && "Authentication cycle detected. We've reset your session data. Please sign in again.")}
                
                {isAuthCycle && (
                  <div className="mt-2 text-sm">
                    <p>If you continue to see this issue:</p>
                    <ol className="list-decimal ml-5 mt-1">
                      <li>Clear your browser cookies and cache</li>
                      <li>Try using a private/incognito window</li>
                      <li>Check if your browser is blocking third-party cookies</li>
                    </ol>
                  </div>
                )}
                
                {storageIssue && (
                  <div className="mt-2 text-sm">
                    <p className="font-medium">Browser storage issues detected</p>
                    <p className="mt-1">Authentication requires cookies and local storage. Please:</p>
                    <ol className="list-decimal ml-5 mt-1">
                      <li>Enable cookies in your browser</li>
                      <li>Disable any privacy modes or extensions that block storage</li>
                      <li>Try a different browser if the issue persists</li>
                    </ol>
                  </div>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block mb-2 font-medium">Email</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-400">
                  <FaEnvelope />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block mb-2 font-medium">Password</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-400">
                  <FaLock />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              isLoading={isLoading}
              isFullWidth
              size="lg"
            >
              Sign In
            </Button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Register to get access to exclusive content
              <Link to="/register" className="text-primary font-medium"> Sign Up</Link>
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Forgot your password? <Link to="/reset-password" className="text-primary font-medium"> Reset Password</Link>  
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;