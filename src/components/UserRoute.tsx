import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { clearAuthData } from '../lib/auth-helpers';

const UserRoute = () => {
  const { user, isLoading } = useAuth();
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const navigate = useNavigate();
  
  // Set a timeout to prevent infinite loading
  useEffect(() => {
    if (isLoading) {
      const timer = setTimeout(() => {
        setLoadingTimeout(true);
      }, 5000); // 5 second timeout
      
      return () => clearTimeout(timer);
    }
  }, [isLoading]);
  
  // If loading times out, show a message and option to continue
  if (loadingTimeout) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[70vh] p-4 text-center">
        <p className="mb-4">Loading is taking longer than expected.</p>
        <p className="mb-4">You might need to sign in again.</p>
        <button 
          onClick={() => {
            clearAuthData();
            navigate('/login', { replace: true });
          }}
          className="px-4 py-2 bg-primary text-white rounded-md hover:bg-opacity-90"
        >
          Go to Login
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    // Redirect to login with the current path in location state
    return <Navigate to="/login" state={{ from: window.location.pathname }} replace />;
  }

  return <Outlet />;
};

export default UserRoute;