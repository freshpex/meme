import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaUser, FaEnvelope, FaLock, FaCheck } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Get the redirect path from location state or default to profile page
const from = (location.state as any)?.from || '/profile';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Validate form inputs
    if (!email || !password || !confirmPassword || !username) {
      setError('All fields are required');
      return;
    }
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    
    try {
      setIsLoading(true);
      
      // Register with Supabase Auth
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
          },
        },
      });
      
      if (signUpError) {
        throw signUpError;
      }
      
      // Create profile record in the profiles table
      if (authData.user) {
        try {
          // First update the user metadata to include the role and username
          const { error: metadataError } = await supabase.auth.updateUser({
            data: {
              role: 'user',
              username: username
            }
          });
          
          if (metadataError) {
            console.error('Error updating user metadata:', metadataError);
          }
          
          // Wait for auth changes to propagate
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Then create the profile using upsert to handle duplicates
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
              id: authData.user.id,
              email: email,
              username: username,
              role: 'user', // Regular users get 'user' role by default
            }, { onConflict: 'id' });
          
          if (profileError) {
            console.error('Error creating profile:', profileError);
            // Continue with registration process even if profile creation fails
          }
        } catch (err) {
          console.error('Error in profile creation process:', err);
          // Continue with registration even if there's an error
        }
      }
      
      // Show success message and navigate to login page with the original redirect path
      alert('Registration successful! Please check your email to verify your account.');
      navigate('/login', { state: { from } });
    } catch (err: any) {
      console.error('Error during registration:', err);
      setError(err.message || 'An error occurred during registration');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Create an Account</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Join MemeVerse to save your favorite content
          </p>
        </div>
        
        {error && (
          <div className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-200 p-3 rounded-lg mb-6">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block mb-2 text-sm font-medium">Username</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaUser className="text-gray-400" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white pl-10 p-2.5 w-full border border-gray-300 dark:border-gray-600 rounded-lg"
                placeholder="Choose a username"
              />
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block mb-2 text-sm font-medium">Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaEnvelope className="text-gray-400" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white pl-10 p-2.5 w-full border border-gray-300 dark:border-gray-600 rounded-lg"
                placeholder="name@example.com"
              />
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block mb-2 text-sm font-medium">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaLock className="text-gray-400" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white pl-10 p-2.5 w-full border border-gray-300 dark:border-gray-600 rounded-lg"
                placeholder="••••••••"
              />
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block mb-2 text-sm font-medium">Confirm Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaCheck className="text-gray-400" />
              </div>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white pl-10 p-2.5 w-full border border-gray-300 dark:border-gray-600 rounded-lg"
                placeholder="••••••••"
              />
            </div>
          </div>
          
          <Button
            type="submit"
            isLoading={isLoading}
            className="w-full mb-4"
          >
            Create Account
          </Button>
          
          <p className="text-center text-gray-600 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-medium">
              Log in
            </Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
};

export default Register;