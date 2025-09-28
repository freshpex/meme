import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';

const AdminRoute = () => {
  const authContext = useAuth();
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  
  // Safely destructure auth context with fallbacks
  const { user, isAdmin, isLoading } = authContext || {
    user: null,
    isAdmin: false,
    isLoading: true
  };
  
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
          onClick={() => window.location.href = '/login'}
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
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;